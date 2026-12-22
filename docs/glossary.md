# Glossary

Words you may meet in the SF Cards documentation. Back to the [README](../README.md) · [card reference](cards.md).

- **Entity** — one thing Home Assistant knows about: a lamp (`light.living_room`), a temperature sensor (`sensor.living_temperature`), a person… The visual editor lists them in drop-downs.
- **Area** — a room as defined in **Settings → Areas**. Cards such as *Room* and the automatic dashboard use them to find your devices.
- **Sensor** — an entity that measures something: a temperature, a power, a battery level.
- **Cover** — a shutter, blind, curtain, awning or garage door. **Scene** — a saved mood (several lights at once). **Preset** — a named heating setting such as eco or comfort. **Target temperature** (also *setpoint*) — the temperature you want.
- **Energy dashboard** — **Settings → Dashboards → Energy**, where you tell Home Assistant about your solar panels, grid meter and so on. Energy cards read it.
- **Power sensor / energy counter** — a *power* sensor says what is happening now, in **W** (the grid draws 850 W); an *energy* counter adds it up over time, in **kWh** (12.4 kWh today). The Energy dashboard of Home Assistant is built on energy counters; since 2025.12 it can hold the power sensors too. Live cards such as the energy flow need power sensors: see [Which sensors does a card need?](cards.md#which-sensors-does-a-card-need).
- **Helper** — a small value you create yourself, for the few cards that store a setting in one. To make a **Number** helper: **Settings → Devices & services → Helpers → Create helper → Number**, give it a name (for example *Living room target*, minimum 5, maximum 30), then, in the card's visual editor, open the room and choose the helper in its **Setpoint (input_number)** field. Set *Step* to 0.5 if your thermostat uses half degrees. One helper per room or per temperature. For the climate card it is optional: without a helper, the ± buttons set the thermostat itself.
- **Dashboard** and **card** — a dashboard is a page; a card is a block on that page. *SF · Home (automatic)* builds a whole dashboard; the other SF cards are blocks you add.
- **Visual editor / YAML** — every SF card can be set up by clicking in the visual editor. YAML is the same configuration written as text; the examples in this document use it only for reference.
- **Tile / popup** — a *tile* is a small summary square; tapping it can open a *popup* (a panel that slides up from the bottom of a phone).
- **Kiosk mode** — hiding Home Assistant's own top bar so a dashboard fills a wall tablet. See [`sf-ns-card`](cards.md#sf-ns-card).
- **Phone app / hard refresh** — the *Home Assistant app* is the official phone app. A *hard refresh* (Ctrl + Shift + R on a computer) makes the browser reload the cards after an update.
- **Marketplace** — Home Assistant's store for custom cards and integrations, built in since Home Assistant 2026.11. **HACS** is the same store as a separate add-on for older versions.
- **Resource** — the line that tells a dashboard to load a custom card's JavaScript file (**Settings → Dashboards → ⋮ → Resources**). The Marketplace adds it for you; a manual install needs it by hand (see the [README](../README.md#installation)).
- **Theme** — the colours of your whole Home Assistant. You choose it in your user profile. A theme you write yourself is a small text file in `/config/themes/`.
- **Device class** — what kind of thing an entity is (garage door, shutter, battery…). You can change it in the entity's settings.
- **Unavailable** — Home Assistant has lost contact with the device.
- **Statistics** — the long-term history Home Assistant keeps for meters and measurements. It is never deleted, unlike the detailed history (10 days by default).
