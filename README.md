# Dev Inspector — Standalone UI Inspector Service

Ek lightweight, **localhost-only** development tool jo UI elements ko inspect karke unka exact source location copy karne deta hai.

## Features

✅ **Hover & Pick** — Elements ko hover karke highlight hota hai  
✅ **Parent/Child Navigation** — `↑/↓` arrow keys se navigate karo  
✅ **Copy Source Location** — Click karke file path, line number, class, text sabh copy hota hai  
✅ **Toast Notification** — Confirm notification when copied  
✅ **localStorage Persistence** — Toggle state save rehti hai  
✅ **React Compatible** — React 16.8+ ke saath kaam karata hai (optional)  
✅ **Framework Agnostic** — Pure JS bhi use kar sakte ho  

## Installation

> ⚠️ `@hasslefree/dev-inspector` npm pe published nahi hai, aur `npm run build` abhi `exports` wali `dist/index.mjs` nahi banata. Isliye source copy karna hi sabse reliable tareeka hai.

**Option A — Claude Code skill (easiest):** skill install karo (neeche "Claude Code skill" section), phir Claude ko bolo *"dev inspector lagao"*. Wo files copy karke banner + Vite plugin khud laga dega.

**Option B — manual copy:**
```bash
mkdir -p <app>/src/dev-inspector
cp skill/dev-inspector/assets/* <app>/src/dev-inspector/
```
Phir imports `@hasslefree/dev-inspector` ki jagah `./dev-inspector/...` se karo:
```tsx
import DevInspectorBanner from "./dev-inspector/DevInspectorBanner";
import "./dev-inspector/styles.css";
```

## Usage

### Option 1: React Component (Recommended)

Apne app ke root mein add karo:

```tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

export default function App() {
  return (
    <>
      <DevInspectorBanner />
      {/* Rest of your app */}
    </>
  );
}
```

### Option 2: Vanilla JS (Framework-agnostic)

```js
import { installInspector, isLocalHost } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

if (isLocalHost()) {
  installInspector();
  // Manually add banner HTML if needed
}
```

### Option 3: Manual Banner + Inspector

Banner HTML manually add karo:

```html
<div class="dev-inspector-strip" data-id="DEV_INSPECTOR_STRIP">
  <span class="dev-inspector-label">
    <span class="dev-inspector-dot"></span>
    DEVELOPMENT ENVIRONMENT
    <span class="dev-inspector-host">localhost:5173</span>
  </span>
  <button type="button" class="dev-inspector-toggle">
    <span class="dev-inspector-switch"></span>
    Copy div names: OFF
  </button>
</div>
```

Then JS mein:

```js
import { installInspector, setInspectorEnabled } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

installInspector();

document.querySelector(".dev-inspector-toggle").addEventListener("click", () => {
  setInspectorEnabled(!isInspectorEnabled());
});
```

## How It Works

### Data Attributes Setup

Inspector को काम करने के लिए, अपने JSX/HTML elements पर `data-src` attribute add करना होगा:

**Vite + `@vitejs/plugin-react` ke saath (Recommended):**

`skill/dev-inspector/assets/vite-src-tags.ts` ek Babel plugin hai jo har lowercase JSX element (`div`, `span`, …) pe `data-src="path:line"` lagata hai. Sirf dev server (`serve`) mein chalta hai — prod build mein source paths kabhi nahi jaate.

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { srcTagPlugin } from "./src/dev-inspector/vite-src-tags";

export default defineConfig(({ command }) => ({
  plugins: [react(command === "serve" ? { babel: { plugins: [srcTagPlugin] } } : {})],
}));
```

- `@vitejs/plugin-react-swc` pe ye Babel plugin nahi chalta — dev ke liye `plugin-react` use karo.
- Browser tsconfig `node:path` pe complain kare to `vite-src-tags.ts` ko `vite.config.ts` ke paas rakh do.
- Purana line-by-line regex plugin use mat karo: wo `=>` wali lines tod deta tha.

**Manually (कम आदर्श):**

```jsx
export function MyComponent() {
  return (
    <div data-src="src/components/MyComponent.tsx:10" data-id="my-component-root">
      <button data-src="src/components/MyComponent.tsx:11">Click me</button>
    </div>
  );
}
```

## API Reference

### Core Functions

```ts
// Check if running on localhost
isLocalHost(): boolean

// Check if inspector is enabled
isInspectorEnabled(): boolean

// Toggle inspector on/off
setInspectorEnabled(enabled: boolean): void

// Install the inspector (call once on app init)
installInspector(): void

// Get formatted locator for an element
locatorFor(el: HTMLElement, withText?: boolean): string

// Event fired when toggle state changes
INSPECTOR_EVENT: "dev-inspector:toggled"
```

### LocalStorage Keys

```ts
"dev-inspector.enabled" // "on" or "off"
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Hover** | Highlight element under cursor |
| **↑** | Move to parent element |
| **↓** | Move to child element |
| **Click** | Copy element locator to clipboard |
| **Alt + Click** | Normal click (pass through) |

## Security

🔒 **Localhost-only** — Production environments mein automatically disabled  
🔒 **localStorage** — Client-side only, no network requests  
🔒 **No data collection** — Purely local development tool

## Integration Examples

### growth-engine (पहले से मौजूद)

Apna copy `web/src/lib/DebugNames.tsx` + `web/vite.config.ts` mein `srcTagPlugin` — wahi isi plugin ka original hai.

### b2c_website (React 17)

```tsx
// src/App.tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

export function App() {
  return (
    <>
      <DevInspectorBanner />
      {/* Your app content */}
    </>
  );
}
```

### Custom Project (किसी भी framework)

```ts
// main.ts या index.js
import { installInspector, isLocalHost } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

if (isLocalHost()) {
  installInspector();
}
```

## Troubleshooting

**Inspector दिख नहीं रहा है?**
- Check करो कि `isLocalHost()` true return कर रहा है
- Browser console में `localStorage.getItem("dev-inspector.enabled")` देखो
- CSS import हो रही है क्या: `import "@hasslefree/dev-inspector/styles"`

**Elements highlight नहीं हो रहे?**
- Ensure कि JSX में `data-src` attributes हैं
- Vite plugin सही configure है क्या check करो

**Copy काम नहीं कर रहा?**
- Alt+click करके check करो कि normal click काम कर रहा है
- Browser console errors देखो

## Contributing

इस package को improve करने के लिए:

```bash
cd extensions/dev-inspector
npm run build  # Production build
npm run dev    # Watch mode
```

## License

MIT

## Claude Code skill

`skill/dev-inspector/` is a Claude Code skill: it adds the inspector to a project (copies `assets/` + a dev-only Babel `data-src` plugin) and opens code from a pasted locator.

```bash
cp -R skill/dev-inspector ~/.claude/skills/
```

`skill/dev-inspector/assets/` holds copies of `src/DebugNames.ts`, `src/DevInspectorBanner.tsx` and `src/styles.css` — update them when `src/` changes.
