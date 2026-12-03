import { useEffect, useState } from "react";
import {
  INSPECTOR_EVENT,
  installInspector,
  isInspectorEnabled,
  isLocalHost,
  setInspectorEnabled,
} from "./DebugNames";

export default function DevInspectorBanner() {
  const local = isLocalHost();
  const [enabled, setEnabled] = useState(() => isInspectorEnabled());

  useEffect(() => {
    if (!local) return;
    installInspector();
    document.documentElement.classList.add("has-dev-inspector");

    const sync = () => setEnabled(isInspectorEnabled());
    window.addEventListener(INSPECTOR_EVENT, sync);
    return () => {
      document.documentElement.classList.remove("has-dev-inspector");
      window.removeEventListener(INSPECTOR_EVENT, sync);
    };
  }, [local]);

  if (!local) return null;

  return (
    <div className="dev-inspector-strip" data-id="DEV_INSPECTOR_STRIP">
      <span className="dev-inspector-label">
        <span className="dev-inspector-dot" />
        DEVELOPMENT ENVIRONMENT
        <span className="dev-inspector-host">{window.location.host}</span>
      </span>
      <button
        type="button"
        className={`dev-inspector-toggle${enabled ? " on" : ""}`}
        aria-pressed={enabled}
        onClick={() => setInspectorEnabled(!enabled)}
        title={
          enabled
            ? "Hover to see the block, ↑/↓ for parent/child, click to copy. Alt+click = normal click."
            : "Turn on to pick and copy a block's exact source location."
        }
      >
        <span className="dev-inspector-switch" />
        Copy div names: {enabled ? "ON" : "OFF"}
      </button>
    </div>
  );
}
