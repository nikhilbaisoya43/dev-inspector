# Dev Inspector — 30-Second Quickstart

## Install

```bash
npm install ../extensions/dev-inspector
```

## React Apps

```tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

export function App() {
  return (
    <>
      <DevInspectorBanner />
      {/* Your app */}
    </>
  );
}
```

## Vanilla JS

```js
import { installInspector } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

installInspector();
```

## How to Use

1. **Toggle "Copy div names: ON"** in the top banner
2. **Hover** over any element → it highlights
3. **Press ↑/↓** to navigate parent/child
4. **Click** to copy the element's source location
5. **Check clipboard** → `web/src/pages/Landing.tsx:350 · header.ld-hero`

## That's It! 🎉

For more details: see `README.md`  
For integration in specific projects: see `INTEGRATION.md`
