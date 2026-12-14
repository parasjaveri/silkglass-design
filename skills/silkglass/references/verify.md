# Verification

Inspect the main flow at narrow and wide sizes. Use the project's test harness first. For automated accessibility checks, token extraction, comparisons and budgets, use [the workbench](workbench.md). For a rendered local web page, the optional [capture script](../scripts/check_ui.py) takes screenshots and writes a JSON report. It requires Python 3.10+ with Playwright and Chromium already available. Run from the skill directory with a fresh output path.

```sh
python scripts/check_ui.py /path/to/index.html --out /path/to/review-1
python scripts/check_ui.py http://localhost:3000/ --out /path/to/review-2 --widths 320 390 768 1440 --dark --reduced
```

Only use trusted local previews. Pages execute JavaScript, can load remote resources and may contain sensitive data. Keep captures local. Each run uses fresh browser contexts and never submits a form. If the dependencies are unavailable or the app needs a session, use the available browser or project tools instead. The workflow does not require the script.

Exit 0 means no measured flags, 1 means inspect findings, 2 means the run could not complete. Inspect the screenshots even on 0. A name, contrast, keyboard path, motion or layout can be wrong despite passing these limited heuristics. Fix actual issues, then rerun and compare at the same dimensions. Keep intentional local scrolling inside the relevant region.

## Human checks

- Can someone name the object, see the next action and tell when it succeeds? Does the page still make sense with sound, motion and images unavailable?
- Check the first viewport, below the fold, the narrowest width and just either side of layout changes. Try 200% text, long names, empty and full data, touch and the on-screen keyboard. Confirm that sticky UI never hides focused content.
- Tab through controls, activate them using the keyboard, check visible focus and reverse direction. Use the actual accessibility tree to review control names and state. Confirm text remains legible on the lowest-contrast frame. Aim for at least 4.5 to 1 for standard text and 3 to 1 for large text and essential control boundaries. Prefer comfortable touch targets around 44 CSS pixels where possible.
- Test a primary action and its reversal, an error or interruption, back and reload. Review network and console errors. Exercise theme changes and reduced motion. For motion-heavy work inspect intermediate frames and an interrupted transition. For media, confirm output starts only on request and stops promptly.
- Use the project's build, tests and performance tools when available. Separate observed behaviour from assumptions. Report residual issues and untested cases without assigning a percentage for design quality.
