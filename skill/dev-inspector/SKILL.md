---
name: dev-inspector
description: Add the Dev Inspector (localhost-only "Copy div names" strip: hover an element, ↑/↓ parent/child, click to copy its exact source file:line) to a web project, or jump to code from a locator the user pasted. Use when the user says "dev inspector lagao/add karo", "copy div names", "element picker", or pastes a locator like `src/pages/Landing.tsx:350 · header.ld-hero · "text"`.
---

# Dev Inspector

Source repo: github.com/nikhilbaisoya43/dev-inspector (local: ~/Desktop/hasslefree_2/extensions/dev-inspector).
Working copies of the files are in this skill's `assets/` — use those, not the npm package
(`@hasslefree/dev-inspector` is unpublished and its `exports` point at a `dist/index.mjs` that its build never makes).
Do NOT use the Vite plugin from the repo README: it regex-replaces the first `>` on a line and breaks `=>` lines.

## Job 1: a pasted locator → open the code

Format: `[data-id] path:line · tag.classes · #k/n · "text…"` (parts optional).
- `path:line` is relative to the Vite root (or repo root in growth-engine, e.g. `web/src/...`). Read that line directly — no search needed.
- `#k/n` = the same JSX line rendered n times (a list/map); k-th one was picked.
- `"text…"` = visible text, use it to confirm the right element.
- No `path:line` (only `tag.classes`) → the project has no data-src plugin; grep the class names.

## Job 2: add it to a project (React + Vite)

1. Copy `assets/DebugNames.ts`, `assets/DevInspectorBanner.tsx`, `assets/styles.css`, `assets/vite-src-tags.ts`
   into `<app>/src/dev-inspector/`. Skip if the project already has its own (growth-engine has `web/src/lib/DebugNames.tsx`).
2. Root component: `import DevInspectorBanner from "./dev-inspector/DevInspectorBanner";`
   + `import "./dev-inspector/styles.css";`, render `<DevInspectorBanner />` first. It returns null off-localhost.
3. `vite.config.ts`: wire `srcTagPlugin` into `@vitejs/plugin-react` **only for `command === "serve"`**
   (usage comment is at the top of `vite-src-tags.ts`). Prod builds must never get data-src.
   Needs `@vitejs/plugin-react` (Babel one). With `plugin-react-swc`, tell the user: SWC can't run this Babel plugin — switch to `plugin-react` for dev, or skip tags.
4. Exclude `src/dev-inspector/vite-src-tags.ts` from the app's browser tsconfig if it complains about `node:path`
   (or move it next to vite.config.ts).
5. Verify: typecheck/build passes; on `npm run dev`, elements carry `data-src` (check the served JS or the DOM) and the
   strip shows. Say plainly if you did not click-test it in a browser.

Other frameworks: call `installInspector()` from `DebugNames.ts` once on mount (Vue `onMounted`, Svelte `onMount`)
and import `styles.css`; there is no toggle strip there, so toggle with `setInspectorEnabled(true)` from the console.
`data-src` stamping above is JSX-only; elsewhere add `data-src="path:line"` by hand on key blocks.

Behaviour: localhost/127.0.0.1/::1 only; toggle saved in `localStorage["dev-inspector.enabled"]`; Alt+click = normal click.
