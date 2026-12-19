import { LitElement, css, html, type TemplateResult } from "lit";
import { customElement, property, query } from "lit/decorators.js";

import { infoIcon } from "../icons";

const WIDTH = 260;
const MARGIN = 8;

// An ⓘ button with a tooltip: shown on hover/focus, or toggled by tap on touch.
@customElement("sundial-info-tip")
export class InfoTip extends LitElement {
  static override styles = css`
    :host {
      display: inline-flex;
    }
    button {
      display: inline-flex;
      padding: var(--space-md);
      margin: calc(-1 * var(--space-md));
      border: none;
      border-radius: var(--radius-full);
      background: none;
      color: var(--text-soft);
      cursor: help;
    }
    button:hover,
    button:focus-visible {
      color: var(--accent-strong);
    }
    button:focus-visible {
      outline: var(--focus-ring);
      outline-offset: calc(-1 * var(--space-xs));
    }
    svg {
      width: var(--icon-xs);
      height: var(--icon-xs);
    }
    .tip {
      position: fixed;
      inset: auto;
      box-sizing: border-box;
      width: max-content;
      max-width: ${WIDTH}px;
      margin: 0;
      padding: var(--space-md) var(--space-lg);
      border: var(--line);
      border-radius: var(--radius-md);
      background: var(--surface-alt);
      color: var(--text);
      box-shadow: var(--shadow);
      font-size: var(--font-sm);
      font-weight: normal;
      line-height: var(--leading);
      letter-spacing: normal;
      text-transform: none;
      pointer-events: none;
    }
  `;

  @property({ attribute: false }) text = "";

  @query("button") private _button!: HTMLButtonElement;
  @query(".tip") private _tip!: HTMLElement;

  override disconnectedCallback(): void {
    window.removeEventListener("touchmove", this._hide);
    super.disconnectedCallback();
  }

  override render(): TemplateResult {
    return html`<button
        type="button"
        popovertarget="tip"
        aria-label="More information"
        aria-describedby="tip"
        @mouseenter=${this._showOnHover}
        @mouseleave=${this._hide}
        @focus=${this._showOnHover}
        @blur=${this._hide}
        @click=${this._onClick}
        @keydown=${this._onKeyDown}
      >
        ${infoIcon}
      </button>
      <div
        id="tip"
        class="tip"
        role="tooltip"
        popover
        @beforetoggle=${this._place}
      >
        ${this.text}
      </div>`;
  }

  private get _canHover(): boolean {
    return window.matchMedia("(hover: hover)").matches;
  }

  private _showOnHover = (): void => {
    if (this._canHover) this._tip.showPopover();
  };

  private _hide = (): void => {
    this._tip.hidePopover();
  };

  // Hover already opened it, so the native toggle would close it again.
  private _onClick = (e: Event): void => {
    if (!this._canHover) return;
    e.preventDefault();
    this._tip.showPopover();
  };

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== "Escape" || !this._tip.matches(":popover-open")) return;
    e.stopPropagation();
    this._hide();
  };

  private _place = (e: ToggleEvent): void => {
    if (e.newState !== "open") {
      window.removeEventListener("touchmove", this._hide);
      return;
    }
    window.addEventListener("touchmove", this._hide, { passive: true });
    const anchor = this._button.getBoundingClientRect();
    const maxLeft = window.innerWidth - WIDTH - MARGIN;
    const below = anchor.bottom < window.innerHeight * 0.7;
    const { style } = this._tip;
    style.left = `${Math.max(MARGIN, Math.min(anchor.left, maxLeft))}px`;
    style.top = below ? `${anchor.bottom}px` : "auto";
    style.bottom = below ? "auto" : `${window.innerHeight - anchor.top}px`;
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "sundial-info-tip": InfoTip;
  }
}
