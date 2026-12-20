import type {
  Brush,
  LightConfig,
  LightInfo,
  RgbColor,
  Schema,
  SunConfig,
} from "./types";

export const HOURS = Array.from({ length: 24 }, (_, h) => h);

// The preview scrubber's grid, in minutes.
export const SCRUB_STEP = 5;
export const SCRUB_MAX = HOURS.length * 60 - SCRUB_STEP;

// Slider bounds for color-temperature inputs.
export const KELVIN_MIN = 1500;
export const KELVIN_MAX = 6500;

export function defaultSunConfig(): SunConfig {
  return {
    min_brightness: 5,
    max_brightness: 100,
    min_color_temp: 2000,
    max_color_temp: 5500,
    ramp_dark: 5000,
    ramp_light: 9000,
    sunrise_time: null,
    sunset_time: null,
    sunrise_offset: 5000,
    sunset_offset: -5000,
    min_sunrise_time: null,
    max_sunrise_time: null,
    min_sunset_time: null,
    max_sunset_time: null,
    light_sensor_enabled: true,
    light_sensor_strength: 50,
    light_sensor_min: null,
    light_sensor_max: null,
  };
}

export function defaultLightConfig(): LightConfig {
  return {
    min_brightness: 1,
    max_brightness: 100,
    min_color_temp: 2000,
    max_color_temp: 5500,
    separate_turn_on_commands: false,
    limit_mode: "cap",
    render_mode: "auto",
    use_light_sensor: true,
    hours: Array.from({ length: 24 }, () => null),
  };
}

export function defaultSchema(id: string, name: string): Schema {
  return { id, name, sun: defaultSunConfig(), lights: {} };
}

// Whether a light can render colour at all. RGB-only lights count: the
// integration renders their colour temperature as RGB (kelvin_to_rgb), so the
// temperature controls still drive what they do. Only a light that supports
// neither takes brightness alone. Unknown lights are assumed colour-capable so
// the controls don't flicker away before the config lands.
export function hasColor(light: LightInfo | undefined): boolean {
  if (!light) return true;
  return light.supports_color_temp || light.supports_rgb;
}

// Where the brush controls start from when no value has been set yet.
export const BASE_BRUSH: Brush = {
  brightness: 50,
  color_temp: 2700,
  rgb_color: null,
};

// Saturated on purpose: from white, a picker's hue slider changes nothing.
export const DEFAULT_RGB: RgbColor = [255, 90, 30];

// An RGB brush only fits lights that can render RGB.
export function canPaint(
  light: LightInfo | undefined,
  brush: Brush | null
): brush is Brush {
  return brush !== null && (!brush.rgb_color || Boolean(light?.supports_rgb));
}

// Rough Kelvin -> CSS color, used for the timeline swatches.
export function kelvinToCss(kelvin: number): string {
  const temp = Math.max(1000, Math.min(12000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (temp <= 66) {
    r = 255;
    g = 99.47 * Math.log(temp) - 161.12;
  } else {
    r = 329.7 * Math.pow(temp - 60, -0.1332);
    g = 288.12 * Math.pow(temp - 60, -0.0755);
  }
  if (temp >= 66) {
    b = 255;
  } else if (temp <= 19) {
    b = 0;
  } else {
    b = 138.52 * Math.log(temp - 10) - 305.04;
  }
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

// Fill colour for one chart cell: an explicit RGB wins, otherwise the hour's
// warmth — flattened to the accent for a light that can't render colour, so
// the row doesn't imply a warmth curve the bulb can't produce.
export function cellColor(
  cell: { color_temp: number; rgb_color?: [number, number, number] | null },
  colorless: boolean
): string {
  if (colorless) return "var(--accent-light)";
  const rgb = cell.rgb_color;
  return rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : kelvinToCss(cell.color_temp);
}

// CSS gradient sweeping a Kelvin range, for slider indication strips.
export function kelvinGradientCss(minK: number, maxK: number): string {
  const steps = 10;
  const stops: string[] = [];
  for (let i = 0; i <= steps; i++) {
    stops.push(kelvinToCss(minK + ((maxK - minK) * i) / steps));
  }
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

// "45 min" below an hour, "1 h 23 min" above; signed when negative.
export function formatDuration(seconds: number): string {
  const sign = seconds < 0 ? "−" : "";
  const totalMin = Math.round(Math.abs(seconds) / 60);
  const h = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  if (h === 0) return `${sign}${min} min`;
  if (min === 0) return `${sign}${h} h`;
  return `${sign}${h} h ${min} min`;
}

export function hourLabel(hour: number): string {
  return String(hour).padStart(2, "0");
}

export function rgbToHex(rgb: [number, number, number]): string {
  return (
    "#" +
    rgb
      .map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  return [
    parseInt(v.slice(0, 2), 16) || 0,
    parseInt(v.slice(2, 4), 16) || 0,
    parseInt(v.slice(4, 6), 16) || 0,
  ];
}

// Local hour-of-day right now, snapped to the scrubbers' 5-minute grid so
// the readouts always match the thumb position.
export function currentHour(): number {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const snapped = Math.round(minutes / SCRUB_STEP) * SCRUB_STEP;
  return Math.min(SCRUB_MAX, snapped) / 60;
}

export function formatLux(lux: number | null): string {
  if (lux === null) return "no reading";
  return `${lux < 10 ? lux.toFixed(1) : Math.round(lux).toLocaleString()} lx`;
}
