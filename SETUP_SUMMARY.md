# Dev Inspector — Standalone Service Setup Summary

## ✅ Created Files

```
extensions/dev-inspector/
├── package.json                 # NPM package configuration
├── tsconfig.json               # TypeScript setup
├── .gitignore                  # Git ignore rules
├── README.md                   # Main documentation
├── INTEGRATION.md              # How to integrate in projects
├── SETUP_SUMMARY.md            # This file
└── src/
    ├── index.ts               # Main export file
    ├── DebugNames.ts          # Core inspector logic
    ├── DevInspectorBanner.tsx  # React component
    └── styles.css             # Complete styling
```

## 🎯 What It Does

यह एक **standalone service** है जो:

1. **किसी भी project में add किया जा सकता है**
2. **UI elements को inspect करता है** (file path + line number + class + text)
3. **Localhost-only है** (production में disable)
4. **React-optional है** (vanilla JS भी काम करता है)
5. **Copy-to-clipboard functionality** provide करता है

## 🚀 Quick Start

### For growth-engine (Replace existing)

```bash
cd growth-engine
npm install ../extensions/dev-inspector
```

Then in `web/src/App.tsx`:
```tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

export function App() {
  return <DevInspectorBanner />;
}
```

### For b2c_website (New integration)

```bash
cd b2c_website
npm install ../extensions/dev-inspector
```

Add Vite plugin in `vite.config.ts` (see INTEGRATION.md for details).

Then in `App.tsx`:
```tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";
```

### For any other project

```bash
npm install ../extensions/dev-inspector
```

Import करो जहां चाहे:
```ts
import { installInspector } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

installInspector();
```

## 📋 Key Features

| Feature | Description |
|---------|-------------|
| **Hover Highlight** | Elements को highlight करता है जब hover करो |
| **Arrow Navigation** | `↑/↓` से parent/child navigate करो |
| **Click to Copy** | Element का full locator copy करो |
| **Toast Notification** | Copied confirmation दिखाता है |
| **Localhost Guard** | Production में automatically disable |
| **localStorage Persistence** | Toggle state save रहता है |

## 🔌 Integration Points

### Available Exports

```ts
// Functions
export function isLocalHost(): boolean
export function isInspectorEnabled(): boolean
export function setInspectorEnabled(enabled: boolean): void
export function installInspector(): void
export function locatorFor(el: HTMLElement, withText?: boolean): string

// React Component
export { default as DevInspectorBanner }

// Event
export const INSPECTOR_EVENT = "dev-inspector:toggled"
```

### CSS Classes

```css
.dev-inspector-strip      /* Main banner */
.dev-inspector-toggle     /* Toggle button */
.dev-inspector-box        /* Highlight box */
.dev-inspector-label      /* Info label */
.dev-inspector-toast      /* Notification toast */
```

## 📊 How It Works

```
User Action              → Inspector Logic
─────────────────────────────────────────
Hover element            → Highlight + show label
Press ↑ / ↓            → Navigate parent/child chain
Click on element        → Copy locator to clipboard
Toggle button           → Enable/disable + persist state
Alt+Click              → Ignore inspector (normal click)
```

## 🛠️ Development

### Build

```bash
cd extensions/dev-inspector
npm install
npm run build
```

### Watch Mode

```bash
npm run dev
```

Output: `dist/` folder with:
- `index.js` (CommonJS)
- `index.mjs` (ES Module)
- `index.d.ts` (TypeScript definitions)
- `styles.css` (Stylesheet)

## 📝 Next Steps

1. **Integrate in growth-engine** (replace existing DevBanner)
2. **Integrate in b2c_website** (add Vite plugin first)
3. **Test in other projects** (extensions, aione, etc.)
4. **Consider publishing to npm** (if needed for external projects)

## ⚠️ Important Notes

- **Requires data-src attributes** on JSX elements for full functionality
  - Growth-engine: Already has them (via Vite plugin in vite.config.ts)
  - b2c_website: Need to add Vite plugin (see INTEGRATION.md)
  - New projects: Add plugin or manually stamp attributes

- **Localhost only** — No impact on production builds

- **TypeScript support** — Full TS support included, types exported

- **Framework agnostic** — Works with React, Vue, Svelte, vanilla JS, etc.

## 🎓 Usage Examples

See `INTEGRATION.md` for detailed examples:
- Growth-engine (React)
- b2c_website (React 17 + Vite)
- Next.js 13+ (App Router)
- SvelteKit
- Vue 3
- Vanilla JS

## 🐛 Debugging

Check browser console for:
```js
// Test localhost detection
isLocalHost() // should return true

// Check persistence
localStorage.getItem("dev-inspector.enabled") // "on" or "off"

// Check installation
window.__DEV_INSPECTOR_INSTALLED__ // true/false (optional)
```

## 📚 Documentation

- **README.md** — Features, API reference, usage
- **INTEGRATION.md** — Step-by-step integration for different projects
- **SETUP_SUMMARY.md** — This file, overview

---

**Ready to integrate?** See `INTEGRATION.md` for your specific project type.
