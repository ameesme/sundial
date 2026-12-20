"""Light sensor handling in the coordinator, run when Home Assistant is installed."""

import asyncio
from datetime import timedelta
from types import SimpleNamespace
from unittest.mock import patch

import pytest


def test_darkness_dims_smoothly_and_recovers_when_the_sensor_drops_out(tmp_path):
    core = pytest.importorskip("homeassistant.core")
    import homeassistant.util.dt as dt_util

    from custom_components.sundial.const import CONF_LIGHT_SENSOR, CONF_LIGHTS
    from custom_components.sundial.coordinator import SundialCoordinator
    from custom_components.sundial.engine import DriveSignal
    from custom_components.sundial.models import LightConfig
    from custom_components.sundial.panel import status_payload
    from custom_components.sundial.store import SundialStore

    async def run():
        hass = core.HomeAssistant(str(tmp_path))
        entry = SimpleNamespace(
            options={}, data={CONF_LIGHTS: [], CONF_LIGHT_SENSOR: "sensor.studio"}
        )
        coordinator = SundialCoordinator(hass, entry, SundialStore(hass))
        sun = coordinator.data.active_schema.sun
        sun.light_sensor_strength = 60
        sun.light_sensor_min, sun.light_sensor_max = 0, 200
        coordinator.data.active_schema.lights["light.hall"] = LightConfig(
            use_light_sensor=False
        )
        drives = [DriveSignal(1.0, 1.0)] * 24
        now = dt_util.utcnow()

        def brightness(entity_id, seconds):
            moment = now + timedelta(seconds=seconds)
            return coordinator.compute_target(entity_id, moment, drives).brightness_pct

        assert brightness("light.desk", 0) == 100
        hass.states.async_set("sensor.studio", "0")
        assert brightness("light.desk", 1) == 40
        assert brightness("light.hall", 1) == 100
        assert coordinator.light_sensor_active
        sun.light_sensor_strength = 0
        assert not coordinator.light_sensor_active
        sun.light_sensor_strength = 60
        sun.light_sensor_enabled = False
        coordinator._ambient = None
        assert not coordinator.light_sensor_active
        assert brightness("light.desk", 1) == 100
        sun.light_sensor_enabled = True
        coordinator._ambient = None
        assert brightness("light.desk", 1) == 40

        hass.states.async_set("sensor.studio", "unavailable")
        assert 40 < brightness("light.desk", 11) < 60
        assert status_payload(hass, coordinator)["light_sensor"]["lux"] is None
        assert not coordinator.light_sensor_active
        coordinator._ambient = None
        assert brightness("light.desk", 5000) == 100

        hass.states.async_set("sensor.studio", "500")
        assert brightness("light.desk", 5010) == 100
        hass.states.async_set("sensor.studio", "0")
        assert 80 < brightness("light.desk", 5020) < 100
        assert brightness("light.desk", 10000) == 40

        # Cleared in the options, so the sensor from the initial setup must not return.
        entry.options = {CONF_LIGHTS: ["light.desk"]}
        await coordinator.async_update_entry()
        assert coordinator.light_sensor is None
        assert status_payload(hass, coordinator)["light_sensor"] is None
        assert brightness("light.desk", 10010) == 100
        await coordinator.async_unload()

    asyncio.run(run())


def test_range_is_learned_once_a_day_unless_overridden(tmp_path):
    core = pytest.importorskip("homeassistant.core")
    from homeassistant.components import recorder
    from homeassistant.components.recorder import statistics
    import homeassistant.util.dt as dt_util

    from custom_components.sundial.const import CONF_LIGHT_SENSOR, CONF_LIGHTS
    from custom_components.sundial.coordinator import SundialCoordinator
    from custom_components.sundial.store import SundialStore

    async def run():
        hass = core.HomeAssistant(str(tmp_path))
        hass.config.components.add("recorder")
        entry = SimpleNamespace(
            options={}, data={CONF_LIGHTS: [], CONF_LIGHT_SENSOR: "sensor.studio"}
        )
        coordinator = SundialCoordinator(hass, entry, SundialStore(hass))
        coordinator.settings.sun_latitude = 0.0
        coordinator.settings.sun_longitude = 0.0
        sun = coordinator.data.active_schema.sun
        calls = []

        def read(_hass, start, end, ids, *_args):
            calls.append((start, end))
            hours = int((end - start).total_seconds() // 3600)
            moments = [start + timedelta(hours=hour) for hour in range(hours)]
            rows = [
                {"start": m.timestamp(), "mean": 80.0 if 10 <= m.hour < 14 else 0.0}
                for m in moments
            ]
            return {next(iter(ids)): rows}

        async def execute(job, *args):
            return job(*args)

        instance = SimpleNamespace(async_add_executor_job=execute)
        now = dt_util.utcnow()
        with (
            patch.object(recorder, "get_instance", return_value=instance),
            patch.object(statistics, "statistics_during_period", read),
        ):
            assert coordinator.light_range(sun) is None
            await coordinator._update_auto_light_range(now)
            await coordinator._update_auto_light_range(now)
            assert coordinator.light_range(sun) == (0, 80)
            assert len(calls) == 1
            await coordinator._update_auto_light_range(now + timedelta(days=1))
            assert len(calls) == 2
            sun.light_sensor_max = 300
            assert coordinator.light_range(sun) == (0, 300)
            failing = patch.object(
                statistics, "statistics_during_period", side_effect=OSError
            )
            with failing:
                await coordinator._update_auto_light_range(now + timedelta(days=2))
            sun.light_sensor_max = None
            assert coordinator.light_range(sun) == (0, 80)

    asyncio.run(run())


def test_flow_links_and_clears_the_sensor():
    pytest.importorskip("homeassistant.core")
    from custom_components.sundial.config_flow import SundialOptionsFlow
    from custom_components.sundial.const import CONF_LIGHT_SENSOR, CONF_LIGHTS

    async def run():
        data = {CONF_LIGHTS: ["light.desk"], CONF_LIGHT_SENSOR: "sensor.studio"}
        flow = SundialOptionsFlow(SimpleNamespace(options={}, data=data))
        form = await flow.async_step_init()
        key = next(k for k in form["data_schema"].schema if k == CONF_LIGHT_SENSOR)
        assert key.description == {"suggested_value": "sensor.studio"}
        assert form["data_schema"](data) == data
        cleared = form["data_schema"]({CONF_LIGHTS: ["light.desk"]})
        assert cleared == {CONF_LIGHTS: ["light.desk"]}

    asyncio.run(run())
