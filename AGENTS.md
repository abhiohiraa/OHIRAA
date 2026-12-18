<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## OHIRAA UI implementation rules

Before implementing UI, read `docs/DESIGN_SYSTEM.md` and the relevant page/component guidance in `docs/COMPONENT_INVENTORY.md`, `docs/PAGE_DESIGN_GUIDELINES.md`, and `docs/RESPONSIVE_DESIGN_GUIDELINES.md`.

- Inspect existing routes, components, and their owning stylesheets before creating UI; reuse suitable components and patterns.
- Reuse existing CSS variables, typography, spacing, imagery, and responsive behavior when they fit the role. Keep intentional page-specific layouts, including lookbook and checkout shells.
- Keep buttons, forms, cards, and navigation consistent with the closest existing component. Avoid duplicate components, unnecessary CSS duplication, and conflicting visual patterns.
- Preserve existing routes, functionality, metadata, and integrations. Use semantic HTML, keyboard-accessible interactions, visible focus, and reduced-motion support.
- Validate new UI against the relevant existing pages at desktop, tablet, and mobile sizes. Fix inconsistencies before considering the work complete.
- Do not silently migrate architecture or broadly redesign existing routes as part of a page task.

If implementation evidence conflicts with the docs, follow the current source, update the relevant design documentation, and explain any proposed broad visual correction before applying it.
