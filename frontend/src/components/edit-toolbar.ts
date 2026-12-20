import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";

import { brushFields } from "../form-fields";
import { cursorIcon, eraserIcon, eyedropperIcon, pencilIcon } from "../icons";
import { baseStyles, brushStyles, liveStyles, mobile } from "../theme";
import type { Brush, Tool } from "../types";

const TOOLS: { id: Tool; label: string; title: string; icon: TemplateResult }[] = [
  { id: "select", label: "Select", title: "Select an hour to edit it", icon: cursorIcon },
  { id: "pick", label: "Pick", title: "Copy a value from the timeline", icon: eyedropperIcon },
  { id: "draw", label: "Draw", title: "Draw your value on the timeline", icon: pencilIcon },
  { id: "erase", label: "Erase", title: "Put hours back on the sun", icon: eraserIcon },
];

// Below this the tools and the value editor each get their own row.
const SINGLE_ROW_WIDTH = 480;

// The timeline's footer: the tools, then the legend or the pencil's value.
@customElement("sundial-edit-toolbar")
export class EditToolbar extends LitElement {
  static override styles = [
    baseStyles,
    brushStyles,
    liveStyles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-md) var(--space-2xl);
        padding: var(--space-md) var(--inset);
        container-type: inline-size;
        border-top: var(--line);
        background: var(--surface);
      }
      .tools {
        display: flex;
        gap: var(--space-sm);
      }
      .brush {
        flex: 1;
        display: flex;
        align-items: center;
        gap: var(--space-lg);
        max-width: var(--brush-width);
        margin-left: auto;
      }
      .brush .field {
        flex: 1;
        gap: 0;
        min-width: 0;
        font-size: var(--font-xs);
        line-height: 1;
      }
      .legend {
        display: flex;
        gap: var(--space-xl);
        margin-left: auto;
        font-size: var(--font-xs);
        color: var(--text-soft);
      }
      .legend span {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
      }
      .legend i {
        width: var(--space-lg);
        height: var(--space-lg);
        border-radius: var(--radius-xs);
      }
      .legend .overridden {
        background: var(--border);
      }
      .legend .selected {
        border: var(--stroke) solid var(--accent-strong);
      }
      @container (max-width: ${SINGLE_ROW_WIDTH}px) {
        .brush {
          order: -1;
          flex: 1 0 100%;
          max-width: none;
        }
      }
      @container ${mobile} {
        :host {
          padding-bottom: calc(var(--space-md) + var(--safe-bottom));
        }
      }
    `,
  ];

  @property({ attribute: false }) tool: Tool = "select";
  @property({ attribute: false }) brush: Brush | null = null;
  /** Whether any controlled light takes a colour temperature / RGB colour. */
  @property({ type: Boolean }) color = true;
  @property({ type: Boolean }) rgb = true;
  /** Whether the timeline shows a live light sensor value. */
  @property({ type: Boolean }) live = false;

  override render(): TemplateResult {
    return html`
      <div class="tools">${TOOLS.map((tool) => this._toolButton(tool))}</div>
      ${this.tool === "draw" ? this._renderBrush() : this._renderLegend()}
    `;
  }

  private _renderLegend(): TemplateResult {
    return html`<div class="legend">
      ${this.live
        ? html`<span><i class="live"></i>Light sensor bias</span>`
        : nothing}
      <span><i class="overridden"></i>Overridden</span>
      <span><i class="selected"></i>Selected</span>
    </div>`;
  }

  private _renderBrush(): TemplateResult {
    return html`<div class="brush">
      ${brushFields(this.brush, { color: this.color, rgb: this.rgb }, (patch) =>
        this._emit("brush-change", patch)
      )}
    </div>`;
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
