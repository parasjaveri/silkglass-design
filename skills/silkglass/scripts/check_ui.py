"""Capture a trusted local web UI in fresh Chromium contexts. No account required."""
import argparse
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit

INSPECT = r"""() => {
 const issues = [];
 const visible = el => el.getClientRects().length && getComputedStyle(el).visibility === "visible";
 const scan = (query, condition, problem) => {
   [...document.querySelectorAll(query)].forEach((el,i) => {
     if (visible(el) && condition(el)) {
       issues.push({problem, element:el.localName, index:i+1, query});
     }
   });
 };
 const root=document.documentElement;
 if (root.scrollWidth > root.clientWidth+1)
   issues.push({problem:"document overflow", width:root.scrollWidth, available:root.clientWidth});
 if (!document.title.trim()) issues.push({problem:"missing page title"});
 if (!root.lang) issues.push({problem:"missing document language"});
 scan('img', el=>!el.hasAttribute("alt"), 'missing alt attribute');
 scan('img', el=>el.complete && !el.naturalWidth, 'image unavailable');
 scan('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=slider]',el=>{
   const refs=(el.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>document.getElementById(id)?.textContent);
   const content=el.matches('a,button,[role=button]') ? el.innerText : '';
   const value=el.matches('input[type=submit],input[type=button],input[type=reset]') ? el.value : '';
   return ![...refs,el.getAttribute('aria-label'),el.title,el.alt,content,value,
            ...Array.from(el.labels||[],l=>l.innerText),
            ...Array.from(el.querySelectorAll('img[alt],svg title'),i=>i.alt||i.textContent)]
           .some(s=>s?.trim());
 }, 'check accessible name');
 return issues;
}"""


def local_target(value):
    file = Path(value)
    if file.is_file() and file.suffix.lower() in ('.html', '.htm'):
        return file.resolve().as_uri()
    parsed = urlsplit(value)
    if (parsed.scheme in ('http', 'https') and parsed.hostname in ('localhost', '127.0.0.1', '::1')
            and not parsed.username and not parsed.password and '\\' not in value):
        return value
    raise ValueError("Use an existing HTML file or loopback development URL.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target')
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--widths', nargs='+', type=int, default=[360, 768, 1440])
    parser.add_argument('--reduced', action='store_true', help="Emulate reduced motion.")
    parser.add_argument('--dark', action='store_true', help="Emulate a dark system theme.")
    args = parser.parse_args()
    if len(args.widths)>12 or any(w<240 or w>3840 for w in args.widths):
        parser.error("Choose up to 12 widths from 240 to 3840.")
    target = local_target(args.target)
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        parser.error("Python Playwright is unavailable. Use your project's browser tools.")
    if args.out.exists():
        raise ValueError("Choose a new output directory. Existing captures are preserved.")
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        args.out.mkdir(parents=True)
        for width in dict.fromkeys(args.widths):
            height = 844 if width<600 else 900
            context = browser.new_context(viewport=dict(width=width, height=height),
                reduced_motion='reduce' if args.reduced else 'no-preference',
                color_scheme='dark' if args.dark else 'light', has_touch=width<600)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append({"problem":"page script error", "type":error.name}))
            response = page.goto(target, wait_until="load", timeout=30000)
            if response and response.status>=400:
                raise RuntimeError(f"Preview returned HTTP {response.status}")
            page.evaluate("() => document.fonts.ready.then(() => true)")
            page.wait_for_timeout(350)
            for full in [False, True]:
                suffix = 'full' if full else 'first'
                page.screenshot(path=args.out / f"{width}-{suffix}.png", full_page=full)
            issues = page.evaluate(INSPECT) + errors
            context.close()
            results.append(dict(width=width, height=height, issues=issues))
            print(f"{width} px, {len(issues)} flags")
        browser.close()
    report = dict(dark=args.dark, reduced=args.reduced, captures=results)
    (args.out / 'report.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf-8')
    return int(any(r['issues'] for r in results))


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"Capture incomplete. {exc}", file=sys.stderr)
        sys.exit(2)
