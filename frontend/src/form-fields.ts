import { html, nothing, type TemplateResult } from "lit";

import "./components/info-tip";
import { pencilIcon } from "./icons";
import type { Brush } from "./types";
import {
  BASE_BRUSH,
  DEFAULT_RGB,
  KELVIN_MAX,
  KELVIN_MIN,
  formatDuration,
  hexToRgb,
  kelvinGradientCss,
  kelvinToCss,
  rgbToHex,
} from "./utils";

// Small presentational field builders shared by every editor/tab. They rely on
// the `.field`/`.toggle`/`.section`/`.minmax` classes from baseStyles being
// present in the host.

// A small uppercase section heading; `info` adds an ⓘ tooltip beside it.
export function sectionHeading(title: string, info?: string): TemplateResult {
  return html`<div class="section heading">
    ${title}
    ${info ? html`<sundial-info-tip .text=${info}></sundial-info-tip>` : nothing}
  </div>`;
}

// The panel's custom single-value slider (same styling as the min–max
// control): a soft track with a fill up to the thumb, and the styled native
// input on top.
export function slider(
  value: number,
  min: number,
  max: number,
  step: number,
  onChange: (value: number) => void,
  gradient?: string
): TemplateResult {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return html`<div class="minmax">
    <div class="minmax-track" style=${gradient ? `background:${gradient}` : nothing}>
      ${gradient
        ? nothing
        : html`<div class="minmax-fill" style="left:0;width:${pct}%"></div>`}
    </div>
    <input
      type="range"
      min=${min}
      max=${max}
      step=${step}
      .value=${String(value)}
      @input=${(e: Event) =>
        onChange(Number((e.target as HTMLInputElement).value))}
    />
  </div>`;
}

// A dual-thumb min–max range slider built from two overlapped native range
// inputs (pointer events on the thumbs only). Optional `gradient` renders an
// indication strip above the track (e.g. the Kelvin spectrum).
export function minMaxField(
  label: string,
  unit: string,
  lo: number,
  hi: number,
  min: number,
  max: number,
  step: number,
  onChange: (lo: number, hi: number) => void,
  gradient?: string
): TemplateResult {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  return html`<div class="field">
    <span class="field-head">
      <span>${label}</span>
      <b>${lo}–${hi}${unit}</b>
    </span>
    ${gradient
      ? html`<div class="temp-gradient" style="background:${gradient}"></div>`
      : nothing}
    <div class="minmax">
      <div class="minmax-track">
        <div
          class="minmax-fill"
          style="left:${pct(lo)}%;width:${Math.max(0, pct(hi) - pct(lo))}%"
        ></div>
      </div>
      <input
        type="range"
        min=${min}
        max=${max}
        step=${step}
        .value=${String(lo)}
        @input=${(e: Event) => {
          const el = e.target as HTMLInputElement;
          const v = Math.min(Number(el.value), hi);
          el.value = String(v);
          onChange(v, hi);
        }}
      />
      <input
        type="range"
        min=${min}
        max=${max}
        step=${step}
        .value=${String(hi)}
        @input=${(e: Event) => {
          const el = e.target as HTMLInputElement;
          const v = Math.max(Number(el.value), lo);
          el.value = String(v);
          onChange(lo, v);
        }}
      />
    </div>
  </div>`;
}

// A duration slider (stored in seconds, 1-minute steps) with the parsed
// value — "45 min" / "1 h 23 min" — previewed underneath. ``zeroText``
// replaces the preview at exactly 0 (e.g. "Never").
export function durationField(
  label: string,
  seconds: number,
  min: number,
  max: number,
  onChange: (value: number) => void,
  zeroText?: string
): TemplateResult {
  const preview =
    seconds === 0 && zeroText ? zeroText : formatDuration(seconds);
  return html`<label class="field">
    ${label}
    ${slider(seconds, min, max, 60, onChange)}
    <span class="duration-preview">${preview}</span>
  </label>`;
}

export function numberField(
  label: string,
  value: number,
  onChange: (value: number) => void
): TemplateResult {
  return html`<label class="field"
    >${label}
    <input
      type="number"
      .value=${String(value)}
      @change=${(e: Event) =>
        onChange(Number((e.target as HTMLInputElement).value))}
    />
  </label>`;
}

// An optional numeric field: blank maps to null (e.g. "use the default").
// The placeholder shows the value the blank field falls back to.
// Fires on change (blur/enter), so decimals and minus signs can be typed.
export function coordField(
  label: string,
  value: number | null,
  placeholder: string,
  onChange: (value: number | null) => void
): TemplateResult {
  return html`<label class="field"
    >${label}
    <input
      type="number"
      step="any"
      placeholder=${placeholder}
      .value=${value != null ? String(value) : ""}
      @change=${(e: Event) => {
        const raw = (e.target as HTMLInputElement).value.trim();
        const n = Number(raw);
        onChange(raw === "" || !Number.isFinite(n) ? null : n);
      }}
    />
  </label>`;
}

export function rangeField(
  label: string,
  value: number,
  min: number,
  max: number,
  step: number,
  unit: string,
  onChange: (value: number) => void,
  gradient?: string
): TemplateResult {
  return html`<label class="field">
    <span class="field-head">
      <span>${label}</span>
      <b>${value}${unit}</b>
    </span>
    ${gradient
      ? html`<div class="temp-gradient" style="background:${gradient}"></div>`
      : nothing}
    ${slider(value, min, max, step, onChange)}
  </label>`;
}

export function timeField(
  label: string,
  value: string | null,
  onChange: (value: string | null) => void
): TemplateResult {
  return html`<label class="field"
    >${label}
    <input
      type="time"
      step="1"
      .value=${value ?? ""}
      @change=${(e: Event) =>
        onChange((e.target as HTMLInputElement).value || null)}
    />
  </label>`;
}

export function checkboxField(
  label: string,
  value: boolean,
  onChange: (value: boolean) => void
): TemplateResult {
  return html`<label class="toggle">
    <input
      type="checkbox"
      .checked=${value}
      @change=${(e: Event) => onChange((e.target as HTMLInputElement).checked)}
    />
    ${label}
  </label>`;
}

// iOS-style row: label on the left, the select on the right.
export function selectField(
  label: string,
  value: string,
  options: Array<{ value: string; label: string }>,
  onChange: (value: string) => void
): TemplateResult {
  return html`<label class="field inline"
    >${label}
    <select
      @change=${(e: Event) => onChange((e.target as HTMLSelectElement).value)}
    >
      ${options.map(
        (option) =>
          html`<option value=${option.value} ?selected=${option.value === value}>
            ${option.label}
          </option>`
      )}
    </select>
  </label>`;
}

// Sliders and swatch for one value; null is unset. With `onOverride` the swatch is a button.
export function brushFields(
  brush: Brush | null,
  supports: { color: boolean; rgb: boolean },
  onPatch: (patch: Partial<Brush>) => void,
  onOverride?: () => void
): TemplateResult {
  const { brightness, color_temp, rgb_color } = brush ?? BASE_BRUSH;
  const hex = rgb_color ? rgbToHex(rgb_color) : null;
  const unused = brush ? "" : "unused";
  const fill = supports.color ? (hex ?? kelvinToCss(color_temp)) : "var(--accent-light)";
  const head = (label: string, value: string) => html`<span class="field-head">
    <span>${label}</span><b>${brush ? value : "–"}</b>
  </span>`;
  const cell = brush
    ? html`<div class="swatch-cell">
        <i style="height:${brightness}%;background:${fill}"></i>
      </div>`
    : html`<div class="swatch-cell unset"></div>`;
  return html`
    <label class="field ${unused}">
      ${head("Brightness", `${brightness}%`)}
      ${slider(brightness, 0, 100, 1, (v) => onPatch({ brightness: v }))}
    </label>
    ${supports.color
      ? html`<label class="field ${hex ? "unused" : unused}">
          ${head(hex ? "RGB" : "Color temp", hex ?? `${color_temp} K`)}
          ${slider(
            color_temp,
            KELVIN_MIN,
            KELVIN_MAX,
            50,
            (v) => onPatch({ color_temp: v, rgb_color: null }),
            kelvinGradientCss(KELVIN_MIN, KELVIN_MAX)
          )}
        </label>`
      : nothing}
    ${onOverride
      ? html`<button class="swatch override" title="Override this hour" @click=${onOverride}>
          ${cell}${pencilIcon}
        </button>`
      : supports.rgb
      ? html`<label class="swatch picker" title="Pick an RGB colour">
          ${cell}
          <input
            type="color"
            aria-label="RGB colour"
            .value=${hex ?? rgbToHex(DEFAULT_RGB)}
            @click=${() => {
              if (!hex) onPatch({ rgb_color: DEFAULT_RGB });
            }}
            @input=${(e: Event) =>
              onPatch({ rgb_color: hexToRgb((e.target as HTMLInputElement).value) })}
          />
        </label>`
      : html`<div class="swatch">${cell}</div>`}
  `;
}
