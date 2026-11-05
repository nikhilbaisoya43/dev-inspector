// Core functionality
export {
  isLocalHost,
  isInspectorEnabled,
  setInspectorEnabled,
  installInspector,
  locatorFor,
  INSPECTOR_EVENT,
} from "./DebugNames";

// React component
export { default as DevInspectorBanner } from "./DevInspectorBanner";

// Import styles (CSS will be bundled)
import "./styles.css";
