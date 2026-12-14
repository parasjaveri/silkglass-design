# Silkglass Design

Build two working layouts. Try the same task on both. Keep the better result and the reasons behind it.

[Try the comparison](https://parasjaveri.github.io/silkglass-design/) · [Play the demo](https://parasjaveri.github.io/silkglass-design/demo/) · [Download the skill](https://github.com/parasjaveri/silkglass-design/releases/download/v2.2.0/silkglass-design-2.2.0.zip)

## Install

In your project folder, run the [Skills CLI](https://github.com/vercel-labs/skills) with Node and Git available.

```sh
npx skills add parasjaveri/silkglass-design --skill silkglass --agent codex
```

For a manual install, unzip the release and place the whole `silkglass` folder in your project's `.agents/skills/` directory. If you already have a copy under that name, back up edits and update it in place. Keep one active copy per scope. Start a fresh Codex session if necessary.

Try this in Codex on a project you can edit.

> $silkglass Make the third track easy to play on a phone. Render two layouts using the same music. Show what fits at 390 pixels, then check keyboard seeking and pause.

The skill also handles focused fixes, design critiques, app flows, responsive sites, motion, and [the original Silkglass toolkit](https://github.com/parasjaveri/silkglass). A narrow change can stay narrow. A critique leaves your source intact. The design skill has its own version. It needs no website plugin, account or API key.

## Same tracks, different choices

<a href="https://parasjaveri.github.io/silkglass-design/demo/#sleeve"><img src="images/sleeve.png" width="275" alt="Artwork leads and two songs fit"></a>
<a href="https://parasjaveri.github.io/silkglass-design/demo/#queue"><img src="images/tracklist.png" width="275" alt="Track list leads and all three songs fit"></a>

At 390 × 844, the artwork-first layout shows two complete rows. The list-first version shows all three. Switch between them without losing playback position. Audio and graphics are generated on the device. Browser media support varies. A WAV download is available if playback fails.

## New in 2.2

[Blueprint and Lake](https://parasjaveri.github.io/silkglass-design/) let you switch between a technical diagram and an illustrated landscape without losing your brief. [Open the standalone example](skills/silkglass/assets/directions.html) from the installed skill to adapt both locally.

[Run six examples](https://parasjaveri.github.io/silkglass-design/benchmarks/) covering bookings, portfolios, pricing, editing, orders and playback. The inspector now takes a [trusted local Playwright journey](tests/journeys.mjs) so you can check what happens after the first screen.

## Optional tools

The agent can work with your existing tools. For repeatable browser checks, use a writable installation of the skill with Node 22+ and npm. From a clone of this repository run

```sh
cd skills/silkglass
npm ci --ignore-scripts
npx playwright install chromium --only-shell
node scripts/inspect.mjs ../../demo/index.html "../../demo/index.html#queue" --out player-review
```

Open `player-review/index.html` and inspect the results. Use a fresh destination each time. If installed through the CLI, the skill folder is usually `.agents/skills/silkglass` in the project. Supply your own HTML files or local development URLs. The demo lives in the repository and the public site.

| Need | What to use |
| --- | --- |
| Compare layouts | Playwright screenshots, a local comparison page and recorded measurements |
| Catch regressions | Pixelmatch diffs, axe accessibility checks, configurable page weight, load time and layout shift limits |
| Carry design decisions forward | A [DESIGN.md](https://github.com/google-labs-code/design.md) draft from observed styles and an append-only record of confirmed choices |
| Add motion | [Motion recipes](skills/silkglass/scripts/motion.mjs) for springs, reveals, tilt and an existing 3D scene |
| Explore an art direction | Original procedural graphics or an optional [Vercel AI SDK](https://github.com/vercel/ai) image request |
| Review with a vision model | A structured comparison of two selected PNGs with observations, tradeoffs and a next test |

Read the [commands and limits](skills/silkglass/references/workbench.md) before running the tools. Use trusted local pages. Captures may contain sensitive information. No automatic AI requests. Remote review and artwork require an AI Gateway key, a compatible model and explicit `--send`. These actions send the chosen inputs to external providers and can cost money. The test suite uses mock providers.

## Verify

From the repository root after the optional setup, run `node tests/verify.mjs` and `node tests/benchmarks.mjs`. Tests exercise the player, design records, motion helpers, the SDK adapters and deliberate layout, accessibility, performance and pixel regressions. [Six repeatable briefs](skills/silkglass/references/benchmarks.md) define the checks. The pricing regression test keeps a correct first screen and deliberately shows a stale annual total after changing billing cycles. The journey catches it. Automated checks do not measure taste or replace usability research.

## Open source

MIT © Paras Javeri. [Playwright](https://github.com/microsoft/playwright), [axe-core](https://github.com/dequelabs/axe-core), [Pixelmatch](https://github.com/mapbox/pixelmatch), [Motion](https://github.com/motiondivision/motion) and the other dependencies retain their own licences.
