# Integration Guide — Dev Inspector in Existing Projects

अपने projects में dev-inspector को integrate करने का step-by-step guide.

## 1. growth-engine (Already has custom version)

अगर अभी अपना version use कर रहे हो तो उसे replace करना optional है. Lekin आप इसको use करना चाहो:

```bash
cd growth-engine

# Option A: npm से install करो (अगर published है)
npm install @hasslefree/dev-inspector

# Option B: Local monorepo reference (अभी के लिए)
npm install ../extensions/dev-inspector
```

फिर `growth-engine/web/src/App.tsx` में:

```diff
- import DevBanner from "./components/DevBanner";
+ import { DevInspectorBanner } from "@hasslefree/dev-inspector";
+ import "@hasslefree/dev-inspector/styles";

  export function App() {
    return (
-     <DevBanner />
+     <DevInspectorBanner />
      {/* rest */}
    );
  }
```

Aur old files को delete करो:
```bash
rm growth-engine/web/src/components/DevBanner.tsx
rm growth-engine/web/src/lib/DebugNames.tsx
```

---

## 2. b2c_website (React 17 + Vite)

### Step 1: Install

```bash
cd b2c_website
npm install ../extensions/dev-inspector
```

### Step 2: Add Vite Plugin for data-src

`b2c_website/vite.config.ts` को update करो:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

const addDataSrcPlugin = {
  name: "add-data-src-attributes",
  transform(code, id) {
    // Sirf src folder ke JSX/TSX files
    if (!id.includes("src/") || !/\.(jsx?|tsx?)$/.test(id)) return;
    
    // Production mein disable
    if (process.env.NODE_ENV === "production") return;
    
    const relativePath = path.relative(process.cwd(), id);
    const lines = code.split("\n");
    const transformed = lines
      .map((line, idx) => {
        // JSX opening tags को target करो
        const match = line.match(/(<[A-Za-z][A-Za-z0-9]*[^>]*)(>)/);
        if (match && !line.includes("data-src") && !line.includes("//")) {
          return line.replace(match[0], `${match[1]} data-src="${relativePath}:${idx + 1}"${match[2]}`);
        }
        return line;
      })
      .join("\n");
    
    return { code: transformed };
  },
};

export default defineConfig({
  plugins: [react(), addDataSrcPlugin],
  // ... rest of config
});
```

### Step 3: Add to Root Component

`b2c_website/src/App.tsx` में:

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

### Step 4: Update CSS

Agar `styles.css` में custom banner styles हैं तो remove करो, inspector के styles use करेगे.

---

## 3. नया Project (Next.js, SvelteKit, etc.)

### Next.js 13+ (App Router)

`app/layout.tsx`:
```tsx
import { DevInspectorBanner } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <DevInspectorBanner />
        {children}
      </body>
    </html>
  );
}
```

### SvelteKit

`src/routes/+layout.svelte`:
```svelte
<script>
  import { onMount } from "svelte";
  import { installInspector } from "@hasslefree/dev-inspector";
  import "@hasslefree/dev-inspector/styles";
  
  onMount(() => {
    installInspector();
  });
</script>

<slot />
```

### Vue 3

`src/App.vue`:
```vue
<script setup>
import { onMounted } from "vue";
import { installInspector } from "@hasslefree/dev-inspector";
import "@hasslefree/dev-inspector/styles";

onMounted(() => {
  installInspector();
});
</script>

<template>
  <!-- Your app -->
</template>
```

---

## 4. Configuration

### Localhost Detection

अगर `localhost:5173` के अलावा और ports पर काम करना हो:

```ts
import { isLocalHost } from "@hasslefree/dev-inspector";

// अपनी custom check करो
const isDev = window.location.hostname === "localhost" || 
              window.location.hostname === "127.0.0.1";

if (isDev) {
  installInspector();
}
```

### Conditional Import (Production)

```ts
if (process.env.NODE_ENV === "development") {
  const { DevInspectorBanner } = await import("@hasslefree/dev-inspector");
  // Use component
}
```

---

## 5. TypeScript Support

Type definitions automatically include हैं. अगर issue आए:

```ts
declare module "@hasslefree/dev-inspector" {
  export function isLocalHost(): boolean;
  export function isInspectorEnabled(): boolean;
  export function setInspectorEnabled(enabled: boolean): void;
  export function installInspector(): void;
  export function locatorFor(el: HTMLElement, withText?: boolean): string;
  export const INSPECTOR_EVENT: string;
  export { default as DevInspectorBanner } from "./DevInspectorBanner";
}
```

---

## 6. Custom Styling

Default styles override करने के लिए अपनी CSS में:

```css
.dev-inspector-strip {
  background: #1a202c; /* Custom background */
  border-bottom-color: #f59e0b; /* Custom border */
}

.dev-inspector-box {
  border-color: #3b82f6; /* Custom highlight color */
  background: rgba(59, 130, 246, 0.1);
}

.dev-inspector-toggle.on {
  background: #10b981; /* Custom toggle color */
}
```

---

## 7. Troubleshooting Integration

| Issue | Solution |
|-------|----------|
| Banner show नहीं हो रहा | Check `isLocalHost()` return value, console देखो |
| data-src attributes नहीं दिख रहे | Vite plugin configured? Dev mode में हो? |
| Styles apply नहीं हो रहे | CSS import करा: `import "@hasslefree/dev-inspector/styles"` |
| TypeScript errors | npm install के बाद `npm run build` करो |

---

## Next Steps

1. किसी project में add करो
2. `npm run dev` करके test करो
3. Inspector toggle करके elements pick करो
4. Issues report करो या improvements suggest करो
