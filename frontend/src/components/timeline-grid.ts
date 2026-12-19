import { LitElement, html, css, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";

import { cogFilledIcon } from "../icons";
import { baseStyles, cellStyles } from "../theme";
import type {
  Brush,
  LightInfo,
  StatusPayload,
  TimelineCell,
  TimelineData,
  Tool,
} from "../types";
import {
  HOURS,
  canPaint,
  cellColor,
  currentHour,
  hasColor,
  hourLabel,
  rgbToHex,
} from "../utils";

export interface CellRef {
  entityId: string;
  hour: number;
}

// Horizontal travel before a touch counts as drawing instead of scrolling.
const TOUCH_SLOP = 8;

interface Stroke {
  x: number;
  start: CellRef;
  // null until the stroke has painted something.
  last: CellRef | null;
}

type GridCell = TimelineCell | { brightness: number; color_temp: number };

// The 24-hour grid: an hour header, a distinct sun row, and one clickable
// row per light, grouped by area. Desktop has a label column; small screens
// stack each name above its full-width cells and scroll internally. Both show
// a scrubber only while previewing. Emits
// `select-cell`, `select-light`, `select-sun`, `pick-cell`, `paint-cells`, and
// `scrub`.
@customElement("sundial-timeline-grid")
export class TimelineGrid extends LitElement {
  static override styles = [
    baseStyles,
    cellStyles,
    css`
      :host {
        display: block;
        height: 100%;
      }
      /* As tall as its rows, until the window runs out: then they scroll. */
      .card {
        display: flex;
        flex-direction: column;
        max-height: 100%;
        margin-bottom: 0;
        padding: 0;
        overflow: hidden;
      }
      .scroll {
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior: contain;
        padding-bottom: 16px;
      }
      slot[name="footer"]::slotted(*) {
        flex: none;
      }
      .rows {
        display: flex;
        flex-direction: column;
        gap: 1px;
        padding: 0 18px;
      }
      .gridrow {
        display: grid;
        /* Wide enough that the state tags don't eat into the light name. */
        grid-template-columns: 230px 1fr;
        gap: 1px;
        align-items: center;
      }
      .section-row {
        padding-bottom: 5px;
        border-bottom: 1px solid var(--border);
      }
      /* Rooms sit further apart than the lights within them. */
      @media (min-width: 961px) {
        .lightrow + .lightrow {
          margin-top: 6px;
        }
        .section-row {
          margin: 20px 0 9px;
        }
      }
      /* Thin light playhead at the currently shown time. */
      .cells .playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--accent);
        opacity: 0.55;
        z-index: 4;
        pointer-events: none;
      }
      .hours {
        display: grid;
        grid-template-columns: repeat(24, 1fr);
        gap: 1px;
      }
      /* Above the rows' playheads (z-index 4). */
      .timehead {
        position: sticky;
        /* Overlaps by a pixel so subpixel scrolling can't show rows above it. */
        top: -1px;
        z-index: 6;
        padding: 14px 0 4px;
        background: var(--surface);
      }
      .label {
        z-index: 3;
        align-self: stretch;
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.82rem;
        font-weight: 500;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        padding-right: 4px;
      }
      .label .text-col {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .label .lname {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .label svg {
        width: 12px;
        height: 12px;
        flex: none;
        opacity: 0.4;
      }
      /* Live state beside the name — the same pill the Status sheet uses for
         Automatic/Manual. line-height 1.5 with 1px vertical padding keeps it
         inside the row's existing line box, so it can't change a row's
         height. */
      .tag {
        flex: none;
        /* No vertical padding: the pill has to stay shorter than the name's
           own line box, or it grows the row (it is its own line on mobile). */
        padding: 0 8px;
        border-radius: 999px;
        background: var(--accent-soft);
        color: var(--accent-strong);
        font-size: 0.62rem;
        font-weight: 700;
        line-height: 1.5;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .tag.manual {
        background: var(--danger);
        color: var(--surface);
      }
      /* Off/unavailable: the light isn't being driven, so keep it quiet. */
      .tag.idle {
        background: transparent;
        color: var(--text-soft);
        box-shadow: inset 0 0 0 1px var(--border);
      }
      .label.clickable:hover svg {
        opacity: 0.9;
      }
      .label.clickable {
        cursor: pointer;
      }
      .sunrow .label {
        color: var(--accent-strong);
      }
      .gridrow.rowselected .label {
        color: var(--accent-strong);
      }
      /* Matches the form section headings (.section in baseStyles). */
      .label.section-label {
        text-transform: uppercase;
        letter-spacing: 0.06em;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--text);
        padding-top: 8px;
      }
      .hourhead {
        font-size: 0.7rem;
        text-align: center;
        color: var(--text-soft);
      }
      .hourhead.now {
        color: var(--accent-strong);
        font-weight: 700;
      }
      .scrubrow .track {
        grid-column: 2 / -1;
        display: flex;
        align-items: center;
      }
      .scrubrow input[type="range"] {
        width: 100%;
      }
      .clock {
        font-variant-numeric: tabular-nums;
        font-weight: 700;
        color: var(--accent-strong);
      }
      .now-btn {
        background: none;
        border: none;
        padding: 0;
        margin-left: auto;
        font-size: 0.7rem;
        color: var(--text-soft);
        cursor: pointer;
        text-transform: lowercase;
      }
      .now-btn:hover {
        color: var(--accent-strong);
      }
      .cell {
        height: 30px;
        cursor: pointer;
      }
      @media (max-width: 960px) {
        .cell {
          height: 52px;
        }
      }
      .cell.readonly {
        cursor: default;
      }
      .cell.selected {
        border: 2px var(--accent-strong) solid;
      }
      .tooling .cell {
        cursor: crosshair;
        user-select: none;
        -webkit-user-select: none;
      }
      .painting .cells {
        touch-action: pan-y;
      }
      .painting .sunrow .cells,
      .blocked .cells {
        opacity: 0.35;
      }
      .painting .sunrow .cell,
      .blocked .cell {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        .tooling .gridrow:not(.blocked) .cell[data-entity]:hover,
        .tooling:not(.painting) .cell:hover {
          background: var(--accent-soft);
        }
      }
      /* Preview-only scrub bar above the grid on small screens. */
      .scrub-bar {
        display: none;
      }
      @media (max-width: 960px) {
        :host {
          min-height: 0;
        }
        /* Edge to edge: the grid fits the width (no horizontal scrolling). */
        .card {
          height: 100%;
        }
        .scrub-bar {
          display: block;
          padding: 10px 14px 6px;
          flex: none;
        }
        .scrubrow {
          display: none;
        }
        .scroll {
          flex: 1;
          -webkit-overflow-scrolling: touch;
        }
        /* The scrollview is edge to edge (indicator at the screen edge);
           the content re-applies the gutter. */
        .rows {
          padding: 0 12px;
        }
        .scroll.locked {
          overflow: hidden;
          touch-action: none;
        }
        /* Stacked rows: the name spans the full width and the 24 cells sit
           underneath, edge to edge. minmax(0, 1fr) so the cells can shrink
           below the hour digits' width. */
        .gridrow {
          grid-template-columns: minmax(0, 1fr);
          margin-bottom: 6px;
        }
        .cells,
        .hours {
          grid-template-columns: repeat(24, minmax(0, 1fr));
        }
        .gridrow .label {
          font-size: 0.8rem;
          padding: 4px 0 2px;
          margin-bottom: 3px;
        }
        .gridrow .label.section-label {
          padding-top: 22px;
        }
        /* Keep the room heading tight to the first light under it. */
        .section-row {
          margin-bottom: 4px;
        }
        .section-row .label {
          margin-bottom: 0;
          padding-bottom: 0;
        }
        .headrow .label {
          display: none;
        }
        .headrow {
          margin-bottom: 0;
          padding-bottom: 4px;
        }
        .hourhead {
          font-size: 0.55rem;
          overflow: hidden;
        }
        .timehead {
          padding: 1px 0 0;
          background: var(--bg);
        }
      }
    `,
  ];

  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) timeline?: TimelineData;
  @property({ attribute: false }) status: StatusPayload | null = null;
  @property({ attribute: false }) selected: CellRef | null = null;
  // "sun" or an entity_id — the row to highlight as selected.
  @property({ attribute: false }) selectedRow: string | null = null;
  @property({ type: Number }) previewHour = 12;
  // True while a modal drawer is open: freezes the internal scroll so touch
  // scrolling can't chain through to the timeline behind the sheet.
  @property({ type: Boolean }) scrollLocked = false;
  // True while preview mode is on: shows the scrubber.
  @property({ type: Boolean }) previewActive = false;
  @property({ attribute: false }) tool: Tool = "select";
  @property({ attribute: false }) brush: Brush | null = null;

  private _stroke: Stroke | null = null;

  override render(): TemplateResult {
    if (!this.timeline) {
      return html`<div class="card"><div class="empty">Loading timeline…</div></div>`;
    }
    const nowHour = Math.floor(this.previewHour) % 24;
    const rowsClass = [
      "rows",
      this.tool === "select" ? "" : "tooling",
      this._painting ? "painting" : "",
    ].join(" ");
    return html`<div class="card">
      ${this.previewActive ? this._scrubBar() : nothing}
      <div class="scroll ${this.scrollLocked ? "locked" : ""}">
        <div
          class=${rowsClass}
          @pointerdown=${this._onStrokeStart}
          @pointermove=${this._onStrokeMove}
          @pointerup=${this._onStrokeEnd}
          @pointercancel=${() => (this._stroke = null)}
        >
          <div class="timehead">
            ${this.previewActive ? this._scrubRow() : nothing}
            ${this._headerRow(nowHour)}
          </div>
          ${this._sunRow()}
          ${this._lightGroups().map(
            (group) => html`
              <div class="gridrow section-row">
                <div class="label section-label">${group.area}</div>
              </div>
              ${group.lights.map((light) => this._lightRow(light))}
            `
          )}
        </div>
      </div>
      <slot name="footer"></slot>
    </div>`;
  }

  private get _painting(): boolean {
    return this.tool === "draw" || this.tool === "erase";
  }

  private _cellAt(e: PointerEvent): CellRef | null {
    const root = this.renderRoot as ShadowRoot;
    const cell = root
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>(".cell[data-entity]");
    if (!cell) return null;
    return { entityId: cell.dataset.entity!, hour: Number(cell.dataset.hour) };
  }

  private _onStrokeStart = (e: PointerEvent): void => {
    if (!this._painting || !e.isPrimary || e.button !== 0) return;
    const start = this._cellAt(e);
    if (!start) return;
    this._stroke = { x: e.clientX, start, last: null };
    if (e.pointerType === "mouse") this._paintTo(start);
  };

  private _onStrokeMove = (e: PointerEvent): void => {
    const stroke = this._stroke;
    if (!stroke || !e.isPrimary) return;
    if (e.buttons === 0) {
      this._stroke = null;
      return;
    }
    if (!stroke.last) {
      if (Math.abs(e.clientX - stroke.x) < TOUCH_SLOP) return;
      this._paintTo(stroke.start);
    }
    const ref = this._cellAt(e);
    if (ref) this._paintTo(ref);
  };

  private _onStrokeEnd = (e: PointerEvent): void => {
    if (!this._stroke || !e.isPrimary) return;
    if (!this._stroke.last) this._paintTo(this._stroke.start);
    this._stroke = null;
  };

  // Fast drags skip cells, so fill the gap since the last one in the same row.
  private _paintTo(ref: CellRef): void {
    const stroke = this._stroke!;
    const { last } = stroke;
    if (last?.entityId === ref.entityId && last.hour === ref.hour) return;
    const from = last?.entityId === ref.entityId ? last.hour : ref.hour;
    stroke.last = ref;
    const lo = Math.min(from, ref.hour);
    const hi = Math.max(from, ref.hour);
    this._emit("paint-cells", {
      entityId: ref.entityId,
      hours: HOURS.slice(lo, hi + 1),
    });
  }

  private _onCellClick(ref: CellRef): void {
    if (this.tool === "pick") this._emit("pick-cell", ref);
    else if (this.tool === "select" && ref.entityId !== "sun") {
      this._emit("select-cell", ref);
    }
  }

  private get _clockLabel(): string {
    const h = Math.floor(this.previewHour);
    const m = Math.round((this.previewHour - h) * 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  // Both scrubbers work in minutes with 5-minute steps.
  private get _minutes(): number {
    return Math.round((this.previewHour * 60) / 5) * 5;
  }

  private _slider(): TemplateResult {
    return html`<input
      type="range"
      min="0"
      max="1435"
      step="5"
      .value=${String(this._minutes)}
      @input=${(e: Event) =>
        this._emit("scrub", Number((e.target as HTMLInputElement).value) / 60)}
    />`;
  }

  // Desktop, while previewing: part of the grid, so the track lines up with
  // the hour columns.
  private _scrubRow(): TemplateResult {
    return html`<div class="gridrow scrubrow">
      <div class="label">
        <span class="clock">${this._clockLabel}</span>
        <button class="now-btn" @click=${this._jumpToNow} title="Jump to now">now</button>
      </div>
      <div class="track">${this._slider()}</div>
    </div>`;
  }

  // Mobile-only, shown while previewing: a full-width custom slider in the
  // min–max component's styling — whole hours, no readout (the playhead in
  // the charts shows the position).
  private _scrubBar(): TemplateResult {
    const minutes = this._minutes;
    return html`<div class="scrub-bar">
      <div class="minmax">
        <div class="minmax-track">
          <div
            class="minmax-fill"
            style="left:0;width:${(minutes / 1435) * 100}%"
          ></div>
        </div>
        <input
          type="range"
          min="0"
          max="1435"
          step="5"
          .value=${String(minutes)}
          @input=${(e: Event) =>
            this._emit("scrub", Number((e.target as HTMLInputElement).value) / 60)}
        />
      </div>
    </div>`;
  }

  private _jumpToNow(): void {
    this._emit("scrub", currentHour());
  }

  private _headerRow(nowHour: number): TemplateResult {
    return html`<div class="gridrow headrow">
      <div class="label"></div>
      <div class="hours">
        ${HOURS.map(
          (h) => html`<div class="hourhead ${h === nowHour ? "now" : ""}">
            ${hourLabel(h)}
          </div>`
        )}
      </div>
    </div>`;
  }

  /** Row-level playhead line at the currently shown time. */
  private _playhead(): TemplateResult {
    const pos = ((this.previewHour % 24) / 24) * 100;
    return html`<div class="playhead" style="left:${pos}%"></div>`;
  }

  private _sunRow(): TemplateResult {
    const row = this.timeline!.sun;
    const selected = this.selectedRow === "sun" ? "rowselected" : "";
    return html`<div class="gridrow sunrow ${selected}">
      <div
        class="label clickable"
        title="Edit the sun"
        @click=${() => this._emit("select-sun", null)}
      >
        <span class="text-col">
          <span class="lname">☀️ Sun</span>
        </span>
        ${cogFilledIcon}
      </div>
      <div class="cells">
        ${HOURS.map((h) =>
          this._cell(row[h], "readonly", false, false, () =>
            this._onCellClick({ entityId: "sun", hour: h })
          )
        )}
        ${this._playhead()}
      </div>
    </div>`;
  }

  // Consecutive lights that share an area render under one area heading (the
  // backend sorts by area already); unassigned lights group under "Other".
  private _lightGroups(): { area: string; lights: LightInfo[] }[] {
    const groups: { area: string; lights: LightInfo[] }[] = [];
    for (const light of this.lights) {
      const area = light.area_name ?? "Other";
      const last = groups[groups.length - 1];
      if (last && last.area === area) last.lights.push(light);
      else groups.push({ area, lights: [light] });
    }
    if (groups.length === 1 && groups[0].area === "Other") {
      groups[0].area = "Lights";
    }
    return groups;
  }

  private _lightRow(light: LightInfo): TemplateResult {
    const row = this.timeline!.lights[light.entity_id] ?? [];
    const selected = this.selectedRow === light.entity_id ? "rowselected" : "";
    const blocked = this.tool === "draw" && !canPaint(light, this.brush);
    const blockedReason = !blocked
      ? null
      : this.brush
        ? "This light doesn't support RGB colours"
        : "Pick or set a value first";
    return html`<div
      class="gridrow lightrow ${selected} ${blocked ? "blocked" : ""}"
    >
      <div
        class="label clickable"
        title="Edit ${light.name}"
        @click=${() => this._emit("select-light", light.entity_id)}
      >
        <span class="text-col">
          <span class="lname">${light.name}</span>
        </span>
        ${this._statusTag(light.entity_id)} ${cogFilledIcon}
      </div>
      <div
        class="cells"
        title=${blockedReason ?? nothing}
      >
        ${HOURS.map((h) => {
          const cell = row[h];
          const selected =
            this.selected?.entityId === light.entity_id &&
            this.selected?.hour === h;
          return this._cell(
            cell,
            "",
            Boolean(cell?.explicit),
            selected,
            () => this._onCellClick({ entityId: light.entity_id, hour: h }),
            light,
            h,
            blocked
          );
        })}
        ${this._playhead()}
      </div>
    </div>`;
  }

  // One pill beside the name. A light that's off or unavailable isn't being
  // driven, so its control mode says nothing useful — show the power state
  // instead. An on light is the reverse: "on" is evident from the row, the
  // mode isn't. Absent while the first status poll is in flight.
  private _statusTag(entityId: string): TemplateResult | typeof nothing {
    const light = this.status?.lights[entityId];
    if (!light) return nothing;
    if (light.state !== "on") {
      const off = light.state === "off";
      return html`<span class="tag idle">${off ? "Off" : "Unavailable"}</span>`;
    }
    return light.manual_control
      ? html`<span class="tag manual">Manual</span>`
      : html`<span class="tag">Auto</span>`;
  }

  private _cell(
    cell: GridCell | undefined,
    extra: string,
    explicit: boolean,
    selected: boolean,
    onClick: () => void,
    light?: LightInfo,
    hour?: number,
    blocked = false
  ): TemplateResult {
    const brightness = cell ? cell.brightness : 0;
    const rgb =
      light?.supports_rgb && cell && "rgb_color" in cell ? cell.rgb_color : null;
    const color = cell
      ? cellColor({ color_temp: cell.color_temp, rgb_color: rgb }, !hasColor(light))
      : "transparent";
    const colorLabel = rgb ? rgbToHex(rgb) : `${cell?.color_temp} K`;
    const classes = [
      "cell",
      extra,
      explicit ? "explicit" : "",
      selected ? "selected" : "",
    ].join(" ");
    return html`<div
      class=${classes}
      data-entity=${light?.entity_id ?? nothing}
      data-hour=${hour ?? nothing}
      @click=${onClick}
      title=${cell && !blocked ? `${cell.brightness}% · ${colorLabel}` : nothing}
    >
      <div class="fill" style="height:${brightness}%;background:${color}"></div>
    </div>`;
  }

  private _emit(type: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sundial-timeline-grid": TimelineGrid;
  }
}
