import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";

import { slider } from "../form-fields";
import { cursorIcon, eraserIcon, eyedropperIcon, pencilIcon } from "../icons";
import { baseStyles } from "../theme";
import type { Brush, Tool } from "../types";
import {
  BASE_BRUSH,
  DEFAULT_RGB,
  KELVIN_MAX,
  KELVIN_MIN,
  hexToRgb,
  kelvinGradientCss,
  kelvinToCss,
  rgbToHex,
} from "../utils";

const TOOLS: { id: Tool; label: string; title: string; icon: TemplateResult }[] = [
  { id: "select", label: "Select", title: "Select an hour to edit it", icon: cursorIcon },
  { id: "pick", label: "Pick", title: "Pick a value from the timeline", icon: eyedropperIcon },
  { id: "draw", label: "Draw", title: "Draw the value on the timeline", icon: pencilIcon },
  { id: "erase", label: "Erase", title: "Return hours to automatic", icon: eraserIcon },
];

// The timeline's footer: the tools, then the legend or the pencil's value.
@customElement("sundial-edit-toolbar")
export class EditToolbar extends LitElement {
  static override styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 24px;
        padding: 10px 18px;
        container-type: inline-size;
        border-top: 1px solid var(--border);
        border-radius: 0 0 var(--radius) var(--radius);
        background: var(--surface);
      }
      .tools {
        display: flex;
        gap: 6px;
      }
      .brush {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 14px;
        max-width: 420px;
        margin-left: auto;
      }
      .brush > .slide {
        flex: 1;
        min-width: 0;
        font-size: 0.68rem;
        line-height: 1;
        color: var(--text-soft);
      }
      .brush .minmax {
        margin-bottom: -4px;
      }
      .brush .minmax input[type="range"] {
        pointer-events: auto;
        cursor: pointer;
      }
      .brush .unused .minmax {
        opacity: 0.45;
      }
      .swatch {
        position: relative;
        flex: none;
        width: 36px;
        height: 36px;
        border-radius: 10px;
      }
      /* The rainbow ring marks the swatch as an RGB picker. */
      .swatch.picker {
        padding: 2px;
        background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);
      }
      .swatch.picker:focus-within {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      .swatch input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        cursor: pointer;
      }
      /* A miniature timeline cell: colour as the fill, brightness its height. */
      .chip {
        display: flex;
        align-items: flex-end;
        height: 100%;
        border: 2px solid var(--surface);
        border-radius: 8px;
        overflow: hidden;
        background: var(--border);
      }
      .chip.unset {
        background: var(--surface);
      }
      .chip i {
        width: 100%;
      }
      .legend {
        display: flex;
        gap: 16px;
        margin-left: auto;
        font-size: 0.75rem;
        color: var(--text-soft);
      }
      .legend span {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .legend i {
        width: 12px;
        height: 12px;
        border-radius: 2px;
      }
      .legend .overridden {
        background: var(--border);
      }
      .legend .selected {
        border: 2px solid var(--accent-strong);
      }
      /* Too narrow for one row: the brush gets its own. */
      @container (max-width: 480px) {
        .brush {
          order: -1;
          flex: 1 0 100%;
          max-width: none;
        }
      }
      @media (max-width: 960px) {
        :host {
          gap: 6px;
          border-radius: 0;
          padding: 8px 12px calc(8px + var(--safe-bottom));
        }
      }
    `,
  ];

  @property({ attribute: false }) tool: Tool = "select";
  @property({ attribute: false }) brush: Brush | null = null;
  /** Whether any controlled light takes a colour temperature / RGB colour. */
  @property({ type: Boolean }) color = true;
  @property({ type: Boolean }) rgb = true;

  override render(): TemplateResult {
    return html`
      <div class="tools">${TOOLS.map((tool) => this._toolButton(tool))}</div>
      ${this.tool === "draw" ? this._renderBrush() : this._renderLegend()}
    `;
  }

  private _renderLegend(): TemplateResult {
    return html`<div class="legend">
      <span><i class="overridden"></i>Overridden</span>
      <span><i class="selected"></i>Selected</span>
    </div>`;
  }

  // One control for the value to draw: swatch (and RGB picker) plus sliders.
  private _renderBrush(): TemplateResult {
    const { brightness, color_temp, rgb_color } = this.brush ?? BASE_BRUSH;
    const hex = rgb_color ? rgbToHex(rgb_color) : null;
    const unused = this.brush ? "" : "unused";
    return html`<div class="brush">
      <label class="slide ${unused}">
        ${this._sliderHead("Brightness", `${brightness}%`)}
        ${slider(brightness, 0, 100, 1, (v) => this._patch({ brightness: v }))}
      </label>
      ${this.color
        ? html`<label class="slide ${hex ? "unused" : unused}">
            ${this._sliderHead(hex ? "RGB" : "Color temp", hex ?? `${color_temp} K`)}
            ${slider(
              color_temp,
              KELVIN_MIN,
              KELVIN_MAX,
              50,
              (v) => this._patch({ color_temp: v, rgb_color: null }),
              kelvinGradientCss(KELVIN_MIN, KELVIN_MAX)
            )}
          </label>`
        : nothing}
      ${this._renderSwatch(brightness, hex ?? kelvinToCss(color_temp), hex)}
    </div>`;
  }

  private _sliderHead(label: string, value: string): TemplateResult {
    return html`<span class="field-head">
      <span>${label}</span><b>${this.brush ? value : "–"}</b>
    </span>`;
  }

  private _renderSwatch(
    brightness: number,
    color: string,
    hex: string | null
  ): TemplateResult {
    const chip = this.brush
      ? html`<div class="chip">
          <i style="height:${brightness}%;background:${color}"></i>
        </div>`
      : html`<div class="chip unset"></div>`;
    if (!this.rgb) return html`<div class="swatch">${chip}</div>`;
    return html`<label class="swatch picker" title="Pick an RGB colour">
      ${chip}
      <input
        type="color"
        aria-label="RGB colour"
        .value=${hex ?? rgbToHex(DEFAULT_RGB)}
        @click=${() => {
          if (!hex) this._patch({ rgb_color: DEFAULT_RGB });
        }}
        @input=${(e: Event) =>
          this._patch({ rgb_color: hexToRgb((e.target as HTMLInputElement).value) })}
      />
    </label>`;
  }

  private _patch(value: Partial<Brush>): void {
    this._emit("brush-change", value);
  }

  private _toolButton({ id, label, title, icon }: (typeof TOOLS)[number]): TemplateResult {
    const active = this.tool === id;
    return html`<button
      class="icon-btn ${active ? "active" : ""}"
      title=${title}
      aria-label=${label}
      aria-pressed=${active}
      @click=${() => this._emit("tool-change", id)}
    >
      ${icon}
    </button>`;
  }

  private _emit(type: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sundial-edit-toolbar": EditToolbar;
  }
}
