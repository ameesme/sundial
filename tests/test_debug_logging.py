"""Coordinator smoke test, run when Home Assistant is installed."""

import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import patch

import pytest


def test_coordinator_debug_logging_does_not_change_light_calls(tmp_path, caplog):
    core = pytest.importorskip("homeassistant.core")
    from custom_components.sundial.const import CONF_LIGHTS
    from custom_components.sundial.coordinator import LightRuntime, SundialCoordinator
    from custom_components.sundial.engine import Target
    from custom_components.sundial.store import SundialStore

    async def run(level):
        hass = core.HomeAssistant(str(tmp_path))
        entity_id = "light.test"
        hass.states.async_set(entity_id, "on")
        calls = []

        async def record_call(call):
            calls.append(dict(call.data))

        hass.services.async_register("light", "turn_on", record_call)
        entry = SimpleNamespace(options={}, data={CONF_LIGHTS: [entity_id]})
        coordinator = SundialCoordinator(hass, entry, SundialStore(hass))
        coordinator._runtime[entity_id] = LightRuntime()

        with (
            caplog.at_level(level, logger="custom_components.sundial"),
            patch.object(coordinator, "compute_target", return_value=Target(42, None)),
        ):
            await coordinator.async_adapt_one(entity_id)
            coordinator.set_manual_control(entity_id, True)
            await coordinator.async_adapt_one(entity_id)
            await hass.async_block_till_done()
        return calls

    def sundial_messages():
        return [r.getMessage() for r in caplog.records if "sundial" in r.name]

    quiet_calls = asyncio.run(run(logging.INFO))
    assert not sundial_messages()
    debug_calls = asyncio.run(run(logging.DEBUG))
    assert debug_calls == quiet_calls
    assert len(debug_calls) == 1
    assert debug_calls[0]["brightness_pct"] == 42
    messages = sundial_messages()
    assert any("Calling light.turn_on" in message for message in messages)
    assert any("skipped, under manual control (service)" in msg for msg in messages)
