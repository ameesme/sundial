import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  checkboxField,
  durationField,
  minMaxField,
  numberField,
  rangeField,
  sectionHeading,
  timeField,
} from "../form-fields";
import { KELVIN_MAX, KELVIN_MIN, kelvinGradientCss } from "../utils";
import { baseStyles } from "../theme";
import type { LightSensorStatus, SunConfig } from "../types";

// Slider bounds for offsets (± both ways) and ramp widths, in seconds. Soft
// caps: a stored value beyond them stretches the slider instead of being
// clamped away on the first drag.
const OFFSET_MAX = 4 * 3600;
const RAMP_MAX = 4 * 3600;

// Editor for a schema's sun. Emits `sun-changed` with the updated SunConfig.
// The title header is rendered by the container (side panel / drawer).
@customElement("sundial-sun-config")
export class SunConfigEditor extends LitElement {
  static override styles = [
    baseStyles,
    css`
      .intro {
        margin: 0 0 var(--space-lg);
      }
    `,
  ];

  @property({ attribute: false }) sun!: SunConfig;
  // null without a linked light sensor.
  @property({ attribute: false }) sensor: LightSensorStatus | null = null;

  override render(): TemplateResult {
    const s = this.sun;
    return html`
      ${sectionHeading(
        "Brightness",
        "Every hour you haven't set yourself follows the sun, and each light " +
          "stays within its own limits."
      )}
      ${minMaxField("Range", "%", s.min_brightness, s.max_brightness, 0, 100, 1, (lo, hi) =>
        this._patch({ min_brightness: lo, max_brightness: hi })
      )}
      ${s.min_brightness <= 0
        ? html`<p class="warn">
            At 0% lights following the sun can turn off at night, and Sundial
            won't turn them back on automatically.
          </p>`
        : nothing}
      ${sectionHeading("Color temperature")}
      ${minMaxField(
        "Range",
        " K",
        s.min_color_temp,
        s.max_color_temp,
        KELVIN_MIN,
        KELVIN_MAX,
        50,
        (lo, hi) => this._patch({ min_color_temp: lo, max_color_temp: hi }),
        kelvinGradientCss(KELVIN_MIN, KELVIN_MAX)
      )}
      ${sectionHeading(
        "Sunrise & sunset",
        "Fill in a time if you don't want to follow the real sun. The offset " +
          "moves sunrise or sunset earlier or later."
      )}
      <div class="pair">
        ${timeField("Fixed sunrise", s.sunrise_time, (v) =>
          this._patch({ sunrise_time: v })
        )}
        ${timeField("Fixed sunset", s.sunset_time, (v) =>
          this._patch({ sunset_time: v })
        )}
      </div>
      <div class="pair">
        ${durationField(
          "Sunrise offset",
          s.sunrise_offset,
          Math.min(-OFFSET_MAX, s.sunrise_offset),
          Math.max(OFFSET_MAX, s.sunrise_offset),
          (v) => this._patch({ sunrise_offset: v })
        )}
        ${durationField(
          "Sunset offset",
          s.sunset_offset,
          Math.min(-OFFSET_MAX, s.sunset_offset),
          Math.max(OFFSET_MAX, s.sunset_offset),
          (v) => this._patch({ sunset_offset: v })
        )}
      </div>
      ${sectionHeading(
        "Ramp",
        "This is how long the light takes to fade around sunrise and sunset. " +
          "The dark side is the part at night, the light side the part during the day."
      )}
      <div class="pair">
        ${durationField(
          "Dark side",
          s.ramp_dark,
          0,
          Math.max(RAMP_MAX, s.ramp_dark),
          (v) => this._patch({ ramp_dark: v })
        )}
        ${durationField(
          "Light side",
          s.ramp_light,
          0,
          Math.max(RAMP_MAX, s.ramp_light),
          (v) => this._patch({ ramp_light: v })
        )}
      </div>
      ${this.sensor ? this._renderSensor(this.sensor) : nothing}
    `;
  }

  private _renderSensor(sensor: LightSensorStatus): TemplateResult {
    const enabled = this.sun.light_sensor_enabled;
    return html`
      ${sectionHeading("Light sensor")}
      <p class="muted intro">
        Let measured natural light affect your lighting using a light sensor.
      </p>
      <div class="actions">
        ${checkboxField("Use light sensor", enabled, (v) =>
          this._patch({ light_sensor_enabled: v })
        )}
      </div>
      ${enabled ? this._renderSensorFields(sensor) : nothing}
    `;
  }

  private _renderSensorFields(sensor: LightSensorStatus): TemplateResult {
    const s = this.sun;
    const [min, max] = (sensor.auto_range ?? [0, 100]).map(Math.round);
    const automatic = s.light_sensor_min === null && s.light_sensor_max === null;
    return html`
      ${rangeField("Strength", s.light_sensor_strength, 0, 100, 5, "%", (v) =>
        this._patch({ light_sensor_strength: v })
      )}
      <div class="actions">
        ${checkboxField(
          automatic && sensor.auto_range
            ? `Automatic range (${min}–${max} lx)`
            : "Automatic range",
          automatic,
          (v) =>
            this._patch({
              light_sensor_min: v ? null : min,
              light_sensor_max: v ? null : max,
            }),
          "The darkest and brightest of an average day, over the past 30 days."
        )}
      </div>
      ${automatic
        ? sensor.auto_range
          ? nothing
          : html`<p class="warn">
              Not enough sensor data yet, so it has no effect for now. You can also
              set the range yourself.
            </p>`
        : html`<div class="pair">
            ${numberField("Darkest (lx)", s.light_sensor_min ?? min, (v) =>
              this._patch({ light_sensor_min: v })
            )}
            ${numberField("Brightest (lx)", s.light_sensor_max ?? max, (v) =>
              this._patch({ light_sensor_max: v })
            )}
          </div>`}
    `;
  }

  private _patch(patch: Partial<SunConfig>): void {
    this.dispatchEvent(
      new CustomEvent("sun-changed", {
        detail: { ...this.sun, ...patch },
        bubbles: true,
        composed: true,
      })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sundial-sun-config": SunConfigEditor;
  }
}
