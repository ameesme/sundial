"""Config flow for Sundial.

By design this is intentionally tiny: the only things configured here are *which*
light/group entities to control and, optionally, a light sensor. Everything else
(schemas, curves, modes, timing) is edited in the web-ui panel.
"""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers import selector
import voluptuous as vol

from .const import CONF_LIGHT_SENSOR, CONF_LIGHTS, DOMAIN, PANEL_TITLE

_LIGHTS_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="light", multiple=True)
)
_LIGHT_SENSOR_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="sensor", device_class="illuminance")
)


def _entry_schema(lights: list[str], light_sensor: str | None) -> vol.Schema:
    # A suggested value, unlike a default, can be cleared.
    suggested = {"suggested_value": light_sensor}
    return vol.Schema(
        {
            vol.Required(CONF_LIGHTS, default=lights): _LIGHTS_SELECTOR,
            vol.Optional(
                CONF_LIGHT_SENSOR, description=suggested
            ): _LIGHT_SENSOR_SELECTOR,
        }
    )


class SundialConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the initial setup (entity selection only)."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")

        if user_input is not None:
            return self.async_create_entry(title=PANEL_TITLE, data=user_input)

        return self.async_show_form(
            step_id="user", data_schema=_entry_schema([], None)
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return SundialOptionsFlow(config_entry)


class SundialOptionsFlow(OptionsFlow):
    """Let the user change the lights and light sensor after setup."""

    def __init__(self, config_entry: ConfigEntry) -> None:
        self._entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        current = self._entry.options.get(CONF_LIGHTS) or self._entry.data.get(
            CONF_LIGHTS, []
        )
        sensor = (self._entry.options or self._entry.data).get(CONF_LIGHT_SENSOR)
        return self.async_show_form(
            step_id="init", data_schema=_entry_schema(current, sensor)
        )
