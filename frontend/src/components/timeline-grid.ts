import { LitElement, html, css, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";

import { cogFilledIcon } from "../icons";
import { slider } from "../form-fields";
import { baseStyles, cellStyles, liveStyles, mobile } from "../theme";
import type {
  Brush,
  LightInfo,
  LightSensorStatus,
  StatusPayload,
  TimelineCell,
  TimelineData,
  Tool,
} from "../types";
import {
  HOURS,
  SCRUB_MAX,
  SCRUB_STEP,
  canPaint,
  cellColor,
  currentHour,
  formatLux,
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

// Any tighter and the hour numbers run into each other.
const MIN_HOUR_WIDTH = 17;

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
    liveStyles,
    css`
      :host {
        display: block;
        height: 100%;
        min-height: 0;
      }
      .card {
        display: flex;
        flex-direction: column;
        max-height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
      }
      .scroll {
        min-height: 0;
        overflow: hidden auto;
        overscroll-behavior: contain;
        padding-bottom: var(--space-xl);
      }
      .scroll.locked {
        overflow: hidden;
        touch-action: none;
      }
      slot[name="footer"]::slotted(*) {
        flex: none;
      }
      .rows {
        display: flex;
        flex-direction: column;
        gap: var(--hairline);
        padding: 0 var(--inset);
        isolation: isolate;
      }
      .gridrow {
        display: grid;
        grid-template-columns: var(--label-width) minmax(0, 1fr);
        gap: var(--hairline);
        align-items: center;
      }
      .lightrow + .lightrow {
        margin-top: var(--space-sm);
      }
      .filled {
        position: relative;
      }
      .filled::before {
        content: "";
        position: absolute;
        z-index: -1;
        inset: calc(-1 * var(--space-2xs)) calc(-1 * var(--space-md));
        border-radius: var(--radius-md);
        background: var(--surface-alt);
      }
      .section-row {
        margin: var(--space-3xl) 0 var(--space-md);
        padding-bottom: var(--space-sm);
        border-bottom: var(--line);
      }
      .timehead {
        position: sticky;
        /* Hides rows peeking through at fractional scroll positions. */
        top: calc(-1 * var(--hairline));
        z-index: 1;
        padding: var(--space-lg) 0 var(--space-xs);
        background: var(--surface);
      }
      .hours {
        container: hours / inline-size;
        font-size: var(--font-xs);
      }
      .hourhead {
        overflow: hidden;
        text-align: center;
        color: var(--text-soft);
        transition: opacity var(--duration) ease;
      }
      @container hours (max-width: ${HOURS.length * MIN_HOUR_WIDTH}px) {
        .hourhead {
          opacity: 0;
        }
      }
      .hourhead.now {
        color: var(--accent-strong);
        font-weight: bold;
      }
      .label {
        display: flex;
        align-items: center;
        gap: var(--space-xs);
        min-width: 0;
        padding-right: var(--space-xs);
        font-size: var(--font-sm);
        font-weight: var(--weight-medium);
        white-space: nowrap;
      }
      .label.clickable {
        cursor: pointer;
      }
      .label svg {
        flex: none;
        width: var(--icon-xs);
        height: var(--icon-xs);
        opacity: var(--faded);
      }
      .label.clickable:hover svg {
        opacity: 1;
      }
      .pill.lux {
        text-transform: none;
        font-variant-numeric: tabular-nums;
      }
      .sunrow .label,
      .rowselected .label {
        color: var(--accent-strong);
      }
      .lname {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .clock {
        font-variant-numeric: tabular-nums;
        font-weight: bold;
        color: var(--accent-strong);
      }
      .now-btn {
        background: none;
        border: none;
        padding: 0;
        margin-left: auto;
        font-size: var(--font-xs);
        color: var(--text-soft);
        cursor: pointer;
      }
      .now-btn:hover {
        color: var(--accent-strong);
      }
      .playhead {
        position: absolute;
        inset-block: 0;
        width: var(--hairline);
        background: var(--accent);
        opacity: var(--faded);
        pointer-events: none;
      }
      .cell {
        height: var(--chart-height);
        cursor: pointer;
      }
      .cell.readonly {
        cursor: default;
      }
      .cell.live .fill {
        border-top: var(--stroke) solid var(--accent-strong);
      }
      .cell.selected {
        position: relative;
      }
      .cell.selected::after {
        content: "";
        position: absolute;
        inset: 0;
        border: var(--stroke) solid var(--accent-strong);
        border-radius: inherit;
      }
      .tooling .cell {
        cursor: crosshair;
        -webkit-user-select: none;
        user-select: none;
      }
      .painting .cells {
        touch-action: pan-y;
      }
      .painting .sunrow .cells,
      .blocked .cells {
        opacity: var(--faded);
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
      .scrub-bar {
        display: none;
      }
      @container ${mobile} {
        .card {
          height: 100%;
        }
        .scroll {
          flex: 1;
        }
        .scrub-bar {
          display: block;
          flex: none;
          padding: var(--space-md) var(--inset) var(--space-xs);
        }
        .scrubrow,
        .headrow .label {
          display: none;
        }
        .timehead {
          padding: var(--hairline) 0 var(--space-xs);
          background: var(--bg);
        }
        .hours {
          container: none;
          font-size: var(--font-2xs);
        }
        .gridrow {
          grid-template-columns: minmax(0, 1fr);
        }
        .lightrow + .lightrow {
          margin-top: var(--space-md);
        }
        .section-row {
          margin-bottom: var(--space-xs);
        }
        .label {
          padding: var(--space-xs) 0;
        }
      }
    `,
  ];

  @property({ attribute: false }) lights: LightInfo[] = [];
  @property({ attribute: false }) timeline?: TimelineData;
  @property({ attribute: false }) status: StatusPayload | null = null;
  // Set only while the light sensor affects the schema shown.
  @property({ attribute: false }) sensor: LightSensorStatus | null = null;
  // This hour's real brightness for "sun" and each light the sensor affects.
  @property({ attribute: false }) liveLevels: Record<string, number> = {};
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
              <div class="heading section-row">${group.area}</div>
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
    return Math.round((this.previewHour * 60) / SCRUB_STEP) * SCRUB_STEP;
  }

  private _scrubber(): TemplateResult {
    return slider(this._minutes, 0, SCRUB_MAX, SCRUB_STEP, (v) =>
      this._emit("scrub", v / 60)
    );
  }

  // Desktop, while previewing: part of the grid, so the track lines up with
  // the hour columns.
  private _scrubRow(): TemplateResult {
    return html`<div class="gridrow scrubrow">
      <div class="label">
        <span class="clock">${this._clockLabel}</span>
        <button class="now-btn" @click=${this._jumpToNow} title="Jump to now">now</button>
      </div>
      ${this._scrubber()}
    </div>`;
  }

  private _scrubBar(): TemplateResult {
    return html`<div class="scrub-bar">${this._scrubber()}</div>`;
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

  // A selected hour marks its own cell, so only a whole-row selection fills the row.
  private _rowClass(id: string): string {
    if (this.selectedRow !== id) return "";
    return this.selected ? "rowselected" : "rowselected filled";
  }

  private _sunRow(): TemplateResult {
    const row = this.timeline!.sun;
    const selected = this._rowClass("sun");
    return html`<div class="gridrow sunrow ${selected}">
      <div
        class="label clickable"
        title="Edit the sun"
        @click=${() => this._emit("select-sun", null)}
      >
        <span class="lname">☀️ Sun</span>
        ${this.sensor
          ? html`<span class="pill lux" title="Light sensor"
              >${formatLux(this.sensor.lux)}</span
            >`
          : nothing}
        ${cogFilledIcon}
      </div>
      <div class="cells">
        ${HOURS.map((h) =>
          this._cell(
            row[h],
            "readonly",
            false,
            false,
            () => this._onCellClick({ entityId: "sun", hour: h }),
            undefined,
            undefined,
            false,
            this._liveLevel("sun", h)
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
    const selected = this._rowClass(light.entity_id);
    const blocked = this.tool === "draw" && !canPaint(light, this.brush);
    const blockedReason = !blocked
      ? null
      : this.brush
        ? "This light can't do RGB colours"
        : "Pick or set a value first";
    return html`<div
      class="gridrow lightrow ${selected} ${blocked ? "blocked" : ""}"
    >
      <div
        class="label clickable"
        title="Edit ${light.name}"
        @click=${() => this._emit("select-light", light.entity_id)}
      >
        <span class="lname">${light.name}</span>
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
            blocked,
            cell?.explicit ? undefined : this._liveLevel(light.entity_id, h)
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
      return html`<span class="pill idle">${off ? "Off" : "Unavailable"}</span>`;
    }
    return light.manual_control
      ? html`<span class="pill manual">Manual</span>`
      : html`<span class="pill">Auto</span>`;
  }

  private _liveLevel(id: string, hour: number): number | undefined {
    return hour === Math.floor(currentHour()) ? this.liveLevels[id] : undefined;
  }

  private _cell(
    cell: GridCell | undefined,
    extra: string,
    explicit: boolean,
    selected: boolean,
    onClick: () => void,
    light?: LightInfo,
    hour?: number,
    blocked = false,
    live?: number
  ): TemplateResult {
    const brightness = live ?? cell?.brightness ?? 0;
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
      live !== undefined ? "live" : "",
    ].join(" ");
    const level =
      live !== undefined ? `${live}% now, dimmed by the light sensor` : `${brightness}%`;
    return html`<div
      class=${classes}
      data-entity=${light?.entity_id ?? nothing}
      data-hour=${hour ?? nothing}
      @click=${onClick}
      title=${cell && !blocked ? `${level} · ${colorLabel}` : nothing}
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
