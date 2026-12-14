# Standalone tools

The skill works with the agent's existing browser tools. For repeatable captures, use the helpers below from the installed skill directory. Run `npm ci --ignore-scripts` then `npx playwright install chromium --only-shell` once with Node 22+ and npm. Keep these dependencies out of the user's app. If the skill directory is read-only, use a working copy. Always pass absolute paths to the project and its inputs when running from the skill. Review code and run only trusted local previews. They run JavaScript and can request external resources. Treat reports as private.

## Compare rendered directions

Use the same real task and content for two meaningfully different structures when the brief warrants exploration. Make the different ordering or paths usable. Keep the routes or HTML files separate from production. For a narrow change, use one page and a captured baseline. For a critique only, don't create alternate code without a request.

```sh
node scripts/inspect.mjs /project/a.html /project/b.html --out /project/review --widths 320,390,768,1440
node scripts/inspect.mjs http://localhost:3000 --out /project/before --ready "main h1"
node scripts/inspect.mjs http://localhost:3000 --out /project/after --baseline /project/before
```

The default run captures the initial page. For a multi-step check, pass `--journey /project/trusted.mjs`. This imports local Node code with your permissions. Read it first. Use a local test fixture, keep real submissions disabled and use synthetic data.

```js
export default async function ({page, expect, capture, width, direction}) {
  await page.getByLabel('Seats').fill('5')
  await page.getByRole('radio', {name:/monthly/i}).check()
  await expect(page.locator('#amount')).toHaveText('€50 per month')
  await capture('monthly')
}
```

Adapt the selectors to the app. Each width and layout starts in a fresh context. Capture at least one state with a unique lowercase label. A failed assertion sets a nonzero exit status and attempts to save the failure frame. Use the same labels, browser, widths, theme and motion settings for baselines. `--motion` enables normal motion preferences. Run both modes when transitions matter. A screenshot cannot verify motion quality.


Use a new output folder with an existing parent. The first command creates a side-by-side index.html, PNGs and report.json. Open the images, try the task on each route and compare by the same measure, such as items visible before scrolling, errors recovered or actions to completion. Record a tie if warranted. Keep the selected result and rerun after edits. A zero flag count is not a design verdict.

- The report uses Playwright, headless Chromium, CSS pixel widths and reduced motion. Add `--dark` for the system theme. Exercise normal motion and keyboard interaction separately. Use a stable fixture and the same OS, fonts, data, browser and theme for comparisons. Compare full-page PNGs with Pixelmatch. A changed page size is a finding even when no diff PNG can be made. Never silently replace the baseline.
- Review axe violations and incomplete checks, including focus order, dialog handling, zoom, touch, keyboard traps and live region behaviour by hand. A report can include page selectors. Avoid publishing it with private data.
- Limits are configurable using `--budget /project/budget.json`. Example JSON is `{"loadMs":3000,"bytes":2000000,"cls":0.1,"changedPercent":0.25}`. Adjust to the project. Bytes count observed encoded bodies, using at least the HTML size for local files. Cross-origin, cached or missing timing entries can undercount. Inspect unmeasured resources. Load time and the early layout shift sum are local signals. Use production telemetry or Lighthouse when making performance claims.
- Exit 0 means no measured flags. A flagged report exits 1. An execution error can also exit nonzero, so require a completed report. Retry transient load regressions under the same conditions and report variation. A partial run is inconclusive.

## Remember decisions

Read the project's existing DESIGN.md, design tokens, and approved notes before changing a design. Current instructions take precedence. Reuse the team's format when one exists. Never copy memory across clients or include private source material. For a project without a design record, create a reviewable draft only when appropriate to the requested work.

```sh
node scripts/design.mjs draft /project /project/review/report.json A-390
node scripts/design.mjs approved /project "Keep the compact queue" "All three tracks are visible on a phone"
node scripts/design.mjs rejected /project "Hover-only seek" "Touch users need a visible control"
```

The draft uses the [DESIGN.md format](https://github.com/google-labs-code/design.md). Inspect frequency counts, button and field styles and actual source variables across widths and themes. Rename swatches by purpose. Correct accidental values and document exceptions. The draft command refuses overwrite. The other commands append decisions only after real approval or rejection. Use plain non-sensitive text. Review before committing. Optionally validate with `npx @google/design.md lint DESIGN.md`.

## Motion and original assets

Use the app's own animation system first. For a project that uses Motion, [motion.mjs](../scripts/motion.mjs) provides a short entrance, a spring indicator, text reveal, pointer tilt, a visibility-aware animation loop and a GLSL displacement helper. Import only needed functions into the app, use a parent with perspective for tilt, retain readable text, and call returned cleanups on replacement or unmount. Recreate entrance and tilt bindings on reduced-motion changes. Keep rendering and GPU disposal in the project renderer. Static art is the fallback.

Base art direction on subject, crop, light, material, palette, empty space for type, format and small-screen legibility. Use original SVG or procedural graphics where they explain the product. For new imagery, use an available image tool or the optional Vercel AI SDK adapter below. Make multiple crops only when useful. Inspect the result for unintended writing, logos and distracting details. Optimise, add suitable alt text and keep provenance with the project.

## Vercel AI SDK

Use only when the user requests model assistance or permits the specific transfer. The review sends one brief and two selected PNGs to Vercel AI Gateway and the selected model provider. Art sends the brief alone. Calls can incur charges. Remove personal, proprietary and secret material. Set AI_GATEWAY_API_KEY in the process environment only, never in client code. Choose a currently supported model ID with the required capability. Replace the uppercase model placeholders and select a fresh output name.

```sh
node scripts/studio.mjs review VISION_MODEL brief.txt decision.json A-390.png B-390.png --send
node scripts/studio.mjs art IMAGE_MODEL art-brief.txt cover --send
```

Review uses structured output and requires vision. It supplies a proposed choice, visible evidence, a risk and a test. Treat it as a second opinion. Art uses generateImage and chooses an extension from the returned bytes. No background uploads, no automatic retries. Without credentials use local visual inspection or original procedural artwork. Never claim a model ran when only a mock was used.
