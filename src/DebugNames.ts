const STORAGE_KEY = "dev-inspector.enabled";
export const INSPECTOR_EVENT = "dev-inspector:toggled";

export function isLocalHost(): boolean {
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]";
}

export function isInspectorEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

export function setInspectorEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {}
  document.documentElement.classList.toggle("dev-inspector-on", enabled);
  window.dispatchEvent(new Event(INSPECTOR_EVENT));
}

function tagWithClass(el: Element): string {
  const cls =
    typeof el.className === "string"
      ? el.className.trim().split(/\s+/).filter(Boolean).join(".")
      : "";
  return cls ? `${el.tagName.toLowerCase()}.${cls}` : el.tagName.toLowerCase();
}

export function locatorFor(el: HTMLElement, withText = true): string {
  const src = el.dataset.src;
  const head = [el.dataset.id ? `[${el.dataset.id}]` : "", src ?? ""]
    .filter(Boolean)
    .join(" ");
  const parts = [head || tagWithClass(el), ...(head ? [tagWithClass(el)] : [])];

  if (src) {
    const same = document.querySelectorAll(`[data-src="${CSS.escape(src)}"]`);
    if (same.length > 1) {
      parts.push(`#${Array.prototype.indexOf.call(same, el) + 1}/${same.length}`);
    }
  }

  if (withText) {
    const text = (el.innerText || "").replace(/\s+/g, " ").trim();
    if (text) {
      parts.push(
        `"${text.length > 40 ? `${text.slice(0, 40)}…` : text}"`
      );
    }
  }

  return parts.join(" · ");
}

function showToast(text: string): void {
  document.querySelectorAll(".dev-inspector-toast").forEach((t) => t.remove());
  const toast = document.createElement("div");
  toast.className = "dev-inspector-toast";
  toast.textContent = `Copied: ${text}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

const IGNORE =
  ".dev-inspector-strip, .dev-inspector-box, .dev-inspector-label, .dev-inspector-toast";
let installed = false;

export function installInspector(): void {
  if (installed || !isLocalHost()) return;
  installed = true;
  const root = document.documentElement;
  root.classList.toggle("dev-inspector-on", isInspectorEnabled());

  const box = document.createElement("div");
  box.className = "dev-inspector-box";
  const label = document.createElement("div");
  label.className = "dev-inspector-label";
  document.body.append(box, label);

  let base: HTMLElement | null = null;
  let level = 0;
  let lastX = 0,
    lastY = 0;

  const chain = (el: HTMLElement): HTMLElement[] => {
    const out: HTMLElement[] = [];
    for (
      let n: HTMLElement | null = el;
      n && n !== document.body;
      n = n.parentElement?.closest<HTMLElement>("[data-src]") ?? null
    ) {
      out.push(n);
    }
    return out;
  };

  const current = (): HTMLElement | null => {
    if (!base) return null;
    const c = chain(base);
    return c[Math.min(level, c.length - 1)] ?? null;
  };

  const hide = (): void => {
    box.style.display = "none";
    label.style.display = "none";
  };

  const draw = (): void => {
    const el = current();
    if (!isInspectorEnabled() || !el) return hide();

    const r = el.getBoundingClientRect();
    Object.assign(box.style, {
      display: "block",
      top: `${r.top}px`,
      left: `${r.left}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });

    const depth = chain(base!).length;
    label.textContent = `${locatorFor(el, false)}   ↑ parent${
      level > 0 ? " · ↓ child" : ""
    } · click = copy  (${level + 1}/${depth})`;
    label.style.display = "block";

    const top =
      r.top > 30 ? r.top - 26 : Math.min(r.bottom + 4, window.innerHeight - 26);
    Object.assign(label.style, {
      top: `${top}px`,
      left: `${Math.max(
        4,
        Math.min(r.left, window.innerWidth - label.offsetWidth - 4)
      )}px`,
    });
  };

  const pick = (x: number, y: number): void => {
    const hit = document.elementFromPoint(x, y) as HTMLElement | null;
    const next =
      hit && !hit.closest(IGNORE)
        ? hit.closest<HTMLElement>("[data-src]")
        : null;
    if (next !== base) {
      base = next;
      level = 0;
    }
    draw();
  };

  document.addEventListener(
    "mousemove",
    (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (isInspectorEnabled()) pick(lastX, lastY);
    },
    true
  );

  window.addEventListener(
    "scroll",
    () => {
      if (isInspectorEnabled()) pick(lastX, lastY);
    },
    true
  );

  window.addEventListener(INSPECTOR_EVENT, () =>
    isInspectorEnabled() ? pick(lastX, lastY) : hide()
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (
        !isInspectorEnabled() ||
        !base ||
        (e.key !== "ArrowUp" && e.key !== "ArrowDown")
      )
        return;
      e.preventDefault();
      const max = chain(base).length - 1;
      level =
        e.key === "ArrowUp"
          ? Math.min(level + 1, max)
          : Math.max(level - 1, 0);
      draw();
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      if (!isInspectorEnabled() || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest(IGNORE)) return;
      if (e.clientX || e.clientY) pick(e.clientX, e.clientY);
      const el = current();
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const text = locatorFor(el);
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast(text);
    },
    true
  );
}
