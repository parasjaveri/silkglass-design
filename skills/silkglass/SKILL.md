---
name: silkglass
description: Design, build, compare and audit web and mobile UI. Use for visual redesigns, product flows, motion, design systems and Silkglass projects.
---

# Silkglass

Read the project’s DESIGN.md and existing component conventions before choosing a direction. Treat approved decisions and rejected ideas as project-specific. Record new decisions only when confirmed. Use [the workbench](references/workbench.md) for project memory, design extraction, comparisons, accessibility, budgets, regression tests, Motion and optional Vercel AI SDK review or artwork. Local work needs no API key.

Design from the task and the material. Work in the project's framework or native platform. Standalone work needs no Silkglass runtime. Use the existing design system unless changing it is part of the brief.

## Choose the output

- **Critique**. Reproduce the journey, identify the first point of friction, and prioritise findings by harm. Give the screen or component, observed behaviour, consequence, correction and a check that proves the fix. Separate subjective preferences from failures. Leave files alone for a review-only request.
- **Design or redesign**. Inspect existing screens, source, content, routes and assets. Locate the theme owner and the states people rely on. For a concept request, give a concrete composition, state changes and responsive behaviour. When asked to build, deliver working UI in the existing app or a runnable prototype for a new idea.
- **Design system**. Find recurring decisions across real screens. Extract tokens and component rules from those uses, demonstrate at least one difficult state and document migration for changed public APIs. See [design decisions](references/design.md).
- **Silkglass features**. See [toolkit](references/toolkit.md) for the optional package, website editor, three-photo Stories, Fold, Resonance, Eclipse, Glide and Ink. A skill invocation alone does not select a template, theme, effect or dependency.

## Work through the brief

1. Name the audience, first decision, useful next action and visible success state. Choose constraints from the request and the existing product. Use real content when available. Mark illustrative data and keep it separate from production.
2. For an open design brief, render two structurally different compositions when a runnable surface is in scope. Hold the content and task constant, inspect both at the same widths, and compare a meaningful outcome before choosing. Choose by how quickly a person can recognise the task, do it and recover. For a marketing page or a developer tool, consult [landing page directions](references/directions.md) for two working compositions and a brief handoff. For a narrow edit, preserve the rest. Use [design decisions](references/design.md) for layout, type, colour and motion. When current visual inspiration is requested or material to the result, use [reference research](references/research.md).
3. Sketch the first viewport in concrete terms. Decide which real object carries attention, which control acts on it and what can move below. Pick one detail specific to this product. For original assets define subject, light, material and crop first. Use the app’s primitives, original artwork or an approved image tool. Remove decoration that competes with content. A familiar interaction can be the strongest visual element.
4. Build the smallest complete journey first. Follow [flows and states](references/flows.md) for application, commerce, form and mobile behaviour. Wire controls to real outcomes, retain user data, and clearly bound any simulation. Keep navigation, deep links and exports working.
5. Render at narrow and wide sizes. For a local interactive flow, run a trusted Playwright journey with the inspector and capture meaningful states after changes. Check the outcome, retained input and recovery. Inspect the actual output, exercise the main action and a failure or reversal, fix the largest remaining problem and repeat. Use [verification](references/verify.md) for checks and the optional local screenshot tool. For a spec without a running surface, supply acceptance criteria and identify what remains untested.

When evaluating the skill itself, use [the benchmark briefs](references/benchmarks.md) to compare against the same task without it.

Return the artifact or findings first. Explain the consequential design choice, what worked in testing and any meaningful limits. Include live links only for published work. Keep implementation notes out of customer-facing UI.
