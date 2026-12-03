// Dev-only: stamps every lowercase JSX element with data-src="<path>:<line>" so Dev Inspector
// can copy the exact source location. Prod build never gets it (source paths must not ship).
// Usage in vite.config.ts:
//   import { srcTagPlugin } from "./src/dev-inspector/vite-src-tags";
//   export default defineConfig(({ command }) => ({
//     plugins: [react(command === "serve" ? { babel: { plugins: [srcTagPlugin] } } : {})],
//   }));
import { relative, sep } from "node:path";

export function srcTagPlugin({ types: t }: any) {
  return {
    visitor: {
      JSXOpeningElement(path: any, state: any) {
        const { name, attributes, loc } = path.node;
        if (!loc || name.type !== "JSXIdentifier" || !/^[a-z]/.test(name.name)) return;
        if (attributes.some((a: any) => a.type === "JSXAttribute" && a.name?.name === "data-src")) return;
        const file = relative(state.cwd ?? process.cwd(), state.filename).split(sep).join("/");
        attributes.push(t.jsxAttribute(t.jsxIdentifier("data-src"), t.stringLiteral(`${file}:${loc.start.line}`)));
      },
    },
  };
}
