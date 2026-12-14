# Repeatable design trials

Use the same content, time allowance, device sizes and task with and without the skill. Save each first viewport, result and failure case. Hide the version names when asking a reviewer. Record task completion, actions, first useful content visible, recovery outcome, critical failures and tradeoffs. Mark each result pass, fail or untested. A screen reader test, human preference and a performance trace are distinct evidence. Never convert missing evidence into a high score.

| Brief | Fixed task | Check |
| --- | --- | --- |
| Player | Select the third of three tracks at 390 × 844 and seek while paused | Count fully visible tracks. Check focus, progress and pause state. |
| Order queue | Filter 35 orders to delayed shipments, open a record and return | Retain query, selection and scroll anchor. No matches can be cleared. |
| Booking | Pick a date and two guests, then handle loss of availability | Preserve guest count. Show the changed amount before commitment. |
| Portfolio | Find the second project's role and open it from a phone | Measure actions, verify a long title and try with motion disabled. |
| Plans | Compare the yearly cost for five seats, then switch to monthly | Total, cadence and selected action agree. Keyboard users can switch. |
| Editor | Change a caption, preview, reopen, undo and export | The result matches the preview. Draft and example remain independent. |

[Open the six runnable examples](https://parasjaveri.github.io/silkglass-design/benchmarks/). In the source repository after setting up the workbench, run `node tests/benchmarks.mjs` for Chromium or add `chromium firefox webkit` after installing all three browsers. The runner saves screenshots and results at 320, 390 and 1440 pixels. The Windows WebKit audio fallback checks downloaded PCM data separately. A fallback does not count as playback.

To inspect each state, run this from the repository root.

```sh
node skills/silkglass/scripts/inspect.mjs benchmarks/booking.html --journey tests/journeys.mjs --out booking-review --widths 320,390,1440
```

The scripted checks assess these fixtures. A claim about design quality or the effect of adding the skill requires a separate controlled comparison.
