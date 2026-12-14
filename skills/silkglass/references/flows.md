# Build complete interactions

Trace the task from entry to a visible result, then back or through a recoverable failure. For each meaningful state identify the trigger, visible change, persisted data, next focus and escape route. Include only states the product can reach.

## Application screens

- **Queue or dashboard.** Start with a decision someone can act on. Show the timeframe, comparison baseline, units and freshness. Keep filters near results and give “no matches” a way to clear filters. Preserve selection by record ID across sorting. On a phone use a priority column with details, or a locally scrollable comparison with visible cues. Recheck totals after filtering. Make charts understandable without hovering.
- **Editor.** Preserve draft content across preview, back and validation errors. Distinguish saved locally, saving, synchronised and failed. Test undo or cancel. A preview should reflect actual output. Reopen exported files in a fresh session. Keep examples separate from drafts.
- **Forms and onboarding.** Use persistent labels, suitable input types and autocomplete. Ask for the earliest necessary information. Validate with specific corrections close to the input. Keep all unaffected entries. On submit, prevent duplicates, report progress, handle failure and place focus at the relevant error or confirmation.
- **Plans, checkout and reservations.** Derive price, billing period, fees and limits from the same data as the action. Make annual totals and recurring terms explicit. Allow review and revision without losing the rest. Handle a changed quote or unavailable item. Never simulate a real purchase or fabricate a testimonial.
- **Content or search.** Distinguish a first visit, no results, lost connection, lack of access and removed content. Offer the relevant next step. Preserve the search and scroll position on return. Avoid exposing private filters in a shared URL.

## Across devices

Choose the narrow layout by task priority. A detail pane may become a route with a back action. A toolbar may move less frequent tools to a named menu. Keep consequential actions visible and far enough apart. Allow for safe areas, virtual keyboards and changing viewport heights. Avoid hover-only discovery. Provide tap or keyboard alternatives to dragging and swiping.

Use native controls and headings where possible. For a modal, label it, move focus inside, support dismissal when appropriate and restore focus to its trigger. Announce asynchronous outcomes without reading every animation frame. For toggles, distinguish a stable label plus pressed state from a changing action label. Preserve keyboard and screen-reader meaning through responsive changes.
