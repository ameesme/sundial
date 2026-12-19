import { css, unsafeCSS } from "lit";

import { HOURS } from "./utils";

export const MOBILE_QUERY = "(max-width: 960px)";
export const mobile = unsafeCSS(MOBILE_QUERY);

// Set on the root panel; custom properties inherit into every shadow root.
export const tokenStyles = css`
  :host {
    --bg: #fbf3e9;
    --surface: #fffaf2;
    --surface-alt: #f9f0e4;
    --border: #dec4a1;
    --text: #3d2c1e;
    --text-soft: #836a52;
    --accent: #c8743a;
    --accent-strong: #a8521f;
    --accent-light: #eda874;
    --accent-soft: #f0dcc3;
    --danger: #9c3b2e;
    --on-accent: #fff8ef;
    --scrim: rgba(61, 44, 30, 0.4);
    --shadow-sm: 0 1px 3px rgba(120, 80, 40, 0.4);
    --shadow: 0 2px 10px rgba(120, 80, 40, 0.12);
    --shadow-lg: 0 -8px 30px rgba(120, 80, 40, 0.3);
    color-scheme: light;

    --space: 4px;
    --space-2xs: calc(var(--space) * 0.5);
    --space-xs: var(--space);
    --space-sm: calc(var(--space) * 1.5);
    --space-md: calc(var(--space) * 2);
    --space-lg: calc(var(--space) * 3);
    --space-xl: calc(var(--space) * 4);
    --space-2xl: calc(var(--space) * 5);
    --space-3xl: calc(var(--space) * 7);

    --font-2xs: 0.6rem;
    --font-xs: 0.72rem;
    --font-sm: 0.8rem;
    --font-md: 0.85rem;
    --font-lg: 1.05rem;
    --font-xl: 1.3rem;
    --weight-medium: 500;
    --weight-semibold: 600;
    --leading: 1.4;
    --tracking: 0.05em;

    --hairline: 1px;
    --stroke: 2px;
    --line: var(--hairline) solid var(--border);
    --focus-ring: var(--stroke) solid var(--accent);
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-xl: 16px;
    --radius-full: 999px;

    --icon-xs: 14px;
    --icon-sm: 16px;
    --icon-md: 20px;
    --icon-lg: 32px;
    --control-sm: 28px;
    --control-md: 36px;
    --control-lg: 44px;
    --thumb: 18px;
    --slider-height: calc(var(--thumb) + 3 * var(--stroke));

    --faded: 0.45;
    --duration: 150ms;
    --duration-slow: 300ms;
    --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);

    --bar-height: var(--header-height, 56px);
    --side-width: 340px;
    --label-width: 230px;
    --brush-width: 420px;
    --field-width: 190px;
    --chart-height: 30px;
    --gutter: var(--space-2xl);
    --inset: var(--space-xl);
    --safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --safe-left: var(--safe-area-inset-left, env(safe-area-inset-left, 0px));
    --safe-right: var(--safe-area-inset-right, env(safe-area-inset-right, 0px));

    background: var(--bg);
    color: var(--text);
    font-family: var(--ha-font-family-body, Roboto, Noto, sans-serif);
  }

  :host([dark]) {
    --bg: #17120e;
    --surface: #211a15;
    --surface-alt: #2a211a;
    --border: #45362a;
    --text: #f3e8db;
    --text-soft: #ab947e;
    --accent: #d9834a;
    --accent-strong: #f0a86c;
    --accent-soft: #3a2b20;
    --danger: #e2705a;
    --on-accent: #1b1410;
    --shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
    color-scheme: dark;
  }

  @media ${mobile} {
    :host {
      --chart-height: 52px;
      --inset: var(--space-lg);
    }
  }
`;

// Shared element/class rules, included in every component's shadow root.
export const baseStyles = css`
  * {
    box-sizing: border-box;
  }

  .card {
    background: var(--surface);
    border: var(--line);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow);
    padding: var(--inset);
    margin-bottom: var(--space-xl);
  }

  .grow {
    flex: 1;
    min-width: 0;
  }

  .muted {
    color: var(--text-soft);
    font-size: var(--font-md);
  }

  .hint {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-md);
    color: var(--text-soft);
    font-size: var(--font-md);
    text-align: center;
  }

  .warn {
    margin: var(--space-xl) 0;
    padding: var(--space-md) var(--space-lg);
    font-size: var(--font-sm);
    line-height: var(--leading);
    color: var(--danger);
    background: var(--accent-soft);
    border-radius: var(--radius-md);
  }

  .pill {
    flex: none;
    padding: 0 var(--space-md);
    border-radius: var(--radius-full);
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: var(--font-2xs);
    font-weight: bold;
    line-height: var(--leading);
    letter-spacing: var(--tracking);
    text-transform: uppercase;
  }
  .pill.manual {
    background: var(--danger);
    color: var(--surface);
  }
  .pill.idle {
    background: transparent;
    color: var(--text-soft);
    box-shadow: inset 0 0 0 var(--hairline) var(--border);
  }

  .heading {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    color: var(--text);
    font-size: var(--font-xs);
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: var(--tracking);
  }

  .section {
    margin: var(--space-3xl) 0 var(--space-sm);
  }
  .section:first-child {
    margin-top: 0;
  }

  .field,
  .toggle {
    display: flex;
    font-size: var(--font-md);
    font-weight: var(--weight-medium);
    color: var(--text-soft);
  }
  .field {
    flex-direction: column;
    gap: var(--space-xs);
  }
  .field.inline {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-lg);
  }
  .field.inline select {
    width: auto;
    flex: 0 1 auto;
  }

  .field-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-md);
  }
  .field-head b,
  .duration-preview {
    color: var(--accent-strong);
    font-variant-numeric: tabular-nums;
  }
  .duration-preview {
    text-align: right;
    font-size: var(--font-xs);
    font-weight: var(--weight-semibold);
  }

  .grid,
  .pair {
    display: grid;
    gap: var(--space-xl);
  }
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(var(--field-width), 1fr));
  }
  .pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pair + .pair {
    margin-top: var(--space-xl);
  }

  .temp-gradient {
    height: var(--space-md);
    border-radius: var(--radius-sm);
    border: var(--line);
  }

  .minmax {
    position: relative;
    height: var(--slider-height);
  }
  .minmax-track {
    position: absolute;
    inset: calc((100% - var(--space-xs)) / 2) 0;
    border-radius: var(--radius-full);
    background: var(--accent-soft);
  }
  .minmax-fill {
    position: absolute;
    inset-block: 0;
    border-radius: inherit;
    background: var(--accent);
  }
  .minmax input[type="range"] {
    position: absolute;
    inset: 0;
    height: 100%;
    margin: 0;
    -webkit-appearance: none;
    appearance: none;
    pointer-events: none;
  }
  .minmax input[type="range"]::-webkit-slider-runnable-track {
    background: transparent;
    border: none;
  }
  .minmax input[type="range"]::-moz-range-track {
    background: transparent;
    border: none;
  }
  .minmax input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    margin-top: calc(
      (var(--slider-height) - var(--thumb) - 2 * var(--stroke)) / 2
    );
    border-radius: var(--radius-full);
    background: var(--accent);
    border: var(--stroke) solid var(--surface);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
  }
  .minmax input[type="range"]::-moz-range-thumb {
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    border-radius: var(--radius-full);
    background: var(--accent);
    border: var(--stroke) solid var(--surface);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
  }

  input[type="text"],
  input[type="number"],
  input[type="time"],
  select {
    font: inherit;
    color: var(--text);
    background: var(--surface);
    border: var(--line);
    border-radius: var(--radius-md);
    padding: var(--space-md) var(--space-lg);
    width: 100%;
    min-width: 0;
  }
  input:focus,
  select:focus {
    outline: var(--focus-ring);
    border-color: var(--accent);
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--accent);
    padding: 0;
    border: none;
    background: transparent;
  }
  input[type="range"]:focus:not(:focus-visible) {
    outline: none;
  }

  .toggle {
    --switch-height: calc(
      var(--thumb) + 2 * var(--stroke) + 2 * var(--hairline)
    );
    flex-direction: row-reverse;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    gap: var(--space-lg);
    cursor: pointer;
  }
  .toggle input[type="checkbox"] {
    -webkit-appearance: none;
    appearance: none;
    flex: none;
    width: calc(var(--switch-height) + var(--thumb) - var(--stroke));
    height: var(--switch-height);
    margin: 0;
    padding: var(--stroke);
    border: var(--line);
    border-radius: var(--radius-full);
    background: var(--accent-soft);
    cursor: pointer;
    transition:
      background var(--duration) ease,
      border-color var(--duration) ease;
  }
  .toggle input[type="checkbox"]::before {
    content: "";
    display: block;
    width: var(--thumb);
    height: var(--thumb);
    border-radius: var(--radius-full);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transition: transform var(--duration) ease;
  }
  .toggle input[type="checkbox"]:checked {
    background: var(--accent);
    border-color: var(--accent);
  }
  .toggle input[type="checkbox"]:checked::before {
    transform: translateX(calc(var(--thumb) - var(--stroke)));
  }
  .toggle input[type="checkbox"]:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }

  .btn,
  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-md);
    cursor: pointer;
  }
  .btn:focus-visible,
  .icon-btn:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }
  .btn:disabled,
  .icon-btn:disabled {
    opacity: var(--faded);
    cursor: default;
  }

  .btn {
    gap: var(--space-sm);
    font: inherit;
    font-weight: var(--weight-semibold);
    padding: var(--space-md) var(--space-lg);
    border: var(--hairline) solid var(--accent);
    background: var(--accent);
    color: var(--on-accent);
  }
  .btn svg {
    width: var(--icon-sm);
    height: var(--icon-sm);
    flex: none;
  }
  .btn.ghost,
  .btn.plain,
  .btn.danger {
    background: transparent;
    color: var(--accent-strong);
  }
  .btn.plain {
    border-color: transparent;
  }
  .btn.danger {
    color: var(--danger);
  }
  .btn.small {
    padding: var(--space-xs) var(--space-md);
    font-size: var(--font-sm);
  }

  .icon-btn {
    flex: none;
    width: var(--control-md);
    height: var(--control-md);
    padding: 0;
    border: var(--line);
    background: var(--surface);
    color: var(--accent-strong);
  }
  .icon-btn svg {
    width: var(--icon-md);
    height: var(--icon-md);
  }
  .icon-btn.active {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    opacity: 1;
  }
  .icon-btn.danger {
    color: var(--danger);
  }
  .icon-btn.plain {
    border-color: transparent;
    background: transparent;
  }
  .icon-btn.plain:hover {
    background: var(--accent-soft);
  }

  .actions {
    display: flex;
    gap: var(--space-md);
    flex-wrap: wrap;
    margin-top: var(--space-lg);
  }
  .actions:not(:last-child) {
    margin-bottom: var(--space-lg);
  }

  .empty {
    text-align: center;
    color: var(--text-soft);
    padding: var(--space-3xl);
  }

  @media ${mobile} {
    .card {
      padding-inline: 0;
      border: none;
      border-radius: 0;
      box-shadow: none;
      background: transparent;
    }
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

// The 24-cell brightness chart, shared by the timeline and the row preview.
export const cellStyles = css`
  .cells,
  .hours {
    display: grid;
    grid-template-columns: repeat(${HOURS.length}, minmax(0, 1fr));
    gap: var(--hairline);
  }
  .cells {
    position: relative;
    box-shadow: inset 0 calc(-1 * var(--hairline)) var(--border);
  }
  .cell {
    display: flex;
    align-items: flex-end;
    border-radius: var(--radius-xs);
    overflow: hidden;
  }
  .cell.explicit {
    background: var(--border);
  }
  .cell .fill {
    width: 100%;
    border-radius: var(--radius-xs);
  }
`;

// The value editor built by `brushFields`: sliders plus the colour swatch.
export const brushStyles = css`
  .unused .minmax {
    opacity: var(--faded);
  }
  .swatch {
    position: relative;
    flex: none;
    width: var(--control-md);
    height: var(--control-md);
    border-radius: var(--radius-md);
  }
  .swatch.picker {
    padding: var(--stroke);
    background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);
  }
  .swatch.picker:focus-within {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }
  .swatch input[type="color"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .swatch.override {
    display: grid;
    padding: 0;
    border: var(--line);
    background: none;
    color: var(--text);
    cursor: pointer;
  }
  .swatch.override:hover {
    border-color: var(--accent-strong);
    color: var(--accent-strong);
  }
  .swatch.override:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }
  .swatch.override > * {
    grid-area: 1 / 1;
  }
  .swatch.override svg {
    place-self: center;
    width: var(--icon-md);
    height: var(--icon-md);
  }
  .swatch-cell {
    display: flex;
    align-items: flex-end;
    height: 100%;
    border: var(--stroke) solid var(--surface);
    border-radius: calc(var(--radius-md) - var(--stroke));
    overflow: hidden;
    background: var(--border);
  }
  .swatch-cell.unset {
    background: var(--surface);
  }
  .swatch-cell i {
    width: 100%;
    border-radius: var(--radius-xs);
  }
`;
