// In-memory fake of the integration's WebSocket backend, so the panel can run
// fully in the browser (npm run dev) with no Home Assistant. It mirrors the WS
// commands in custom_components/sundial/panel.py.
//
// The lighting math is NOT ported here — the timeline is a fixture captured
// from the real engine.py, with explicit hour cells laid over it. Edits to the
// sun config therefore don't move the curve in the harness; everything else
// (cells, overrides, RGB, selection, drawers, status) works as it does in
// production.

import type {
  ConfigPayload,
  GlobalSettings,
  HomeAssistant,
  HourCell,
  LightConfig,
  LightStatus,
  ManualReason,
  Schema,
  StatusPayload,
} from "../src/types";
import {
  currentHour,
  defaultLightConfig,
  defaultSunConfig,
} from "../src/utils";

// --- fake devices ------------------------------------------------------------

interface FakeLight {
  entity_id: string;
  name: string;
  area_name: string | null;
  supports_rgb: boolean;
  ct_range: [number, number] | null;
  // Mirrors the `group` block of sundial/status: an HA group we can read the
  // members of, or (unset) a Zigbee group / ordinary fixture we can't.
  group?: { members: number; members_on: number };
}

const FAKE_LIGHTS: FakeLight[] = [
  { entity_id: "light.living_room", name: "Living Room", area_name: "Living Room", supports_rgb: true, ct_range: [2000, 6500] },
  { entity_id: "light.floor_lamp", name: "Floor Lamp Corner", area_name: "Living Room", supports_rgb: false, ct_range: [2200, 4500] },
  // An HA group, partly on — the panel warns about those.
  { entity_id: "light.living_group", name: "Living Room Group", area_name: "Living Room", supports_rgb: false, ct_range: [2200, 4000], group: { members: 3, members_on: 1 } },
  { entity_id: "light.kitchen", name: "Kitchen Spots", area_name: "Kitchen", supports_rgb: false, ct_range: [2200, 4000] },
  // Dimmer-only: no colour temperature, no RGB. Exercises the colourless
  // path — flat timeline row, no colour controls in the editors.
  { entity_id: "light.pantry", name: "Pantry Dimmer", area_name: "Kitchen", supports_rgb: false, ct_range: null },
  { entity_id: "light.bedroom", name: "Bedroom", area_name: "Bedroom", supports_rgb: true, ct_range: null },
  { entity_id: "light.hallway", name: "Hallway", area_name: null, supports_rgb: false, ct_range: [2700, 5000] },
];

// Stress scenario: `?lights=60` replaces the demo set with that many lights.
const ROOMS = ["Attic", "Bathroom", "Bedroom", "Dressing Room", "Garage", "Garden", "Hallway", "Kitchen", "Living Room", "Studio", "Toilet", null];
const FIXTURES = ["Ceiling", "Wall Lamps", "Reading Lamp", "LED Strip Behind The Very Long Sideboard", "Spots", "Floor Lamp"];

function manyLights(count: number): FakeLight[] {
  return Array.from({ length: count }, (_, i) => {
    const room = Math.floor((i * ROOMS.length) / count);
    return {
      entity_id: `light.stress_${i}`,
      name: `${FIXTURES[i % FIXTURES.length]} ${i + 1}`,
      area_name: ROOMS[room],
      supports_rgb: i % 3 === 0,
      ct_range: i % 4 === 3 ? null : [2200, 5000],
    };
  });
}

const stress = Number(new URLSearchParams(location.search).get("lights"));
if (stress > 0) FAKE_LIGHTS.splice(0, FAKE_LIGHTS.length, ...manyLights(stress));

// The sun's 24 hourly values under the default sun config, captured from
// engine.py (sunrise 07:00, sunset 19:00, default offsets). Regenerate if the
// defaults change; nothing here recomputes it.
const SUN_ROW: { brightness: number; color_temp: number }[] = [
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 10, color_temp: 2000 },
  { brightness: 23, color_temp: 2000 },
  { brightness: 54, color_temp: 2725 },
  { brightness: 84, color_temp: 3825 },
  { brightness: 100, color_temp: 4720 },
  { brightness: 100, color_temp: 5300 },
  { brightness: 100, color_temp: 5500 },
  { brightness: 100, color_temp: 5300 },
  { brightness: 100, color_temp: 4720 },
  { brightness: 84, color_temp: 3825 },
  { brightness: 54, color_temp: 2725 },
  { brightness: 23, color_temp: 2000 },
  { brightness: 10, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
  { brightness: 5, color_temp: 2000 },
];

// Sunrise/sunset behind that fixture, in fractional local hours.
const SUNRISE_HOUR = 7 + 5000 / 3600;
const SUNSET_HOUR = 19 - 5000 / 3600;

// One light's row: the sun's, with the light's explicit cells laid over it.
function lightRow(cfg: LightConfig) {
  return SUN_ROW.map((sunCell, hour) => {
    const cell = cfg.hours[hour];
    return {
      brightness: cell ? cell.brightness : sunCell.brightness,
      color_temp: cell ? cell.color_temp : sunCell.color_temp,
      rgb_color: cell?.rgb_color ?? null,
      explicit: cell != null,
    };
  });
}

const rowFor = (schema: Schema, entityId: string) =>
  lightRow(schema.lights[entityId] ?? defaultLightConfig());

function timelinePayload(schema: Schema) {
  const lights: Record<string, ReturnType<typeof lightRow>> = {};
  for (const entityId of entityIds()) lights[entityId] = rowFor(schema, entityId);
  return { sun: SUN_ROW, lights };
}

function targetsPayload(schema: Schema, hour: number) {
  const h = Math.floor(((hour % 24) + 24) % 24);
  const targets: Record<
    string,
    { brightness_pct: number; color_temp_kelvin: number }
  > = {};
  for (const entityId of entityIds()) {
    const cell = rowFor(schema, entityId)[h];
    targets[entityId] = {
      brightness_pct: cell.brightness,
      color_temp_kelvin: cell.color_temp,
    };
  }
  return targets;
}

const cell = (brightness: number, color_temp: number, rgb_color?: [number, number, number]): HourCell => ({
  brightness,
  color_temp,
  ...(rgb_color ? { rgb_color } : {}),
});

function lightWith(overrides: Record<number, HourCell>): LightConfig {
  const cfg = defaultLightConfig();
  cfg.hours = cfg.hours.map((h, hour) => overrides[hour] ?? h);
  return cfg;
}

function defaultSchema(): Schema {
  return {
    id: "default",
    name: "Default",
    sun: defaultSunConfig(),
    lights: {
      // A mix of explicit cells (incl. an RGB override) and sun-following hours
      // so the timeline shows off every feature on first load.
      "light.living_room": lightWith({
        0: cell(5, 2000),
        7: cell(60, 2700),
        20: cell(45, 2200, [255, 90, 30]),
        22: cell(20, 2000, [200, 40, 120]),
      }),
      "light.bedroom": lightWith({
        22: cell(10, 2000),
        23: cell(5, 2000),
      }),
    },
  };
}

function eveningSchema(): Schema {
  const sun = defaultSunConfig();
  sun.max_color_temp = 4000;
  return {
    id: "evening",
    name: "Cosy Evening",
    sun,
    lights: {
      "light.living_room": lightWith({ 19: cell(35, 2200, [255, 120, 40]) }),
    },
  };
}

// ?light_sensor links a fake sensor, ?light_sensor=new one without enough history.
const FAKE_SENSOR = new URLSearchParams(location.search).get("light_sensor");
const LIGHT_SENSOR = FAKE_SENSOR === null ? null : "sensor.studio_illuminance";

const defaultSettings = (): GlobalSettings => ({
  interval: 90,
  transition: 1,
  initial_transition: 1,
  send_split_delay: 350,
  autoreset_control: 0,
  take_over_control: true,
  sun_latitude: null,
  sun_longitude: null,
});

// --- store + WS dispatch -----------------------------------------------------

// Stand-in for coordinator.LightRuntime, so the Status section has something
// to show: one light starts manual and one is off/unavailable.
interface FakeRuntime {
  state: string;
  manual_control: boolean;
  manual_reason: ManualReason | null;
  manual_since: string | null;
}

interface Store {
  settings: GlobalSettings;
  schemas: Record<string, Schema>;
  active_schema_id: string;
  runtime: Record<string, FakeRuntime>;
  started_at: number;
}

const OFFLINE = "light.hallway";
const MANUAL = "light.kitchen";

function newRuntime(): Record<string, FakeRuntime> {
  const runtime: Record<string, FakeRuntime> = {};
  for (const light of FAKE_LIGHTS) {
    const manual = light.entity_id === MANUAL;
    runtime[light.entity_id] = {
      state: light.entity_id === OFFLINE ? "off" : "on",
      manual_control: manual,
      manual_reason: manual ? "explicit_turn_on" : null,
      manual_since: manual ? new Date(Date.now() - 8 * 60_000).toISOString() : null,
    };
  }
  return runtime;
}

function newStore(): Store {
  return {
    settings: defaultSettings(),
    schemas: { default: defaultSchema(), evening: eveningSchema() },
    active_schema_id: "default",
    runtime: newRuntime(),
    started_at: Date.now(),
  };
}

const entityIds = () => FAKE_LIGHTS.map((l) => l.entity_id);

function configPayload(store: Store): ConfigPayload {
  return {
    settings: store.settings,
    schemas: store.schemas,
    active_schema_id: store.active_schema_id,
    lights: FAKE_LIGHTS.map((l) => ({
      entity_id: l.entity_id,
      name: l.name,
      area_name: l.area_name,
      supports_rgb: l.supports_rgb,
      supports_color_temp: l.ct_range !== null,
      min_color_temp_kelvin: l.ct_range?.[0] ?? null,
      max_color_temp_kelvin: l.ct_range?.[1] ?? null,
    })),
    light_sensor: LIGHT_SENSOR,
    home_latitude: 52.3731,
    home_longitude: 4.8922,
    version: "0.0.0-dev",
  };
}

// --- status ------------------------------------------------------------------

const iso = (ms: number) => new Date(ms).toISOString();

// The harness's sun events live in fractional local-hour space; turn one back
// into a wall-clock timestamp for the status readouts.
function hourToIso(hour: number): string {
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  return iso(midnight.getTime() + hour * 3600_000);
}

function statusPayload(store: Store): StatusPayload {
  const now = Date.now();
  const hour = currentHour();
  const schema = store.schemas[store.active_schema_id];
  const targets = targetsPayload(schema, hour);
  // Fake a pass on the settings interval, counted from harness start.
  const period = store.settings.interval * 1000;
  const elapsed = now - store.started_at;
  const lastPass = store.started_at + Math.floor(elapsed / period) * period;

  const lights: Record<string, LightStatus> = {};
  for (const light of FAKE_LIGHTS) {
    const rt = store.runtime[light.entity_id];
    const planned = targets[light.entity_id];
    const follows =
      FAKE_SENSOR !== null &&
      FAKE_SENSOR !== "new" &&
      schema.sun.light_sensor_enabled &&
      (schema.lights[light.entity_id]?.use_light_sensor ?? true) &&
      !schema.lights[light.entity_id]?.hours[Math.floor(hour) % 24];
    const target = follows
      ? { ...planned, brightness_pct: Math.round(planned.brightness_pct * 0.68) }
      : planned;
    const on = rt.state === "on";
    // A manual light reports something other than what we asked for — that's
    // what made it manual in the first place.
    const reported = rt.manual_control
      ? { brightness_pct: 100, color_temp_kelvin: 2200 }
      : target;
    lights[light.entity_id] = {
      state: rt.state,
      manual_control: rt.manual_control,
      manual_reason: rt.manual_reason,
      auto_reset_at:
        rt.manual_control && store.settings.autoreset_control > 0
          ? iso(now + store.settings.autoreset_control * 1000)
          : null,
      target: { ...target, rgb_color: null },
      reported: {
        brightness_pct: on ? reported.brightness_pct : null,
        color_temp_kelvin: on ? reported.color_temp_kelvin : null,
        rgb_color: null,
        color_mode: on ? (light.supports_rgb ? "rgb" : "color_temp") : null,
      },
      last_evaluated_at: iso(lastPass),
      last_outcome: rt.manual_control
        ? "skipped_manual"
        : on
          ? "skipped_at_target"
          : "skipped_light_off",
      group: light.group
        ? { kind: "group", members: light.group.members, members_on: light.group.members_on }
        : { kind: "light", members: null, members_on: null },
    };
  }

  const sunNow = SUN_ROW[Math.floor(hour) % 24];
  return {
    now: iso(now),
    sun: {
      is_day: hour >= SUNRISE_HOUR && hour <= SUNSET_HOUR,
      nearest_sunrise: hourToIso(SUNRISE_HOUR),
      nearest_sunset: hourToIso(SUNSET_HOUR),
      values: {
        brightness_pct: sunNow.brightness,
        color_temp_kelvin: sunNow.color_temp,
        rgb_color: null,
      },
    },
    // A fixed reading: the sensor math lives in engine.py only.
    light_sensor: LIGHT_SENSOR
      ? {
          active: FAKE_SENSOR !== "new" && schema.sun.light_sensor_enabled,
          lux: 3,
          brightness_pct: FAKE_SENSOR === "new" ? 100 : 68,
          auto_range: FAKE_SENSOR === "new" ? null : [0, 43],
        }
      : null,
    lights,
    global: {
      enabled: true,
      next_pass_at: iso(lastPass + period),
      pass_running: false,
      light_count: FAKE_LIGHTS.length,
      manual_count: Object.values(store.runtime).filter((r) => r.manual_control)
        .length,
      unavailable_count: 0,
    },
  };
}

type Msg = Record<string, unknown>;

function handle(store: Store, msg: Msg): unknown {
  switch (msg.type) {
    case "sundial/get_config":
      return configPayload(store);

    case "sundial/update_settings":
      store.settings = { ...store.settings, ...(msg.settings as Partial<GlobalSettings>) };
      return configPayload(store);

    case "sundial/save_schema": {
      const schema = msg.schema as Schema;
      store.schemas[schema.id] = schema;
      return configPayload(store);
    }

    case "sundial/delete_schema": {
      const id = msg.schema_id as string;
      delete store.schemas[id];
      if (store.active_schema_id === id) store.active_schema_id = "default";
      return configPayload(store);
    }

    case "sundial/set_active_schema":
      store.active_schema_id = msg.schema_id as string;
      return configPayload(store);

    case "sundial/timeline":
      return timelinePayload(msg.schema as Schema);

    case "sundial/preview":
      return { targets: targetsPayload(msg.schema as Schema, msg.hour as number) };

    case "sundial/apply":
      return configPayload(store);

    case "sundial/status":
      return statusPayload(store);

    case "sundial/set_manual_control": {
      const rt = store.runtime[msg.entity_id as string];
      if (rt) {
        rt.manual_control = msg.manual as boolean;
        rt.manual_reason = rt.manual_control ? "service" : null;
        rt.manual_since = rt.manual_control ? new Date().toISOString() : null;
      }
      return statusPayload(store);
    }

    case "sundial/export":
      return {
        settings: store.settings,
        schemas: store.schemas,
        active_schema_id: store.active_schema_id,
      };

    case "sundial/import": {
      const data = msg.data as Partial<Store>;
      store.settings = data.settings ?? store.settings;
      store.schemas = data.schemas ?? store.schemas;
      store.active_schema_id = data.active_schema_id ?? store.active_schema_id;
      return configPayload(store);
    }

    default:
      throw new Error(`mock backend: unhandled message ${String(msg.type)}`);
  }
}

// A HomeAssistant-shaped object whose WS connection talks to the in-memory
// store. A small delay mimics real latency so debounced saves behave naturally.
export function createMockHass(): HomeAssistant {
  const store = newStore();
  return {
    connection: {
      sendMessagePromise<T>(message: Msg): Promise<T> {
        return new Promise((resolve) => {
          setTimeout(() => resolve(handle(store, message) as T), 40);
        });
      },
    },
  };
}
