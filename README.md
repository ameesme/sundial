<img src="assets/github-banner-slim.png" alt="Sundial" />

> The easiest way to apply circadian lighting to your home with Home Assistant.

Sundial adapts the brightness and colour temperature of your lights across the
day. By default, all lights that you enable Sundial for follow the sun; but you 
can easily pin your lights to specific values using the 24-hour **timeline**.
Everything can be configured in a purpose-built panel that works just as well on
a phone as on a desktop.

[![Open Sundial in the Marketplace on your Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=ameesme&repository=sundial&category=integration)

[![GitHub release](https://img.shields.io/github/release/ameesme/sundial.svg)](https://github.com/ameesme/sundial/releases)
[![License](https://img.shields.io/github/license/ameesme/sundial.svg)](LICENSE)


## How it works
### Schemas
A schema covers all your lights and your sun configuration. In it, you can define
how your lights behave over a 24-hour window. Multiple schemas can be set up and be
switched through using an automation, for example to have softer lighting during the
weekend.

![The Sundial panel](assets/screenshot.png)


### Sun
The sun drives all lights by default: lights get brighter towards noon and
warmer towards the night. Sunrise and sunset come from your home's location automatically
using Home Assistant's configured location. You can tune the ranges, times, and 
how gradual the transitions are, or override the used location altogether.

#### Light sensor (optional)
Let measured natural light affect your lighting using a light sensor. When less light
comes in, because the curtains are closed or the sun is down, your lights dim along.
Choose the sensor where you choose your lights, under **Settings → Devices & Services
→ Sundial → Configure**. Without one, nothing about it shows up in the panel.

You then find it with the sun's settings in each schema, where you can turn it on or
off. **Strength** sets how much it matters. What counts as dark and bright is worked
out from an average day over the past 30 days, so it moves along with the seasons. That
needs at least a week of data; until then, or if you'd rather, set the range yourself.

It never changes colour temperature or hours you set yourself, and you can leave out
single lights. While it's active, the sun's row in the timeline shows its reading, and
the sun and every light it dims show their live level for the current hour. The rest of
the timeline and the preview show the schedule without the sensor.

### Lights
Each light is a row on the timeline. It follows the sun within its own
brightness and temperature range, which defaults to what the bulb supports.

#### Overrides
Tap an hour in the timeline and change its brightness, temperature, or RGB colour
to override it. With the tools below the timeline you can copy a value and draw it
over more hours. Sundial blends the values between hours.

#### Light groups
**Add the individual lights rather than a group.** A group reports itself as *on*
when any one member is on, so Sundial adapting it sends `light.turn_on` to the
whole group — switching on members you deliberately left off. Sundial does not
narrow the write to the members that look lit, because per-member state is not
reliable enough to decide who to skip: a Zigbee bulb lit by an earlier groupcast
often still reads as off, and skipping it would leave it stuck at yesterday's
values. Adding each light separately gives Sundial per-light state to work with,
and you keep per-light ranges and overrides. The panel flags a controlled entity
it can recognise as a group in the **Status** section.

## Other features
- Live **preview**: scrub through the day and optionally see your lights adapt as you 
  drag.
- **Manual Override**: changing a light by hand pauses Sundial for it, with an optional
  auto-reset that hands control back.
- **Per-light configurations**: change limits, temperature, color rendering or completely
  override a light's color on a per-hour basis.
- **Split commands**: supports lights that drop combined brightness + colour calls (e.g. IKEA),
  with a configurable delay.
- **Backup**: export and import the whole configuration as JSON.
- **Entities**: Master switch to toggle Sundial, as well as active-schema **select** entities
  to use in automations.

## Installation

**Marketplace** — open Sundial with the button below, install it and restart
Home Assistant.

[![Open Sundial in the Marketplace on your Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=ameesme&repository=sundial&category=integration)

**HACS**, for Home Assistant before 2026.11 — add
`https://github.com/ameesme/sundial` as a custom repository (category
*Integration*), install **Sundial**, restart Home Assistant.

**Manual** — copy `custom_components/sundial` into
`<config>/custom_components/` and restart.

Then: **Settings → Devices & Services → Add Integration → Sundial**, pick the
lights to control, and open **Sundial** in the sidebar. You can now configure your
schema.

## Exposed Services

- `sundial.apply` — have Sundial apply the scheduled values immediately
  (optionally per light, with `turn_on` to light up lights that are off).
- `sundial.set_manual_control` — pause or resume Sundial for given lights.

These need an admin user and return a response:

- `sundial.get_config`, `sundial.get_status`, `sundial.get_timeline` — read the
  configuration, what each light is doing, and the calculated hourly values.
- `sundial.save_schema` — create a schema or change only the fields you pass.
- `sundial.set_active_schema`, `sundial.delete_schema` — switch or remove one.
- `sundial.update_settings` — change instance-wide settings.

### Controlling Sundial from an agent

An agent connected through an MCP server that can call Home Assistant actions
with a response, such as [ha-mcp](https://github.com/homeassistant-ai/ha-mcp),
can use all of these. Start with `sundial.get_config` for the schema and light
IDs, then change something:

```yaml
action: sundial.save_schema
data:
  schema_id: default
  lights:
    light.desk:
      max_brightness: 70
```

Home Assistant's own MCP server only offers what is exposed to Assist. For that
one, wrap the action in a script and expose the script.

## Debug logging

When a light doesn't do what you expect, Sundial can log why. It is off by
default and uses Home Assistant's own switch, so there is nothing to configure
in the panel:

1. **Settings → Devices & Services → Sundial → ⋮ → Enable debug logging**.
2. Reproduce the problem (wait for an adaptation pass, or run `sundial.apply`).
3. Open the same menu and choose **Disable debug logging**. View the log under
   **Settings → System → Logs**, or download it if offered.

The log shows why lights were skipped, what Sundial sent to Home Assistant,
when manual control took over and when it is scheduled to reset.

To keep it on across restarts, set it in `configuration.yaml` instead:

```yaml
logger:
  logs:
    custom_components.sundial: debug
```

**Before sharing a log:** review it for light entity IDs and activity
timestamps. It may also contain entries from other integrations.

## Noteworthy files

| File             | Responsibility                                                 |
| ---------------- | -------------------------------------------------------------- |
| `engine.py`      | Math: sun curve, hourly anchors, cyclic interpolation.         |
| `coordinator.py` | Runtime: scheduling, applying values, override tracking.        |
| `interceptor.py` | Flags manual control from explicit `light.turn_on` calls.       |
| `models.py`      | JSON-serialisable dataclasses (schema, sun, lights, settings).  |
| `panel.py`       | Sidebar panel, static asset, WebSocket API.                     |
| `store.py`       | Persistence via HA's `Store` (`<config>/.storage/sundial`).     |

## Is it any good?
It's pretty good! I have been using Sundial intensively during its development
and it is now controlling all 40+ fixtures in my house reliably.

## Development

```bash
# Python: lint + pure-logic tests (no Home Assistant required)
ruff check .
python -m pytest

# Frontend (Lit + TypeScript, built with Vite)
cd frontend
npm install
npm run build   # type-check + bundle into custom_components/sundial/frontend/dist
npm run dev     # dev harness on :5173 — the real panel against a mock backend
```

The dev harness runs the full panel in a plain browser with fake lights and a
TypeScript port of the engine — no Home Assistant needed. Re-run
`npm run build` and commit the regenerated bundle whenever the frontend
changes; CI fails if the committed bundle is stale.

**Releasing** — bump `version` in `custom_components/sundial/manifest.json`,
commit, tag `vX.Y.Z`, push the tag. The release workflow validates the tag and
bundle, then publishes a zip.

## Special thanks
This project was inspired by and partially based on Bas Nijholt's incredible 
[Adaptive Lighting](https://github.com/basnijholt/adaptive-lighting) which I have
been using for a long time. I was looking for a more beginner-friendly solution
for some friends, and decided to build my own. Attribution is added to all files that can
be considered derivatives.

## LLM Disclaimer
This project was created with the help of Claude and careful manual testing.

## License
MIT
