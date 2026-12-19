// Entry point for the local dev harness (npm run dev). Mounts the real panel
// against the mock backend so the UI runs entirely in the browser.

import "../src/sundial-panel";
import { createMockHass } from "./mock-backend";

const panel = document.createElement("sundial-panel");
// The panel only reads `hass.connection.sendMessagePromise`.
(panel as unknown as { hass: unknown }).hass = createMockHass();
document.body.appendChild(panel);

// Home Assistant's own breakpoint for turning its sidebar into an overlay.
const narrow = window.matchMedia("(max-width: 870px)");
const syncNarrow = (): void => {
  panel.narrow = narrow.matches;
};
narrow.addEventListener("change", syncNarrow);
syncNarrow();
