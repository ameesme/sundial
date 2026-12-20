// Shapes mirroring the Python dataclasses (models.py) and WebSocket payloads
// (panel.py). A schema owns the sun config and one timeline row per light.

export interface SunConfig {
  min_brightness: number;
  max_brightness: number;
  min_color_temp: number;
  max_color_temp: number;
  ramp_dark: number;
  ramp_light: number;
  sunrise_time: string | null;
  sunset_time: string | null;
  sunrise_offset: number;
  sunset_offset: number;
  min_sunrise_time: string | null;
  max_sunrise_time: string | null;
  min_sunset_time: string | null;
  max_sunset_time: string | null;
  light_sensor_enabled: boolean;
  light_sensor_strength: number;
  // Lux; null = learned from the sensor's history.
  light_sensor_min: number | null;
  light_sensor_max: number | null;
}

// An hour cell is either an explicit override or null (follow the sun).
// rgb_color (when set) overrides color_temp for RGB-capable lights.
export type RgbColor = [number, number, number];
export type HourCell = {
  brightness: number;
  color_temp: number;
  rgb_color?: RgbColor | null;
} | null;

// The value the pencil draws, and the editing tool that is currently active.
export type Brush = NonNullable<HourCell>;
export type Tool = "select" | "pick" | "draw" | "erase";

export interface LightConfig {
  min_brightness: number;
  max_brightness: number;
  min_color_temp: number;
  max_color_temp: number;
  separate_turn_on_commands: boolean;
  // "cap" clamps the sun's value into the range; "scale" maps the sun's 0..1
  // signal onto the range (used on sun-following hours).
  limit_mode: "cap" | "scale";
  // "auto" sends native colour temperature when supported; "rgb" renders the
  // temperature as an RGB colour (for lights that support both).
  render_mode: "auto" | "rgb";
  use_light_sensor: boolean;
  hours: HourCell[]; // length 24
}

export interface Schema {
  id: string;
  name: string;
  sun: SunConfig;
  lights: Record<string, LightConfig>;
}

export interface GlobalSettings {
  interval: number;
  transition: number;
  initial_transition: number;
  send_split_delay: number;
  autoreset_control: number;
  take_over_control: boolean;
  // null = use Home Assistant's configured location for sun calculation.
  sun_latitude: number | null;
  sun_longitude: number | null;
}

export interface LightInfo {
  entity_id: string;
  name: string;
  area_name: string | null;
  supports_rgb: boolean;
  supports_color_temp: boolean;
  // The bulb's supported colour-temperature range (null for RGB-only lights
  // or while unavailable); used as the default per-light bounds.
  min_color_temp_kelvin: number | null;
  max_color_temp_kelvin: number | null;
}

export interface ConfigPayload {
  settings: GlobalSettings;
  schemas: Record<string, Schema>;
  active_schema_id: string;
  lights: LightInfo[];
  // The illuminance entity linked in the config entry, if any.
  light_sensor: string | null;
  // The home's configured coordinates (the blank-field fallback).
  home_latitude: number;
  home_longitude: number;
  // Integration manifest version, for the settings footer.
  version: string;
}

// Computed per-hour values for rendering the timeline (from sundial/timeline).
export interface TimelineCell {
  brightness: number;
  color_temp: number;
  rgb_color: RgbColor | null;
  explicit: boolean;
}

export interface TimelineData {
  sun: { brightness: number; color_temp: number }[]; // length 24
  lights: Record<string, TimelineCell[]>; // entity_id -> length 24
}

// --- live diagnostics (from sundial/status) ---------------------------------

// Brightness/colour triple, used for the target, what the light reports back,
// and what we last wrote.
export interface StatusValues {
  brightness_pct: number | null;
  color_temp_kelvin: number | null;
  rgb_color: RgbColor | null;
}

export interface ReportedValues extends StatusValues {
  color_mode: string | null;
}

// Why a light is under manual control (coordinator.py constants).
export type ManualReason =
  | "explicit_turn_on"
  | "diverged"
  | "turned_on_while_scheduled_off"
  | "service";

// What the last adaptation pass did with a light (coordinator.py constants).
export type LightOutcome =
  | "applied"
  | "turned_off"
  | "skipped_disabled"
  | "skipped_manual"
  | "skipped_no_state"
  | "skipped_at_target"
  | "skipped_light_off";

export interface LightStatus {
  state: string | null;
  manual_control: boolean;
  manual_reason: ManualReason | null;
  auto_reset_at: string | null;
  target: StatusValues | null;
  reported: ReportedValues;
  last_evaluated_at: string | null;
  last_outcome: LightOutcome | null;
  // "group": a group that publishes its member list, so the panel can warn
  // that adapting it switches on members the user left off. Writes are never
  // narrowed to a subset. A Zigbee group publishes no member list, so it
  // arrives as "light".
  group: {
    kind: "group" | "light";
    members: number | null;
    members_on: number | null;
  };
}

export interface SunStatus {
  is_day: boolean;
  nearest_sunrise: string | null;
  nearest_sunset: string | null;
  values: StatusValues;
}

export interface GlobalStatus {
  enabled: boolean;
  next_pass_at: string | null;
  pass_running: boolean;
  light_count: number;
  manual_count: number;
  unavailable_count: number;
}

export interface LightSensorStatus {
  // Whether it affects the active schema right now.
  active: boolean;
  lux: number | null;
  brightness_pct: number;
  auto_range: [number, number] | null;
}

export interface StatusPayload {
  now: string;
  sun: SunStatus;
  light_sensor: LightSensorStatus | null;
  lights: Record<string, LightStatus>;
  global: GlobalStatus;
}

// Minimal slice of the Home Assistant object the panel relies on.
export interface HomeAssistant {
  connection: {
    sendMessagePromise<T>(message: Record<string, unknown>): Promise<T>;
  };
  // Present in Home Assistant; absent in the dev harness, which falls back to
  // the OS colour-scheme preference.
  themes?: { darkMode?: boolean };
}
