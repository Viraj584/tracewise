# Catalog page refinement

- CertificationsPage uses SectionRule for each group, frames each scrolling table, and highlights body rows on hover.
- LibraryPage shows the selected topic and book count above the list. Each book has a copper rail on hover or focus within the row.
- ProjectsPage shows the active source and filtered project count above the list. The source selector has a desktop rail and a via beside the active button.

All requested changes are included. Both acceptance commands passed. Lint reports existing warnings, including two on the ProjectsPage filter groups.

## Acceptance output

```text
$ npx tsc --noEmit -p tsconfig.app.json
npm notice run tracewise@0.0.0 npx
npm notice run 'tsc' --noEmit -p tsconfig.app.json
```

Exit code 0.

```text
$ npm run lint
npm notice run tracewise@0.0.0 lint
npm notice run oxlint
scripts/measure-cpu.mjs:22:39: warning eslint(no-unused-vars): Variable 'switchWall' is declared but never used. Unused variables should start with a '_'. help: Consider removing this declaration.
src/features/coa/SceneSlot.tsx:32:10: warning react(static-components): Cannot create components during render help: Components created during render will reset their state each time they are created. Declare components outside of render
src/content/algorithms/index.ts:12:31: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/app/CommandPalette.tsx:18:19: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/app/CommandPalette.tsx:36:13: warning jsx-a11y(no-autofocus): The `autoFocus` attribute is found here, which can cause usability issues for sighted and non-sighted users. help: Remove the `autoFocus` attribute.
src/app/CommandPalette.tsx:49:13: warning jsx-a11y(no-noninteractive-element-to-interactive-role): Non-interactive elements should not be assigned interactive roles. help: Remove the interactive role or use an appropriate interactive element instead.
src/app/CommandPalette.tsx:49:13: warning jsx-a11y(prefer-tag-over-role): Prefer `datalist, select` over `role` attribute `listbox`. help: Replace HTML elements with `role` attribute `listbox` to corresponding semantic HTML tag `datalist, select`.
src/app/CommandPalette.tsx:53:13: warning jsx-a11y(control-has-associated-label): A control must be associated with a text label. help: Add a text label to the control element. This can be done by adding text content, an `aria-label` attribute, or an `aria-labelledby` attribute.
src/app/CommandPalette.tsx:53:40: warning jsx-a11y(no-noninteractive-element-to-interactive-role): Non-interactive elements should not be assigned interactive roles. help: Remove the interactive role or use an appropriate interactive element instead.
src/app/CommandPalette.tsx:53:40: warning jsx-a11y(prefer-tag-over-role): Prefer `option` over `role` attribute `option`. help: Replace HTML elements with `role` attribute `option` to corresponding semantic HTML tag `option`.
src/components/ui/solder-pad.tsx:14:7: warning jsx-a11y(prefer-tag-over-role): Prefer `input` over `role` attribute `checkbox`. help: Replace HTML elements with `role` attribute `checkbox` to corresponding semantic HTML tag `input`.
src/components/ui/button.tsx:6:14: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
src/features/curriculum/Instrument.tsx:43:10: warning react(static-components): Cannot create components during render help: Components created during render will reset their state each time they are created. Declare components outside of render
src/features/curriculum/Curriculum.tsx:89:7: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/features/curriculum/Curriculum.tsx:27:15: warning jsx-a11y(control-has-associated-label): A control must be associated with a text label. help: Add a text label to the control element. This can be done by adding text content, an `aria-label` attribute, or an `aria-labelledby` attribute.
src/features/pages/ProjectsPage.tsx:33:14: warning jsx-a11y(prefer-tag-over-role): Prefer `address, details, fieldset, hgroup, optgroup` over `role` attribute `group`. help: Replace HTML elements with `role` attribute `group` to corresponding semantic HTML tag `address, details, fieldset, hgroup, optgroup`.
src/features/pages/ProjectsPage.tsx:40:14: warning jsx-a11y(prefer-tag-over-role): Prefer `address, details, fieldset, hgroup, optgroup` over `role` attribute `group`. help: Replace HTML elements with `role` attribute `group` to corresponding semantic HTML tag `address, details, fieldset, hgroup, optgroup`.
src/features/board/Board.tsx:41:26: warning react(use-memo): Expected the first argument to be an inline function expression help: Pass an inline function expression as the first argument
src/features/board/Board.tsx:98:7: warning jsx-a11y(prefer-tag-over-role): Prefer `address, details, fieldset, hgroup, optgroup` over `role` attribute `group`. help: Replace HTML elements with `role` attribute `group` to corresponding semantic HTML tag `address, details, fieldset, hgroup, optgroup`.
src/features/board/Board.tsx:236:13: warning jsx-a11y(prefer-tag-over-role): Prefer `a, area` over `role` attribute `link`. help: Replace HTML elements with `role` attribute `link` to corresponding semantic HTML tag `a, area`.
src/features/board/Board.tsx:300:7: warning jsx-a11y(prefer-tag-over-role): Prefer `a, area` over `role` attribute `link`. help: Replace HTML elements with `role` attribute `link` to corresponding semantic HTML tag `a, area`.
src/features/pages/RoadmapPage.tsx:221:7: warning jsx-a11y(prefer-tag-over-role): Prefer `dialog` over `role` attribute `dialog`. help: Replace HTML elements with `role` attribute `dialog` to corresponding semantic HTML tag `dialog`.
src/features/pages/RoadmapPage.tsx:238:7: warning jsx-a11y(label-has-associated-control): A form label must be associated with a control. help: Either give the label a `htmlFor` attribute with the id of the associated control, or wrap the label around the control.
src/features/pages/catalog-ui.tsx:10:56: warning jsx-a11y(prefer-tag-over-role): Prefer `img` over `role` attribute `img`. help: Replace HTML elements with `role` attribute `img` to corresponding semantic HTML tag `img`.
src/features/pages/distro-logo.tsx:9:14: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
src/visuals/pcb.tsx:9:17: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
src/visuals/pcb.tsx:337:17: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
src/features/algorithms/Player.tsx:17:5: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/features/algorithms/Player.tsx:45:7: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/features/algorithms/Player.tsx:89:6: warning jsx-a11y(no-noninteractive-element-interactions): Non-interactive elements should not be assigned mouse or keyboard event listeners. help: Move the handler to an interactive element, or use an appropriate interactive role.
src/features/algorithms/Player.tsx:92:7: warning jsx-a11y(no-noninteractive-tabindex): `tabIndex` should only be declared on interactive elements. help: The `tabIndex` attribute should be removed.
src/features/algorithms/Player.tsx:139:16: warning jsx-a11y(prefer-tag-over-role): Prefer `address, details, fieldset, hgroup, optgroup` over `role` attribute `group`. help: Replace HTML elements with `role` attribute `group` to corresponding semantic HTML tag `address, details, fieldset, hgroup, optgroup`.
src/features/coa/scenes/kit/SceneShell.tsx:215:13: warning jsx-a11y(prefer-tag-over-role): Prefer `img` over `role` attribute `img`. help: Replace HTML elements with `role` attribute `img` to corresponding semantic HTML tag `img`.
src/features/coa/scenes/ExplorerPage.tsx:415:19: warning jsx-a11y(prefer-tag-over-role): Prefer `img` over `role` attribute `img`. help: Replace HTML elements with `role` attribute `img` to corresponding semantic HTML tag `img`.
```

Exit code 0.
