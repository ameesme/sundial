import {
  LitElement,
  html,
  css,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { errorMessage, type SundialApi } from "../api";
import {
  brushFields,
  checkboxField,
  minMaxField,
  sectionHeading,
  selectField,
} from "../form-fields";
import {
  checkCircleIcon,
  closeIcon,
  cogIcon,
  eyeIcon,
  pencilIcon,
  plusIcon,
  restoreIcon,
  trashIcon,
} from "../icons";
import { baseStyles, brushStyles, mobile } from "../theme";
import type {
  Brush,
  ConfigPayload,
  HourCell,
  LightConfig,
  LightInfo,
  Schema,
  LightSensorStatus,
  StatusPayload,
  SunConfig,
  TimelineCell,
  TimelineData,
  Tool,
} from "../types";
import {
  BASE_BRUSH,
  KELVIN_MAX,
  KELVIN_MIN,
  canPaint,
  currentHour,
  defaultLightConfig,
  hasColor,
  kelvinGradientCss,
} from "../utils";
import type { CellRef } from "./timeline-grid";
import "./timeline-grid";
import "./edit-toolbar";
import "./row-preview";
import "./sun-config";
import "./settings-tab";
import "./status-section";

type Selection =
  | { kind: "cell"; ref: CellRef }
  | { kind: "light"; entityId: string }
  | { kind: "sun" }
  | { kind: "settings" }
  | null;

// Edits one schema: an inline editable name, the 24-hour timeline on the left,
// and a right-hand side panel that shows the editor for whatever is selected
// (the sun, a light, or an hour cell) plus the global settings. On small
// screens the side panel is replaced by a bottom drawer (a native <dialog>)
// and the header collapses to a single sticky row of icon buttons.
@customElement("sundial-schema-editor")
export class SchemaEditor extends LitElement {
  static override styles = [
    baseStyles,
    brushStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
      }
      .head {
        flex: none;
        display: flex;
        align-items: center;
        gap: var(--space-md);
        margin-bottom: var(--space-lg);
      }
      .name {
        min-width: 0;
        font-size: var(--font-xl);
        font-weight: bold;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rename {
        width: var(--control-sm);
        height: var(--control-sm);
      }
      .rename svg {
        width: var(--icon-sm);
        height: var(--icon-sm);
      }
      .switcher {
        position: relative;
        display: inline-flex;
        color: var(--text-soft);
      }
      .switcher .chev {
        width: var(--icon-md);
        height: var(--icon-md);
      }
      .switcher select {
        position: absolute;
        inset: 0;
        padding: 0;
        opacity: 0;
        cursor: pointer;
      }

      .layout {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .side {
        --motion: var(--duration-slow) var(--ease-sheet);
        display: flex;
        flex-direction: column;
        width: 0;
        opacity: 0;
        transition:
          width var(--motion),
          margin var(--motion),
          opacity var(--motion);
      }
      .side.open {
        width: var(--side-width);
        margin-left: var(--space-xl);
        opacity: 1;
      }
      .side .card {
        display: flex;
        flex-direction: column;
        width: var(--side-width);
        min-height: 0;
        margin: 0;
        padding: 0;
        border-color: var(--accent);
        overflow: hidden;
        animation: fade-in var(--duration-slow) ease-out;
      }
      @keyframes fade-in {
        from {
          opacity: 0;
        }
      }

      .sheet-head {
        flex: none;
        display: flex;
        align-items: center;
        padding: var(--space-md) var(--space-md) var(--space-md) var(--space-xl);
        border-bottom: var(--hairline) solid var(--surface-alt);
      }
      .sheet-titles {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-xs);
      }
      .sheet-titles h2 {
        margin: 0;
        font-size: var(--font-lg);
        font-weight: var(--weight-semibold);
        overflow-wrap: anywhere;
      }
      .sheet-titles .area {
        font-size: var(--font-xs);
        color: var(--text-soft);
      }
      .sheet-body {
        flex: 1;
        min-height: 0;
        overflow: hidden auto;
        overscroll-behavior: contain;
        padding: var(--space-xl);
      }
      .sheet-body > .field {
        margin-bottom: var(--space-xl);
      }
      .sheet-body > :last-child {
        margin-bottom: 0;
      }
      .brush {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--space-lg) var(--space-xl);
      }
      .brush .field {
        grid-column: 1;
      }
      .brush .swatch {
        grid-area: 1 / 2;
        align-self: stretch;
        width: var(--control-lg);
        height: auto;
      }
      .brush .field + .field + .swatch {
        grid-row-end: span 2;
      }
      .sun-driven {
        opacity: var(--faded);
      }
      sundial-row-preview {
        margin-bottom: var(--space-xl);
      }
      sundial-row-preview + .section {
        margin-top: 0;
      }

      dialog.drawer {
        inset-block: auto 0;
        inset-inline: auto 0;
        width: 100cqw;
        max-width: none;
        max-height: calc(100vh - var(--control-lg) - var(--safe-top));
        max-height: calc(100dvh - var(--control-lg) - var(--safe-top));
        margin: 0;
        padding: 0 0 var(--safe-bottom);
        border: none;
        border-radius: var(--radius-xl) var(--radius-xl) 0 0;
        background: var(--surface);
        color: var(--text);
        box-shadow: var(--shadow-lg);
      }
      dialog.drawer[open] {
        display: flex;
        flex-direction: column;
        transform: translateY(100%);
        transition: transform var(--duration-slow) var(--ease-sheet);
      }
      dialog.drawer[open].shown {
        transform: none;
      }
      dialog.drawer::backdrop {
        background: var(--scrim);
        opacity: 0;
        transition: opacity var(--duration-slow) ease-out;
      }
      dialog.drawer[open].shown::backdrop {
        opacity: 1;
      }

      @container ${mobile} {
        .head {
          position: relative;
          z-index: 1;
          gap: var(--space-sm);
          height: calc(var(--bar-height) + var(--safe-top));
          margin-bottom: var(--space-md);
          padding: var(--safe-top) var(--inset) 0;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
        .name {
          font-size: var(--font-lg);
        }
      }
    `,
  ];

  @property({ attribute: false }) schema!: Schema;
  @property({ attribute: false }) config!: ConfigPayload;
  @property({ attribute: false }) api!: SundialApi;
  @property({ type: Boolean }) preview = false;
  @property({ type: Boolean }) mobile = false;

  @state() private _draft!: Schema;
  @state() private _timeline?: TimelineData;
  @state() private _sel: Selection = null;
  @state() private _closing = false;
  @state() private _previewHour = currentHour();
  @state() private _status: StatusPayload | null = null;
  // Whether the Status section is expanded — kept on the editor so it stays
  // open while stepping between lights.
  @state() private _statusOpen = false;
  @state() private _tool: Tool = "select";
  @state() private _brush: Brush | null = null;

  private _previewTimer?: number;
  private _saveTimer?: number;
  private _timelineTimer?: number;
  private _statusTimer?: number;

  private get _active(): boolean {
    return this.schema.id === this.config.active_schema_id;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKeyDown);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("_sel")) this._closing = false;
    if (changed.has("schema")) {
      if (this._draft?.id !== this.schema.id) {
        this._flushSave();
        this._draft = structuredClone(this.schema);
        this._sel = null;
        void this._loadTimeline();
      } else if (
        this._saveTimer === undefined &&
        JSON.stringify(this.schema) !== JSON.stringify(this._draft)
      ) {
        // Same schema id but different content, with no local edit pending:
        // the stored schema changed underneath us (e.g. a config import) —
        // adopt it rather than clobbering it with the stale draft.
        this._draft = structuredClone(this.schema);
        void this._loadTimeline();
      }
    }
    // React to the preview toggle (driven from the header or the timeline).
    if (changed.has("preview") && changed.get("preview") !== undefined) {
      if (this.preview) {
        this._sendPreview();
      } else {
        // Back to reality: real values on the lights, playhead at now.
        this._previewHour = currentHour();
        void this.api.apply();
      }
    }
  }

  override disconnectedCallback(): void {
    this._flushSave();
    window.clearTimeout(this._previewTimer);
    window.clearTimeout(this._timelineTimer);
    this._stopStatusPolling();
    window.removeEventListener("keydown", this._onKeyDown);
    super.disconnectedCallback();
  }

  // The drawer is rendered only while something is selected on mobile; open
  // it as a modal (backdrop, Esc, focus trap for free) right after render.
  // The forced reflow between showModal and .shown makes the off-screen
  // start state stick, so the class change transitions instead of snapping.
  protected override updated(): void {
    const drawer = this.renderRoot.querySelector<HTMLDialogElement>("dialog.drawer");
    if (drawer && !drawer.open) {
      drawer.showModal();
      drawer.getBoundingClientRect();
      drawer.classList.add("shown");
    }
  }

  // --- live status ---------------------------------------------------------

  // Polled for as long as the editor is mounted: the Status section needs it
  // while a sheet is open, and the timeline's per-row on/off + auto/manual
  // tags need it all the time.
  protected override firstUpdated(): void {
    void this._loadStatus();
    this._statusTimer = window.setInterval(() => void this._loadStatus(), 2000);
  }

  private _stopStatusPolling(): void {
    if (this._statusTimer !== undefined) {
      window.clearInterval(this._statusTimer);
      this._statusTimer = undefined;
    }
  }

  private async _loadStatus(): Promise<void> {
    try {
      this._status = await this.api.status();
      if (!this.preview) this._previewHour = currentHour();
    } catch {
      // A dropped connection shouldn't spam; the next tick tries again.
    }
  }

  // Preview and other schemas show the plan, which the sensor doesn't touch.
  private get _liveSensor(): LightSensorStatus | null {
    const sensor = this._status?.light_sensor;
    const shown = !this.preview && this._draft.id === this.config.active_schema_id;
    return shown && sensor?.active ? sensor : null;
  }

  private get _liveLevels(): Record<string, number> {
    const status = this._status;
    const scale = this._liveSensor?.brightness_pct;
    if (!status || scale === undefined) return {};
    const sun = status.sun.values.brightness_pct ?? 0;
    const levels: Record<string, number> = { sun: Math.round((sun * scale) / 100) };
    if (scale >= 100) return levels;
    for (const [entityId, light] of Object.entries(status.lights)) {
      const driven = light.state === "on" && !light.manual_control;
      const level = light.target?.brightness_pct ?? null;
      if (driven && level !== null && this._lightCfg(entityId).use_light_sensor) {
        levels[entityId] = level;
      }
    }
    return levels;
  }

  private _renderStatus(entityId: string | null): TemplateResult {
    return html`<sundial-status-section
      .status=${this._status}
      .entityId=${entityId}
      .api=${this.api}
      .open=${this._statusOpen}
      @status-toggle=${(e: CustomEvent<boolean>) =>
        (this._statusOpen = e.detail)}
      @status-changed=${(e: CustomEvent<StatusPayload>) =>
        (this._status = e.detail)}
    ></sundial-status-section>`;
  }

  // Render/preview the *draft* (unsaved) schema so edits are visible live.
  private async _loadTimeline(): Promise<void> {
    const draft = this._draft;
    try {
      const timeline = await this.api.timeline(draft);
      // Edited while in flight: a newer load is already scheduled.
      if (draft === this._draft) this._timeline = timeline;
    } catch {
      this._timeline = undefined;
    }
  }

  // Called after every edit: fast visual refresh + live preview, with a
  // slower debounce for the actual save.
  private _afterEdit(): void {
    this._scheduleSave();
    this._scheduleTimeline();
    if (this.preview) this._sendPreview();
  }

  private _scheduleTimeline(): void {
    window.clearTimeout(this._timelineTimer);
    this._timelineTimer = window.setTimeout(() => void this._loadTimeline(), 120);
  }

  // --- persistence ---------------------------------------------------------

  private _scheduleSave(): void {
    window.clearTimeout(this._saveTimer);
    this._saveTimer = window.setTimeout(() => {
      this._saveTimer = undefined;
      void this._saveAndRefresh();
    }, 400);
  }

  private _flushSave(): void {
    if (this._saveTimer !== undefined) {
      window.clearTimeout(this._saveTimer);
      this._saveTimer = undefined;
      void this._saveAndRefresh();
    }
  }

  private async _saveAndRefresh(): Promise<void> {
    try {
      const config = await this.api.saveSchema(this._draft);
      this._emit("config-changed", config);
    } catch (err) {
      this._emit("panel-error", errorMessage(err));
    }
  }

  private _lightCfg(entityId: string): LightConfig {
    const existing = this._draft.lights[entityId];
    if (existing) return existing;
    // Unconfigured light: default the colour-temperature bounds to what the
    // bulb actually supports.
    const cfg = defaultLightConfig();
    const range = this._bulbCtRange(entityId);
    if (range) {
      cfg.min_color_temp = range[0];
      cfg.max_color_temp = range[1];
    }
    return cfg;
  }

  /** The bulb's supported colour-temperature range, normalised to the
   *  editor's 50 K slider grid and bounds; null when unknown/RGB-only. */
  private _bulbCtRange(entityId: string): [number, number] | null {
    const light = this._lightInfo(entityId);
    if (
      light?.min_color_temp_kelvin == null ||
      light?.max_color_temp_kelvin == null
    ) {
      return null;
    }
    const snap = (v: number) =>
      Math.min(KELVIN_MAX, Math.max(KELVIN_MIN, Math.round(v / 50) * 50));
    return [snap(light.min_color_temp_kelvin), snap(light.max_color_temp_kelvin)];
  }

  private _patchSchema(patch: Partial<Schema>): void {
    this._draft = { ...this._draft, ...patch };
    this._afterEdit();
  }

  private _patchLight(entityId: string, patch: Partial<LightConfig>): void {
    const next = { ...this._lightCfg(entityId), ...patch };
    this._draft = {
      ...this._draft,
      lights: { ...this._draft.lights, [entityId]: next },
    };
    this._afterEdit();
  }

  private _setCell(ref: CellRef, cell: HourCell): void {
    this._setCells(ref.entityId, [ref.hour], cell);
  }

  private _setCells(entityId: string, at: number[], cell: HourCell): void {
    const rgb = this._lightInfo(entityId)?.supports_rgb ? cell?.rgb_color : null;
    const value = cell && { ...cell, rgb_color: rgb ?? null };
    const hours = [...this._lightCfg(entityId).hours];
    for (const hour of at) hours[hour] = value;
    this._patchLight(entityId, { hours });
  }

  // --- timeline tools ------------------------------------------------------

  private _onKeyDown = (e: KeyboardEvent): void => {
    const inDrawer = this.mobile && this._sel;
    if (e.key !== "Escape" || inDrawer) return;
    this._tool = "select";
    void this._closeSide();
  };

  private _onBrushChange(patch: Partial<Brush>): void {
    this._brush = { ...(this._brush ?? BASE_BRUSH), ...patch };
  }

  private _onPick({ entityId, hour }: CellRef): void {
    const light = entityId === "sun" ? undefined : this._lightInfo(entityId);
    const row = light ? this._timeline?.lights[entityId] : this._timeline?.sun;
    const cell: Partial<TimelineCell> | undefined = row?.[hour];
    if (!cell) return;
    const { brightness = 0, color_temp = 0, rgb_color = null } = cell;
    // A brightness-only light has no colour to pick, so keep the current one.
    this._brush = hasColor(light)
      ? { brightness, color_temp, rgb_color: light?.supports_rgb ? rgb_color : null }
      : { ...(this._brush ?? BASE_BRUSH), brightness };
    this._tool = "draw";
  }

  private _onPaint(entityId: string, hours: number[]): void {
    const brush = this._tool === "erase" ? null : this._brush;
    if (this._tool === "draw" && !canPaint(this._lightInfo(entityId), brush)) return;
    const current = this._lightCfg(entityId).hours;
    const at = brush ? hours : hours.filter((h) => current[h]);
    if (!at.length) return;
    this._setCells(entityId, at, brush);
    this._paintTimeline(entityId, at, brush);
  }

  // Show the stroke right away; the debounced timeline load settles the rest.
  private _paintTimeline(entityId: string, at: number[], brush: Brush | null): void {
    const row = this._timeline?.lights[entityId];
    if (!this._timeline || !row) return;
    const next = row.map((cell, hour) => {
      if (!at.includes(hour)) return cell;
      return brush
        ? { ...brush, rgb_color: brush.rgb_color ?? null, explicit: true }
        : { ...cell, explicit: false };
    });
    this._timeline = {
      ...this._timeline,
      lights: { ...this._timeline.lights, [entityId]: next },
    };
  }

  // --- render --------------------------------------------------------------

  override render(): TemplateResult {
    return html`
      <div class="head">
        <div class="switcher" title="Switch schema">
          <svg class="chev" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M8 10l4-4 4 4M8 14l4 4 4-4"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <select
            @change=${(e: Event) =>
              this._emit("schema-select", (e.target as HTMLSelectElement).value)}
          >
            ${Object.values(this.config.schemas).map(
              (s) => html`<option
                value=${s.id}
                ?selected=${s.id === this.schema.id}
              >
                ${s.name}${s.id === this.config.active_schema_id
                  ? " (active)"
                  : ""}
              </option>`
            )}
          </select>
        </div>
        <span class="name">${this._draft.name}</span>
        <button
          class="icon-btn plain rename"
          title="Rename schema"
          @click=${this._rename}
        >
          ${pencilIcon}
        </button>
        ${this.mobile ? nothing : this._renderSchemaActions()}
        <span class="grow"></span>
        ${this._renderActions()}
      </div>

      <div class="layout">
        <div class="main">
          <sundial-timeline-grid
            .lights=${this.config.lights}
            .timeline=${this._timeline}
            .status=${this._status}
            .sensor=${this._liveSensor}
            .liveLevels=${this._liveLevels}
            .selected=${this._sel?.kind === "cell" ? this._sel.ref : null}
            .selectedRow=${this._selectedRow}
            .previewHour=${this._previewHour}
            .previewActive=${this.preview}
            .scrollLocked=${this.mobile && this._sel !== null}
            .tool=${this._tool}
            .brush=${this._brush}
            @select-cell=${(e: CustomEvent<CellRef>) => this._onSelectCell(e.detail)}
            @select-light=${(e: CustomEvent<string>) =>
              (this._sel = { kind: "light", entityId: e.detail })}
            @select-sun=${() => (this._sel = { kind: "sun" })}
            @scrub=${(e: CustomEvent<number>) => this._onScrub(e.detail)}
            @pick-cell=${(e: CustomEvent<CellRef>) => this._onPick(e.detail)}
            @paint-cells=${(e: CustomEvent<{ entityId: string; hours: number[] }>) =>
              this._onPaint(e.detail.entityId, e.detail.hours)}
          >
            <sundial-edit-toolbar
              slot="footer"
              .live=${this._liveSensor !== null}
              .tool=${this._tool}
              .brush=${this._brush}
              .color=${this.config.lights.some(hasColor)}
              .rgb=${this.config.lights.some((l) => l.supports_rgb)}
              @tool-change=${(e: CustomEvent<Tool>) => (this._tool = e.detail)}
              @brush-change=${(e: CustomEvent<Partial<Brush>>) =>
                this._onBrushChange(e.detail)}
            ></sundial-edit-toolbar>
          </sundial-timeline-grid>
        </div>

        ${this.mobile ? nothing : this._renderSide()}
      </div>

      ${this.mobile && this._sel ? this._renderDrawer() : nothing}
    `;
  }

  // A fixed set of controls in a fixed order — unavailable ones are disabled
  // rather than hidden, so nothing shifts around.
  private _renderActions(): TemplateResult {
    const deletable = this._draft.id !== "default";
    if (!this.mobile) {
      return html`
        <button
          class="btn ${this.preview ? "" : "ghost"}"
          @click=${() => this._emit("preview-toggle", !this.preview)}
        >
          ${eyeIcon} Preview
        </button>
        <button
          class="btn ghost"
          ?disabled=${this._active}
          title=${this._active ? "This schema is active" : "Use this schema"}
          @click=${this._setActive}
        >
          ${checkCircleIcon} ${this._active ? "Active" : "Apply"}
        </button>
        <button
          class="btn plain"
          title="Global settings"
          @click=${() => (this._sel = { kind: "settings" })}
        >
          ${cogIcon} Settings
        </button>
      `;
    }
    return html`
      <button
        class="icon-btn"
        title="New schema"
        @click=${() => this._emit("schema-new", null)}
      >
        ${plusIcon}
      </button>
      <button
        class="icon-btn danger"
        ?disabled=${!deletable}
        title=${deletable
          ? "Delete schema"
          : "You can't delete the default schema"}
        @click=${this._delete}
      >
        ${trashIcon}
      </button>
      <button
        class="icon-btn ${this.preview ? "active" : ""}"
        title="Preview on your lights"
        @click=${() => this._emit("preview-toggle", !this.preview)}
      >
        ${eyeIcon}
      </button>
      <button
        class="icon-btn ${this._active ? "active" : ""}"
        ?disabled=${this._active}
        title=${this._active ? "This schema is active" : "Use this schema"}
        @click=${this._setActive}
      >
        ${checkCircleIcon}
      </button>
      <button
        class="icon-btn plain"
        title="Global settings"
        @click=${() => (this._sel = { kind: "settings" })}
      >
        ${cogIcon}
      </button>
    `;
  }

  // Desktop: schema-scoped actions sit next to the title; the rest of the
  // controls stay on the right.
  private _renderSchemaActions(): TemplateResult {
    const deletable = this._draft.id !== "default";
    return html`
      <button class="btn ghost" @click=${() => this._emit("schema-new", null)}>
        ${plusIcon} New
      </button>
      <button
        class="btn danger"
        ?disabled=${!deletable}
        title=${deletable
          ? "Delete schema"
          : "You can't delete the default schema"}
        @click=${this._delete}
      >
        ${trashIcon} Delete
      </button>
    `;
  }

  private _renderSide(): TemplateResult {
    return html`<div class="side ${this._sel && !this._closing ? "open" : ""}">
      ${this._sel &&
      keyed(
        this._sel.kind,
        html`<div class="card">${this._renderSheet(this._closeSide)}</div>`
      )}
    </div>`;
  }

  private _closeSide = async (): Promise<void> => {
    if (!this._sel) return;
    this._closing = true;
    await this.updateComplete;
    const motion = this.renderRoot.querySelector(".side")?.getAnimations() ?? [];
    await Promise.allSettled(motion.map((a) => a.finished));
    if (this._closing) this._sel = null;
  };

  private _renderDrawer(): TemplateResult {
    return html`<dialog
      class="drawer"
      @close=${() => (this._sel = null)}
      @cancel=${this._onDrawerCancel}
      @click=${this._onDrawerClick}
    >
      ${this._renderSheet(this._closeDrawer)}
    </dialog>`;
  }

  private _renderSheet(onClose: () => void): TemplateResult {
    return html`<div class="sheet-head">
        <div class="sheet-titles">
          <h2>${this._contextTitle()}</h2>
          ${this._renderSubtitle()}
        </div>
        ${this._renderOverrideToggle()}
        <button class="icon-btn plain" title="Close" @click=${onClose}>
          ${closeIcon}
        </button>
      </div>
      <div class="sheet-body">${this._renderContextBody()}</div>`;
  }

  private _renderOverrideToggle(): TemplateResult | typeof nothing {
    if (this._sel?.kind !== "cell") return nothing;
    const { ref } = this._sel;
    const explicit = this._lightCfg(ref.entityId).hours[ref.hour];
    return html`<button
      class="icon-btn plain"
      title=${explicit ? "Follow the sun again" : "Override this hour"}
      @click=${() => this._setCell(ref, explicit ? null : this._cellValue(ref))}
    >
      ${explicit ? restoreIcon : pencilIcon}
    </button>`;
  }

  // Slide the sheet out (and fade the backdrop) before actually closing.
  private _closeDrawer = (): void => {
    const dlg = this.renderRoot.querySelector<HTMLDialogElement>("dialog.drawer");
    if (!dlg || !dlg.open || !dlg.classList.contains("shown")) return;
    const finish = (): void => {
      window.clearTimeout(fallback);
      dlg.removeEventListener("transitionend", onEnd);
      if (dlg.open) dlg.close();
    };
    const onEnd = (e: TransitionEvent): void => {
      if (e.target === dlg && e.propertyName === "transform") finish();
    };
    dlg.addEventListener("transitionend", onEnd);
    dlg.classList.remove("shown");
    // Safety net in case the transition never fires (reduced motion etc.).
    const fallback = window.setTimeout(finish, 400);
  };

  // Esc: intercept the native instant close and run the slide-out instead.
  private _onDrawerCancel = (e: Event): void => {
    e.preventDefault();
    this._closeDrawer();
  };

  // A click on the backdrop lands on the <dialog> element itself.
  private _onDrawerClick = (e: MouseEvent): void => {
    if (e.target instanceof HTMLDialogElement) this._closeDrawer();
  };

  private get _selectedRow(): string | null {
    const sel = this._sel;
    if (sel?.kind === "sun") return "sun";
    if (sel?.kind === "light") return sel.entityId;
    if (sel?.kind === "cell") return sel.ref.entityId;
    return null;
  }

  private _lightInfo(entityId: string): LightInfo | undefined {
    return this.config.lights.find((l) => l.entity_id === entityId);
  }

  private _lightName(entityId: string): string {
    return this._lightInfo(entityId)?.name ?? entityId;
  }

  private _contextTitle(): string {
    const sel = this._sel;
    if (sel?.kind === "sun") return "☀️ Sun";
    if (sel?.kind === "light") return this._lightName(sel.entityId);
    if (sel?.kind === "cell") {
      const hour = String(sel.ref.hour).padStart(2, "0");
      return `${this._lightName(sel.ref.entityId)} · ${hour}:00`;
    }
    return "Global settings";
  }

  private _renderSubtitle(): TemplateResult | typeof nothing {
    const sel = this._sel;
    if (sel?.kind === "cell") {
      const explicit = this._lightCfg(sel.ref.entityId).hours[sel.ref.hour];
      return html`<span class="pill">${explicit ? "Overridden" : "Sun-driven"}</span>`;
    }
    const area = sel?.kind === "light" && this._lightInfo(sel.entityId)?.area_name;
    return area ? html`<span class="area">${area}</span>` : nothing;
  }

  private _renderContextBody(): TemplateResult {
    const sel = this._sel;
    if (sel?.kind === "sun") {
      return html`
        ${this._renderRowPreview(this._timeline?.sun)}
        <sundial-sun-config
          .sun=${this._draft.sun}
          .sensor=${this._status?.light_sensor ?? null}
          @sun-changed=${(e: CustomEvent<SunConfig>) =>
            this._patchSchema({ sun: e.detail })}
        ></sundial-sun-config>
        ${this._renderStatus(null)}
      `;
    }
    if (sel?.kind === "light") {
      return html`
        ${this._renderRowPreview(this._timeline?.lights[sel.entityId], sel.entityId)}
        ${this._renderLightEditor(sel.entityId)} ${this._renderStatus(sel.entityId)}
      `;
    }
    // No status on an hour cell: it describes the light as a whole, which is
    // the light sheet's job, not this one hour's.
    if (sel?.kind === "cell") return this._renderCellEditor(sel.ref);
    return html`<sundial-settings-tab
      .config=${this.config}
      .api=${this.api}
    ></sundial-settings-tab>`;
  }

  // Mirrors the edited row in the mobile drawer, which covers the timeline.
  private _renderRowPreview(
    cells: { brightness: number; color_temp: number }[] | undefined,
    entityId?: string
  ): TemplateResult | typeof nothing {
    if (!this.mobile || !cells?.length) return nothing;
    // No entityId means the sun's row, which always has colour.
    const colorless = entityId !== undefined && !hasColor(this._lightInfo(entityId));
    return html`<sundial-row-preview
      .cells=${cells}
      ?colorless=${colorless}
    ></sundial-row-preview>`;
  }

  private _cellValue({ entityId, hour }: CellRef): Brush {
    const explicit = this._lightCfg(entityId).hours[hour];
    const { brightness, color_temp, rgb_color } =
      explicit ?? this._timeline?.lights[entityId]?.[hour] ?? BASE_BRUSH;
    return { brightness, color_temp, rgb_color };
  }

  // Runs before the swatch's own click, so the first one overrides without opening the picker.
  private _claimCell(e: Event, ref: CellRef): void {
    if (this._lightCfg(ref.entityId).hours[ref.hour]) return;
    this._setCell(ref, this._cellValue(ref));
    if (!(e.target as Element).matches("input[type=color]")) return;
    e.preventDefault();
    e.stopPropagation();
  }

  private _renderCellEditor(ref: CellRef): TemplateResult {
    const light = this._lightInfo(ref.entityId);
    const explicit = this._lightCfg(ref.entityId).hours[ref.hour];
    const value = this._cellValue(ref);
    return html`
      <div
        class="brush ${explicit ? "" : "sun-driven"}"
        @click=${{
          handleEvent: (e: Event) => this._claimCell(e, ref),
          capture: true,
        }}
      >
        ${brushFields(
          value,
          { color: hasColor(light), rgb: Boolean(light?.supports_rgb) },
          (patch) => this._setCell(ref, { ...value, ...patch })
        )}
      </div>
      ${explicit && value.brightness <= 0
        ? html`<p class="warn">
            At 0% this light turns off at this hour, and Sundial won't turn it
            back on automatically.
          </p>`
        : nothing}
    `;
  }

  /** A one-tap reset when the configured range deviates from the bulb's. */
  private _renderBulbRangeReset(
    entityId: string,
    cfg: LightConfig
  ): TemplateResult | typeof nothing {
    const range = this._bulbCtRange(entityId);
    if (
      !range ||
      (cfg.min_color_temp === range[0] && cfg.max_color_temp === range[1])
    ) {
      return nothing;
    }
    return html`<div class="actions">
      <button
        class="btn ghost small"
        title="The light says it can do ${range[0]}–${range[1]} K"
        @click=${() =>
          this._patchLight(entityId, {
            min_color_temp: range[0],
            max_color_temp: range[1],
          })}
      >
        Use reported range
      </button>
    </div>`;
  }

  /** Colour-rendering choice, only for lights supporting both CT and RGB. */
  private _renderRenderModeSelect(
    entityId: string,
    cfg: LightConfig
  ): TemplateResult | typeof nothing {
    const light = this._lightInfo(entityId);
    if (!light?.supports_rgb || light.min_color_temp_kelvin == null) {
      return nothing;
    }
    return selectField(
      "Rendering",
      cfg.render_mode,
      [
        { value: "auto", label: "Color temperature" },
        { value: "rgb", label: "RGB" },
      ],
      (v) => this._patchLight(entityId, { render_mode: v as "auto" | "rgb" })
    );
  }

  private _renderLightEditor(entityId: string): TemplateResult {
    const cfg = this._lightCfg(entityId);
    return html`
      ${sectionHeading("Brightness")}
      ${minMaxField(
        "Range",
        "%",
        cfg.min_brightness,
        cfg.max_brightness,
        0,
        100,
        1,
        (lo, hi) =>
          this._patchLight(entityId, { min_brightness: lo, max_brightness: hi })
      )}
      ${cfg.min_brightness <= 0
        ? html`<p class="warn">
            At 0% this light can turn off during the day, and Sundial won't
            turn it back on automatically.
          </p>`
        : nothing}
      ${hasColor(this._lightInfo(entityId))
        ? html`${sectionHeading("Color temperature")}
          ${minMaxField(
            "Range",
            " K",
            cfg.min_color_temp,
            cfg.max_color_temp,
            KELVIN_MIN,
            KELVIN_MAX,
            50,
            (lo, hi) =>
              this._patchLight(entityId, {
                min_color_temp: lo,
                max_color_temp: hi,
              }),
            kelvinGradientCss(KELVIN_MIN, KELVIN_MAX)
          )}
          ${this._renderBulbRangeReset(entityId, cfg)}`
        : nothing}
      ${sectionHeading("Behaviour")}
      ${selectField(
        "Limits",
        cfg.limit_mode,
        [
          { value: "cap", label: "Clamp" },
          { value: "scale", label: "Scale" },
        ],
        (v) =>
          this._patchLight(entityId, { limit_mode: v as "cap" | "scale" }),
        "Clamp follows the sun and stops at your limits. Scale stretches the " +
          "sun's day to fit exactly between them."
      )}
      ${this._renderRenderModeSelect(entityId, cfg)}
      <div class="actions">
        ${checkboxField(
          "Send brightness and colour separately",
          cfg.separate_turn_on_commands,
          (v) => this._patchLight(entityId, { separate_turn_on_commands: v }),
          "Some lights, like the ones from IKEA, miss something when brightness " +
            "and colour arrive together. Turn this on if yours does that."
        )}
        ${this.config.light_sensor
          ? checkboxField(
              "Follow the light sensor",
              cfg.use_light_sensor,
              (v) => this._patchLight(entityId, { use_light_sensor: v }),
              "Turn this off for lights in other rooms."
            )
          : nothing}
      </div>
    `;
  }

  // --- actions -------------------------------------------------------------

  private _setActive = (): void => {
    void this.api
      .setActiveSchema(this._draft.id)
      .then((config) => this._emit("config-changed", config))
      .catch((err) => this._emit("panel-error", errorMessage(err)));
  };

  private _rename = (): void => {
    const name = window.prompt("Schema name", this._draft.name);
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed || trimmed === this._draft.name) return;
    this._patchSchema({ name: trimmed });
  };

  private _delete = (): void => {
    const name = this._draft.name || this._draft.id;
    if (!window.confirm(`Delete schema "${name}"? This cannot be undone.`)) {
      return;
    }
    this._emit("schema-delete", this._draft.id);
  };

  private _onScrub(hour: number): void {
    this._previewHour = hour;
    if (this.preview) this._sendPreview();
  }

  // Selecting an hour cell opens its editor; the playhead only follows the
  // selection while preview mode is on.
  private _onSelectCell(ref: CellRef): void {
    this._sel = { kind: "cell", ref };
    if (this.preview) {
      this._previewHour = ref.hour;
      this._sendPreview();
    }
  }

  private _sendPreview(): void {
    window.clearTimeout(this._previewTimer);
    this._previewTimer = window.setTimeout(() => {
      void this.api.preview(this._draft, this._previewHour, true);
    }, 150);
  }

  private _emit(type: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sundial-schema-editor": SchemaEditor;
  }
}
