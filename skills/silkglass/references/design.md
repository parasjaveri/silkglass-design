# Designing from the material

## Decide the composition before the decoration

Use the prompt to identify the hardest question. Compare candidate layouts against the same task and device. A change of colour or border radius does not count as an alternative.

| Context | Decision | Possible arrangement | Stress case |
| --- | --- | --- | --- |
| Product launch | Can this solve my problem? | Do the smallest useful task directly in the first viewport, or pair a concrete outcome with a truthful demonstration | No autoplay, slow first load |
| Portfolio or editorial | Is this work worth exploring? | Lead with one piece of work, or make a chronological index the main interaction | No photos, long titles |
| Operations | What needs attention now? | Sortable queue with a persistent detail area, or grouped exceptions with direct actions | 300 records, stale data, no matches |
| Creation tool | What will this change? | Large editable surface with adjacent controls, or step through a preview with reversible changes | Small screen, undo, recovering a draft |
| Shopping or booking | What am I committing to? | Persistent selection summary near options, or a short review after selection | Price changes, unavailable dates |
| Player or visualisation | What am I seeing or hearing? | Let the artwork, graph or waveform carry the interaction, with precise controls alongside | Audio off, keyboard only, reduced motion |

For a homepage, write the shortest true claim and pair it with evidence. Group material by the questions a visitor asks. Add proof, prices or comparisons only when supported. For a product screen, spend the first viewport on the work itself. Preserve the order of repeated controls as data changes.

## Derive a visual system

- Look for an existing font, brand mark, photograph, product geometry, document rhythm or data convention that can guide the composition. Identify one feature that would be wrong on a different product. If replacing the product name leaves a generic page, change the content hierarchy before adding effects.
- Align the most important edges. Use proximity for groups, rules for comparisons, and containment where something can be moved, selected or independently acted on. Repeated cards are useful for comparable objects. Avoid a separate card for every label and sentence.
- Define a reading size, a compact label and a display style on the real copy. Test line breaks with the longest name and text enlargement. Use a second family only for a clear role. Align numbers by precision and use tabular numerals where values move. Reserve monospace for material that benefits from fixed widths.
- Use semantic colours such as surface, foreground, muted text, interactive, focus, warning and selection. Check actual backgrounds including photos, hover and dark mode. Pair status colour with a word or symbol. Derive spacing from the content's rhythm. Use larger gaps between groups than inside them.
- Prefer the project's tokens. If starting fresh, record important values once in CSS variables or equivalent native tokens. Demonstrate a repeated component at its tightest width before extracting variants. Keep structure independent of palette. Include default, focus, active, disabled and error treatments where meaningful.
- For artwork, choose a crop with a focal point, set intrinsic dimensions and verify each crop at the narrowest width. Retain subject colour and identity. Use original or authorised assets. For data graphics supply units, a readable summary and a way to retrieve exact values.

## Motion with a purpose

Write down trigger, start state, end state, interruption and reduced-motion behaviour. A short confirmation can fade in place. A selected object can carry forward into its detail view. Playback progress can follow the audio clock. If an animation cannot explain a change or express the subject, try removing it.

Use native scrolling and predictable focus order. Never hold navigation hostage to an intro. Support interruption and repeated input. Stop background work when hidden, clean up listeners and graphics resources, and provide a static alternative for expensive scenes. Honour reduced motion by removing travel, parallax and auto-rotation while retaining essential progress and operation. Keep sound opt-in. Test the start, middle and settled frame for readability.
