# Card reference

Every SF card has a **visual editor**: you can do almost everything by clicking (the few options that need YAML say so). The YAML on this page is for reference (and for copying a configuration); optional entities that you leave out are simply not displayed, and every entity id is a placeholder to replace with yours. New to Home Assistant? Start with [Which card do I need?](../README.md#which-card-do-i-need) and the [glossary](glossary.md) (entity, area, helper…).

## Which sensors does a card need?

Home Assistant keeps two different kinds of energy data, and mixing them up is the most common reason an energy card shows nothing:

| | **Power** (what is happening *now*) | **Energy** (what was used *over time*) |
|---|---|---|
| Unit | **W** or kW | **kWh** or Wh |
| Example | the grid draws 850 W | 12.4 kWh used today |
| Used by | [`sf-energy-flow-card`](#sf-energy-flow-card), [`sf-vehicles-card`](#sf-vehicles-card), [`sf-battery-card`](#sf-battery-card), [`sf-cycles-card`](#sf-cycles-card), [`sf-host-card`](#sf-host-card), [`sf-ns-card`](#sf-ns-card) | [`sf-report-card`](#sf-report-card), [`sf-ledger-card`](#sf-ledger-card) |

**The Energy dashboard of Home Assistant (Settings → Dashboards → Energy) is built on energy counters (kWh).** Since Home Assistant 2025.12 it can also hold the **power** sensor (W) of your grid, solar panels, battery and devices. If you filled those in, the [automatic dashboard](#automatic-dashboard) and the energy flow card added from the card picker use them. If not, or on an older version, you choose the power sensors yourself.

**How to find your power sensors.** Open **Tools → States** (called **Developer tools** in older versions; administrators only), type `power` in the *Filter entities* box and look at the unit in the attributes: a sensor in **W** (or kW) is a power sensor, a sensor in kWh or Wh is an energy counter. **Settings → Devices & services → Entities** (search `power`, open one to see its unit) shows the same list. Typical sources: your solar inverter's *AC power*, your electricity meter or clamp's *power* (for the energy flow card the grid value is positive when you import and negative when you export), a smart plug's *power*.

**Cards that arrive filled.** Added from the card picker, these cards already contain entities found in your home: room, welcome banner, weather, agenda, media, climate, controls, air, alert, camera, timeline, trend, radiators, assistant, robots and the energy report. The others (energy flow, vehicles, battery, ledger, target temperatures, device tiles, launcher, upkeep, appliance cycles, server monitor, health, wall tablet) need you to choose the sensors in the visual editor; until you do, the card says **Card to complete** and lists what is missing (see [It doesn't work?](../README.md#it-doesnt-work)).

**Limit: the sign of a power sensor is not guessed.** When the energy flow card is filled from your sensors it keeps the convention of the card: a positive grid power is power *taken from* the grid, a positive battery power is the battery *discharging*. If your sensors count the other way (for example a grid sensor that is negative when you import), check the picture after adding the card and flip the battery with `battery_invert: true`, or create a *Template* helper that changes the sign of the grid sensor.

**"N entities not found".** A line under a card names the entities it is set up with that Home Assistant does not have (a typo, a renamed or deleted entity, an example name copied from this page). It appears when every entity of the card is missing, or, while you edit the dashboard, when only some are. Fix it by checking the name in **Settings → Devices & services → Entities**, or by picking the entity again in the visual editor; in the climate card the − / + buttons are greyed out until the number they change exists.

## Cards by category

**Home and rooms**

| Card | What it is |
|---|---|
| [`sf-home-banner-card`](#sf-home-banner-card) | Welcome banner: clock, weather, electricity price (expensive / cheap hours + countdown), house mode, solar left, alerts, who is home |
| [`sf-room-card`](#sf-room-card) | one room from its Home Assistant area: temperature, presence, lights, covers, scenes, devices — tile, standard or large |
| [`sf-weather-card`](#sf-weather-card) | large clock, current weather, the next hours and days |
| [`sf-agenda-card`](#sf-agenda-card) | running timers, pinned reminders (waste collection…), next calendar events by day |
| [`sf-media-card`](#sf-media-card) | what is playing and the remote: artwork, progress, transport, volume, several players |
| [`sf-timeline-card`](#sf-timeline-card) | Latest state changes of the chosen entities, grouped by day, in plain words (read-only) |

**Energy**

| Card | What it is |
|---|---|
| [`sf-energy-flow-card`](#sf-energy-flow-card) | Solar, grid, battery and devices around a glowing centre, with live power |
| [`sf-report-card`](#sf-report-card) | energy report of the week / month / year: consumption, solar, autonomy, cost, who consumes, exportable image |
| [`sf-robots-card`](#sf-robots-card) | robot vacuums and lawn mowers: plain-words state, battery, supported buttons, two-tap mower start, rain lock, read-only mode |
| [`sf-ledger-card`](#sf-ledger-card) | Energy by device: consumption and cost per device and period |
| [`sf-battery-card`](#sf-battery-card) | Home battery: level, flow, estimated time, daily energy, mode — only shows what you configure |
| [`sf-vehicles-card`](#sf-vehicles-card) | EV(s) + shared charger, charge‑mode selector, energy flows |

**Heating and air**

| Card | What it is |
|---|---|
| [`sf-climate-card`](#sf-climate-card) | Room dials with target temperature, house mode, extra buttons |
| [`sf-radiators-card`](#sf-radiators-card) | Radiators: preset, setpoint, heating state and daily energy — works without a temperature probe |
| [`sf-setpoints-card`](#sf-setpoints-card) | Target temperatures table: one value per room and program (day / night); tap a value to edit |
| [`sf-air-card`](#sf-air-card) | "should I open the windows?" — one verdict per room, window sensors, best hour of the next 12 |

**Controls and security**

| Card | What it is |
|---|---|
| [`sf-controls-card`](#sf-controls-card) | Grouped controls: lights, dimmers, covers, vacuum, scripts, sensors |
| [`sf-alert-card`](#sf-alert-card) | Full‑frame red alert: water leaks, doorbell, alarm, power cut |
| [`sf-camera-card`](#sf-camera-card) | Several cameras side by side, with a motion / person marker |

**Maintenance and system**

| Card | What it is |
|---|---|
| [`sf-cells-card`](#sf-cells-card) | Device batteries: the weakest sensor and remote batteries first, found automatically |
| [`sf-upkeep-card`](#sf-upkeep-card) | maintenance forecast: filters, brushes, bulbs, service dates — learns the wear rate, one-tap reset |
| [`sf-cycles-card`](#sf-cycles-card) | appliance cycles from a power plug: live progress, time left, cost, last 7 days |
| [`sf-automations-card`](#sf-automations-card) | health of your automations: broken, failing, silent, disabled, running, 24 h pulse (read-only) |
| [`sf-health-card`](#sf-health-card) | Health checks: one overall verdict from the checks you define, problems listed by importance |
| [`sf-host-card`](#sf-host-card) | Server monitor: CPU / GPU / memory gauges, disk bars, live network curve, power draw (read-only) |
| [`sf-assistant-card`](#sf-assistant-card) | State of an assistant: phase, last request, action, result, reply — works out of the box with Assist satellites (read-only) |
| [`sf-machines-card`](#sf-machines-card) | Device tiles: a value with warning thresholds, on/off, toggles with timers |

**Phones and wall tablets**

| Card | What it is |
|---|---|
| [`sf-launcher-card`](#sf-launcher-card) | Small tiles that each open a card (SF, standard Home Assistant or custom) in a popup — made for phones |
| [`sf-ns-card`](#sf-ns-card) | **Wall tablet screen** — full-screen dashboard for wall panels and tablets (square, landscape or portrait — NSPanel 480×320, Pro 480×480, 1334×750…): morning / day / evening / night modes, kiosk mode |

**Graphs**

| Card | What it is |
|---|---|
| [`sf-trend-card`](#sf-trend-card) | Trend graph: history curves (read-only), range buttons, several sensors on one chart or one line each, hover / touch readout |

> **Friendly names (1.13).** Four cards were renamed with plainer names: `sf-reactor-card` → `sf-energy-flow-card`, `sf-hangar-card` → `sf-vehicles-card`, `sf-bridge-card` → `sf-home-banner-card`, `sf-console-card` → `sf-controls-card`. **The original names keep working forever** (same card, same options, same editor); the card picker and this documentation just use the new ones.

### Automatic dashboard

**A whole dashboard without placing a single card.** Go to **Settings → Dashboards → Add dashboard** and pick **SF · Home (automatic)** in the list. That is all.

The same thing by hand (to add options): create a dashboard *from scratch*, open it, then **Edit → ⋮ → Raw configuration editor** and replace everything with:

```yaml
strategy:
  type: custom:sf-home
```

Home Assistant then asks SF Cards for the dashboard every time it is opened, so it always matches the house. The main options below can also be set by clicking: open the dashboard, then **✎ Edit**.


| View | What it shows | Built from |
|---|---|---|
| **Home** | Welcome banner, one tile per room (tap = the room in a popup), weather and clock, agenda, media, water leaks | areas, `person`, `weather`, `calendar`, `media_player`, moisture sensors |
| **Rooms** | Every room in full: temperature, presence, lights, covers, scenes | each area |
| **Climate** | Thermostats and the "should I open the windows?" verdict | `climate` entities, rooms with temperature + humidity |
| **Energy** | The energy report and the live flow | your **Energy dashboard** settings; the live flow needs its power sensors (Home Assistant 2025.12), or yours given in `energy:` |
| **Security** | Cameras and the log of doors, windows, locks and alarm | `camera`, opening sensors, `lock`, `alarm_control_panel` |
| **System** | Sensor batteries and the health of your automations | found automatically |

Two more views are **available on request** (they are not in the default list, so an existing dashboard does not change). To turn them on, build the dashboard the manual way: **Settings → Dashboards → Add dashboard → New dashboard from scratch**, open it, then **✎ Edit → ⋮ → Raw configuration editor**, select all the text, delete it, paste the block below and **Save**. (Do not use *Take control* on a dashboard made from the list: it would freeze it.) It keeps following your house.

```yaml
strategy:
  type: custom:sf-home
  views: [home, rooms, lights, covers, climate, energy, security, system]
```

Remove a name from `views` to hide that view.

| View | What it shows | Built from |
|---|---|---|
| **Lights** | Every light by room (a dimmer for the dimmable ones, a switch for the others) and an "All off" button that asks for confirmation | `light` entities (light groups are left out, they would double their members) |
| **Covers** | Every shutter, blind, curtain, shade, awning and window by room, with "Open all" and "Close all" (both ask for confirmation) | `cover` entities. A cover with no device class is listed unless its id or name says garage, gate or door (and a garage door, gate or door class is never listed). **The bulk buttons only act on shutters, blinds, curtains, shades and awnings that support the service**: never on a window, never on a cover with no device class, never on a garage door or a gate |

<img src="../assets/anim/auto-lights.gif" alt="The Lights view: press All off, the tile asks to confirm, press again and every light goes off" width="440"> <img src="../assets/anim/auto-covers.gif" alt="The Covers view: press Close all, confirm, and every shutter closes (the garage door is not listed)" width="440">

Press a bulk button once and it asks for confirmation; press it again to run it. You can try both views in the [live demo](https://khrom06.github.io/SF-Cards/) (section "automatic dashboard").

If your Home Assistant has **floors** (and you do not use `areas`), the rooms are ordered by floor (lowest level first, then the order Home Assistant gives), the Rooms view gets a full-width title per floor ("Other rooms" for rooms without a floor) and the Lights and Covers groups are named "Floor · Room". Rooms you list in `areas` keep the order you chose, without floor titles. The Lights and Covers views list at most 150 devices; the "All off", "Open all" and "Close all" buttons act on every eligible device of the selected rooms, including any beyond the 150 listed. Without `areas`, a device with no area (or whose area was deleted) is listed under "No area"; with `areas`, only the rooms you chose are used.

A view with nothing to show is left out. Hidden, diagnostic and configuration entities are ignored. Everything is optional:

```yaml
strategy:
  type: custom:sf-home
  areas: [living_room, kitchen, bedroom]     # only these areas, in this order (ids or names)
  exclude_areas: [garage]                    # …or everything except these
  exclude: [light.all_lights]                # entities to leave out everywhere
  views: [home, rooms, lights, covers, climate, energy]   # which views, in which order (lights and covers are opt-in)
  weather: weather.home                      # default: the first weather entity
  theme: auto                                # dark | light | auto — passed to every card
  look: calm                                 # see "Look and accent"
  accent: amber
  motion: "off"                              # no animation
  energy: { grid: sensor.grid_power, solar: sensor.solar_power }     # live powers (W) of the energy flow card. Default: the power sensors of your Energy dashboard; `energy: false` = no live flow
  report: { grid: sensor.grid_kwh, solar: sensor.solar_kwh, export: sensor.export_kwh, cost: sensor.grid_cost }   # default: Energy dashboard settings
  home_cards:                                # your own cards, added to the home view
    - type: custom:sf-vehicles-card
      cars: [{ name: Car, soc: sensor.car_battery }]
  family: true                               # add the other SF cards you installed (see below)
  extra_views:                               # your own views, after the generated ones
    - title: Garden
      cards: []
```

**Other SF cards, on request.** With `family: true`, if you also installed cards of [the SF family](../README.md#the-sf-family), the automatic dashboard puts them where they fit: SF Heartbeat (silent sensors) and SF Copilot (automations to propose) in the System view, SF Trace (who opened, locked or armed it) in the Security view, SF Horizon in the Energy view when a solar forecast sensor exists, one SF Controls fan card per fan and its to-do card on the Home view. Off by default, so an existing automatic dashboard never changes by itself when you install one of them.

To go further than the options allow, use **⋮ → Take control**: Home Assistant turns the generated dashboard into a normal, editable one (it then stops following the house).

### sf-room-card

<img src="../assets/anim/room.webp" alt="Room card, animated" width="390">

<img src="../assets/room.png" alt="Room card: compact, standard and large sizes" width="780">

**One room at a glance and under the finger.** Give it a Home Assistant **area** and it finds everything itself — the temperature and humidity sensors (the ones set on the area first), CO₂, presence, thermostat, lights, covers, window sensors, media player — skipping hidden and diagnostic entities. Whatever you set by hand wins; `exclude` removes an entity; an empty list (`lights: []`) hides a block.

Three sizes, chosen from the width the dashboard gives the card (or forced with `size`):

- **compact** — a tile: temperature, humidity, presence, and what is on ("2 lights · media on · 1 open"). Tapping it opens the standard card in a popup (made for phones), or goes to a page with `navigate`.
- **standard** — a dial with the target temperature, humidity / CO₂ / heating / power, one button per light, covers with open / stop / close, your scenes and an "all off" button for the lights of the room.
- **large** — adds the temperature curve (24 h by default, min / max and target) and the devices of the room, each one opening its Home Assistant dialog.

```yaml
type: custom:sf-room-card
area: living_room               # fills everything below that is not set
# name: Living room             icon: mdi:sofa
# size: auto                    # auto | compact | standard | large
# temperature: sensor.living_temperature      humidity: sensor.living_humidity
# co2: sensor.living_co2        power: sensor.living_power
# occupancy: binary_sensor.living_presence    climate: climate.living     media: media_player.living
# lights: [light.ceiling, light.floor_lamp]   covers: [cover.shutters]    windows: [binary_sensor.window]
# exclude: [light.all_lights]
# all_off: true                 # "all off" button (false to hide it)
# history: 24                   # hours of the temperature curve, large size (0 = none)
# tap: popup                    # compact tile: popup | none          navigate: /lovelace/living
actions:
  - { name: Movie, icon: mdi:movie-open, entity: scene.movie }
  - { name: Vacuum, icon: mdi:robot-vacuum, service: vacuum.start, data: { entity_id: vacuum.robot }, confirm: "Start?" }
# devices:                      # rows of the large size (default: found in the area)
#   - { entity: switch.tv, name: Television, icon: mdi:television }
```

**Garage doors, gates and doors are never picked up from the area** (the same rule as the automatic dashboard), so a stray tap cannot open one. If you list such a cover yourself in `covers:`, it still works, but opening or closing it asks for a second press.

Without an area the card works with the entities you list. In a sections view, `grid_options: { columns: 6 }` puts two tiles side by side.

### sf-media-card

<img src="../assets/anim/media.webp" alt="Media card, animated" width="460">

**What is playing, and the remote.** Artwork, title, artist and album, a progress bar that moves on its own, previous / play-pause / next, volume and mute. Only the buttons your player supports are drawn. With several players, the one that plays is shown and the others are one tap away.

```yaml
type: custom:sf-media-card
title: Music
entity: media_player.living_room                 # one player…
entities: [media_player.kitchen, media_player.tv]   # …or several (chips to switch)
# artwork: true      volume: true
```

Artwork is only loaded from Home Assistant itself or an `http(s)` address; tapping it opens the player's dialog (sources, grouping…).

### sf-weather-card

<img src="../assets/anim/weather.webp" alt="Weather and clock card, animated" width="460">

**The weather with the time.** A large clock and the date, the current conditions (temperature, humidity, wind, feels-like, today's high and low), then the next hours with the rain risk and the next days. It uses the forecasts Home Assistant already has for your weather entity; the number of hours and days follows the width of the card.

```yaml
type: custom:sf-weather-card
weather: weather.home
# temperature: sensor.outdoor_temperature   # your own outdoor sensor instead of the weather entity's value
# clock: true
# forecast: both        # both | hourly | daily | none
# hours: 8              days: 5
# frost_below: 0        # always in °C, even if your home uses °F: "Frost expected" when the next 14 hours go down to this (0 by default)
```

**Feels like** is the value your weather entity gives; when it gives none, the card computes it (Steadman apparent temperature) from the temperature, humidity and wind. **Winter line:** *Frost expected* (amber) when the next 14 hours reach `frost_below`, and *Risk of black ice* when it is 1 °C or less now and raining or sleeting.

### sf-agenda-card

<img src="../assets/anim/agenda.webp" alt="Agenda card, animated" width="420">

**What is coming.** Running timers with a live countdown, pinned reminders, and the next events of your calendars grouped by day (today, tomorrow, then the weekday), with the one in progress highlighted.

```yaml
type: custom:sf-agenda-card
title: Agenda
days: 7                   # days ahead
max: 8                    # events listed
timers: [timer.oven, timer.laundry]
calendars:
  - calendar.family
  - calendar.work
  - entity: calendar.waste_collection
    name: Bins
    icon: mdi:trash-can
    color: var(--sf-green)
    pin: true             # its next event becomes a chip on top: "Yellow bin · Tomorrow"
```

`pin: true` is made for waste-collection and school calendars: the next event is always visible and glows the day before. Read-only.

### sf-report-card

<img src="../assets/anim/report.webp" alt="Energy report card, animated: week, previous week, month, year" width="560">

**"How was the week?"** The energy report in plain words: consumption, solar used, autonomy and cost, each **compared with the period before**; one bar per day split into solar and grid, the heaviest day highlighted; who consumes; three facts worth knowing; and **an image of the report** (1080 × 1350, in the colours of your theme) to keep or send: on a phone or a tablet (touch screen) the button opens the system **share sheet** (messages, mail…); on a computer it downloads the PNG, as before. Week (7 days), month (30 days) or year (12 months), with a button to go back in time.

It reads the **long-term statistics** Home Assistant already keeps for energy counters (the same sensors as the Energy dashboard): nothing to install, and years of history are available at once.

```yaml
type: custom:sf-report-card
grid: sensor.grid_import_energy          # kWh counter: energy taken from the grid
solar: sensor.solar_production_energy    # kWh counter: solar production…
export: sensor.grid_export_energy        # …minus what went back to the grid = solar used by the home
# (if you have a "self-consumed solar" counter, give it as `solar` and leave `export` out)
cost: sensor.grid_import_cost            # money counter (optional)…
# price: 0.21                            # …or one price per kWh (number or entity). One meter but two prices? Use a cost counter (`cost:`) instead
# monthly_fee: 12.50                     # the fixed part of your bill, per month: added to the cost, day by day
# battery_in: sensor.battery_charged     # home battery: kWh counters of what it was charged with…
# battery_out: sensor.battery_given_back # …and of what it gave back. Give both: the consumption of the home is then right
# Two meters (for example one for the cheap hours, one for the rest)? List both, and their prices in the same order:   grid: [sensor.meter_cheap, sensor.meter_normal]   price: [0.14, 0.17]
# A meter that only has statistics ("tibber:energy_consumption") works too. When a meter has no statistics, the card names it and shows no cost.
# currency: "€"
# period: week                           # week | month | year (the buttons switch)
devices:
  - { name: Car, entity: sensor.car_charger_energy }
  - { name: Heating, entity: sensor.heat_pump_energy }
```

Without solar the card shows consumption and cost only. The automatic dashboard fills this card from your Energy dashboard settings.

### sf-robots-card

**"What is my robot doing, and can I send it home?"** One card for your robot vacuums and lawn mowers. Each robot shows what it is doing, for example *Cleaning · 42 %*, *Mowing*, *Paused* or *Charging*, and its battery. You get one big button: *Start*, *Pause*, *Resume* or *Return to base*. A button that cannot be used (for example when it rains) is greyed, and one short sentence tells you why. A lawn mower always asks you twice before it starts.

> **Not a safety device.** This card sends the same commands as any other button in Home Assistant, and a command can fail. It cannot see children, pets or the weather. The real emergency stop of a lawn mower is the physical stop button on the machine.

<table align="center">
<tr>
<td align="center" valign="top"><img src="../assets/anim/robots-overview.gif" alt="Robots card: a vacuum cleaning at 42 %, heading back to base, then charging; another vacuum and a mower waiting at base" width="300"><br><sub><b>Plain words and battery.</b> A vacuum cleans, heads back, then charges.</sub></td>
<td align="center" valign="top"><img src="../assets/anim/robots-mower-confirm.gif" alt="Robots card: the mower's Start asks to be pressed a second time, with an amber confirmation, a countdown and a Cancel button, then it mows" width="300"><br><sub><b>Tap Start twice.</b> A mower never starts with one tap. You can cancel.</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="../assets/anim/robots-rain.gif" alt="Robots card: rain blocks the mower's Start; a mower already mowing shows It's raining with Return to base first" width="300"><br><sub><b>Rain protection.</b> When it rains the mower cannot start, and a working mower is offered "Return to base".</sub></td>
<td align="center" valign="top"><img src="../assets/anim/robots-error-readonly.gif" alt="Robots card: a vacuum in error shows its cause and a Details button; read-only mode shows a badge and greyed buttons" width="300"><br><sub><b>Errors and read-only.</b> A robot in trouble shows the cause in red. Read-only mode turns every button off.</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="../assets/anim/robots-map.gif" alt="Robots card: the Details panel shows the map of a vacuum and of a lawn mower" width="300"><br><sub><b>Optional map.</b> Tap <i>More</i>: the details panel opens with the robot's map.</sub></td>
<td></td>
</tr>
</table>

**Set it up**

1. **Install SF Cards first.** If you have not done it yet, follow [Installation](../README.md#installation) (about two minutes). This card is part of it.
2. **Add the card.** On your dashboard press the pencil (**Edit dashboard**), then **+ Add card**, and search for **SF · Robots**. When you add it from this list, it already shows the vacuums and lawn mowers that Home Assistant knows.
3. **Add your robots.** In the card editor, press the big **Detect my robots** button. Tick the robots you want and press **Add selected**. You can give each robot a name; if you leave it empty, the card uses the name Home Assistant gives the device. No code is needed.
4. **Or write it in YAML (optional).** Open the card editor, press the three dots menu (⋮) and choose **Show code editor**. Paste the example below, then **replace the example entity IDs with yours**. To find an entity ID, go to **Settings → Devices & services → Entities**, search for "vacuum" or "mower", and copy the **Entity ID** column (for example `vacuum.my_robot`). In the editor your robots can also be written as names only (`robots: [vacuum.living_room, lawn_mower.garden]`); the editor saves them in the longer form.

   ```yaml
   type: custom:sf-robots-card
   robots:
     - { entity: vacuum.living_room, name: Living room, battery: sensor.living_room_vacuum_battery, map: camera.living_room_vacuum_map }
     - { entity: vacuum.upstairs, name: Upstairs, icon: mdi:robot-vacuum-variant }
     - { entity: lawn_mower.garden, name: Garden mower, battery: sensor.garden_mower_battery }
   rain: weather.home                # optional: a weather entity or a rain sensor
   # returning_alert: 30             # minutes of "heading back" before the line turns amber (default 30, 0 = never)
   # low_battery: 15                 # below this %, an idle robot says "Low battery" (default 15)
   # read_only: true                 # buttons turned off (see step 7)
   ```

5. **Add a map (optional).** Not every robot has a map in Home Assistant. To check, go to **Settings → Devices & services**, open your robot, and look for an item called *Camera* or *Image*. If you find one, pick it in the robot's **Map** field in the editor, or write `map: camera.living_room_vacuum_map` in YAML (use your own entity ID). To see the map, tap **More** on the robot: the **Details** panel opens by itself and shows the map, with a short "Updated ..." line. The map is only a picture: you cannot tap it, and it cannot send commands. If the map cannot be loaded, nothing is shown. If the `map` is not a camera or an image, an orange warning appears. *Detect my robots* fills the map for you when it finds exactly one for that robot, and tells you so; check that it is the right one.
6. **Rain protection (lawn mowers).** In the editor, open **Advanced settings** and pick a **weather** entity (for example `weather.home`) or a rain sensor. The mower will not start while the weather is rain, storm, snow or hail. Cloud, fog and wind do not block it. You cannot force a start. If the weather is unknown, the card says *Weather unavailable* and the mower can still start, after two taps. If the entity you gave is not a weather entity or a rain sensor, an orange warning appears, and the mower is **not** protected. Vacuums ignore rain.
7. **Read-only mode (optional).** For a wall tablet or a demo: in **Advanced settings**, turn on **Read-only**, or write `read_only: true` in YAML. The card shows a *Read-only* badge, every button is greyed, and nothing can be sent. If the value is not a clear "false", the card stays read-only to be safe.

**How it behaves**

- **Layout.** Up to 12 robots. With 1 to 4 robots, or on a narrow card, each robot has its own line: tap **More** for the other buttons and the details panel. With 5 or more robots, you get a row of small name tabs (name, state, battery); tap one to see its buttons below. Problems come first, then robots at work. If you have both vacuums and mowers, they are grouped under *Indoor* and *Garden*. The robot you picked stays selected while the page is open (it is forgotten when you reload).
- **Colours** (always with words too): green = working, cyan = heading back, amber = needs attention, red = problem, grey = at rest or offline. Charging is never green. A robot that has been heading back for more than `returning_alert` minutes turns amber.
- **A mower never starts with one tap.** *Start* and *Resume* turn amber and ask you to **tap again** within 4 seconds. A *Cancel* button and a countdown are shown, with the mower's name. Two taps that come too fast, or a key held down, do not count. If the mower or the weather changes while you wait, the question is cancelled. *Pause* and *Return to base* work with one tap. Mowers have no *Stop* button (Home Assistant does not offer one for mowers); vacuums have *Stop*.
- **When it rains while mowing.** The card shows *It's raining* and puts *Return to base* first. It never sends anything by itself.
- **Errors.** The card shows the robot's own message in red (*Problem: ...*), or *Needs help* with a hint to open the robot's app. The only button is **Details**, which opens the robot's page in Home Assistant. There is no *Start* while a robot is in error.
- **Battery.** The battery sensor you chose, otherwise the level the robot reports itself, otherwise "—". *Low battery* only appears for a robot that is idle and not on its base.
- **After a tap** the line shows *Sending...* next to the real state, and the pressed button is greyed. If the robot has not reacted a few seconds later, a calm orange message says it has not answered yet. The card never shows a false success.
- **Done.** After a robot comes back to its base, the card says *Done* for one hour. It only knows this if the page was open when the robot came home.
- **Robot texts.** A fan speed such as "Turbo", an error message or an unusual state is shown exactly as the robot reports it, in the robot's own language.

Not in this card yet: rooms and zones, spare-part wear (brushes, filters), the next scheduled run, and a nice error text for every brand.

### sf-home-banner-card

<img src="../assets/anim/bridge.webp" alt="Home banner card" width="780">

```yaml
type: custom:sf-home-banner-card
weather: weather.home
outdoor: sensor.outdoor_temperature
price: sensor.electricity_price_now        # €/kWh — decides peak vs off-peak
hc_price: input_number.offpeak_price       # only used when no hc_windows are set: price == hc_price means off-peak
hc_windows:                                # off-peak hours — as many ranges as your contract has (2, 3…); they decide peak / off-peak and the countdown
  - { start: "00:56", end: "06:56" }
  - { start: "14:26", end: "16:26" }
mode: input_select.house_mode
solar_left: sensor.solar_energy_remaining_today
internet: binary_sensor.internet
power_in: sensor.ups_input_voltage         # alert below 200 V
leaks: [binary_sensor.leak_kitchen, binary_sensor.leak_bathroom]
doors: [binary_sensor.door_front, binary_sensor.door_garage]
people:                                    # optional presence row
  - { name: Alice, entity: person.alice, color: "#00e5ff" }
footer: "text"                             # optional text on the right of the presence row
# legacy off-peak syntax, only read when hc_windows is empty: hc_start: "22:00" / hc_end: "06:00"
home_states: [home]                        # states counted as "home" — add your custom zone name if it is smaller than the Home zone
checks:                                    # optional extra checks, up to 60 — same keys as the health card (`group` is ignored here)
  - name: Freezer
    entity: sensor.freezer_temperature
    max: -15                               # above = anomaly (min: below = anomaly)
    severity: critical                     # warning (default) | critical
  - name: Garden sensor
    entity: sensor.garden_temperature
    stale: 60                              # state not updated for 60 min = anomaly
```

<img src="../assets/anim/banner-checks.gif" alt="Home banner card: all normal with the checks it verified, a freezer too warm in red, a solar inverter fault and a silent garden sensor in amber, then many problems with the rest behind a button" width="780">

**Additional checks.** Besides leaks, doors, internet and mains voltage, the banner can watch anything you list under `checks`, or in the visual editor under **Additional checks** (no YAML needed). A check is an entity plus at least one rule: its normal states (`ok`) or abnormal states (`bad`), a minimum or maximum value (`min`, `max`), or the longest time without a state update (`stale`, in minutes). Each problem is a chip "name · reason", red (`severity: critical`) before amber; after six chips, a "+N" button reveals the others. Selecting a chip opens its entity when it has one.

- The verdicts are computed [like in the health card](#sf-health-card), but the banner is stricter about what it accepts, because green must mean "checked". These are amber, never counted as OK: an entry without a valid entity ("Entry to fix in the editor"), a check without any rule ("no rule"), a `min`, `max` or `stale` that is not a number, a `min` above `max` or a `stale` of 0 ("to fix"; a list there reads "Entry to fix in the editor"), a `min` / `max` on a state that is not a number, unless that state is listed in `ok` (it then stays green and `min` / `max` are not applied to it) ("state: …"), and the checks after the 60th ("Checks not evaluated").
- An entity that is missing, unavailable or unknown reads "no data", at the severity of its check.
- In the banner, `ok` and `bad` ignore spaces and case, read YAML `true` / `false` as `on` / `off` too, and compare numbers as numbers (`1` = `1.0`). A single text with commas (`ok: "on, wet"`) also matches each of its parts, while the items of a list are never split; a decimal comma (`ok: "4,5"`) is not split and is a check to fix ("to fix: ok 4,5"); a text of only commas and spaces is no rule. `ok` lists **all** the normal states: with `ok`, any state that is not listed is a problem, numbers included.
- `stale` looks at when Home Assistant last **updated the state**. A sensor that keeps reporting exactly the same value may not update it: choose a duration longer than its value can stay the same (a door contact may rest for days).
- Doors, leaks and internet: `doors` read `on`, `open`, `opening`, `closing`, `opened`, `ajar`, `tilted` as open and `off`, `closed` as closed; `leaks` read `on`, `wet`, `leak`, `detected` as a leak and `off`, `dry` as dry; `internet` reads `off`, `not_home`, `disconnected`, `down`, `offline` as down and `on`, `home`, `connected`, `up`, `online` as up (any case). Another state is amber and shown as it is ("Back door · state: locked"): for such an entity, use `checks` with your own normal states.
- "All normal" lists only what is configured and was checked. With nothing to check, the banner shows a neutral "No check configured" (also on the automatic dashboard of a home without leak sensor).

### sf-energy-flow-card

<img src="../assets/anim/reactor.webp" alt="Energy flow card" width="780">

**Live power of solar, grid, battery and devices.**

> **What it needs: power sensors in W, not the Energy dashboard.** This card shows what is happening *now*, so it reads **power** sensors (unit **W** or kW). An **energy** counter in kWh does not work here. Added from the card picker, the card fills itself with the power sensors of your Energy dashboard if you gave some there (Home Assistant 2025.12 and later); otherwise you pick your sensors yourself (at least one of solar, grid, battery or a device). Not sure which sensors are yours? See [How to find your power sensors](#which-sensors-does-a-card-need). Want the *week* or *month* instead? That is the [energy report](#sf-report-card).

```yaml
type: custom:sf-energy-flow-card
solar: sensor.solar_power            # W
grid: sensor.grid_power            # positive = import, negative = export
battery_power: sensor.battery_power  # optional, W — positive = discharging (battery_invert: true to flip)
battery_soc: sensor.battery_level    # optional, %
battery_from_grid: sensor.battery_grid_power  # optional, W taken from the grid to charge the battery (otherwise estimated)
# several batteries: batteries: [{ soc: sensor.a_level, power: sensor.a_power, capacity_kwh: 10 }, { … }]
fossil: sensor.grid_fossil_percent # optional
price: sensor.electricity_price_now
hide_idle: true                    # hide devices below idle_w (default 20 W)
max_devices: 8                     # keep the biggest consumers beyond this
devices:
  - { name: EV charger, entity: sensor.ev_power,   icon: "mdi:car-electric",   color: "#2bff88" }
  - { name: Heat pump,  entity: sensor.hp_power,   icon: "mdi:heat-pump",      color: "#4fc3f7" }
  - { name: Boiler,     entity: sensor.boiler_pwr, icon: "mdi:water-boiler",   color: "#ff7043" }
```

No solar panels? Leave `solar` out: the solar node, the flow and the "solar autonomy" figure disappear. The same goes for the footer figures (`fossil`, `price`), the home banner's "solar left" / house mode, the vehicles card's flows and the energy-by-device card's solar share: **anything you don't configure is not displayed**.

The layout adapts to the number of visible devices and to the width: up to three columns on a wide card, a grid under the core on a phone.

### sf-climate-card

<img src="../assets/anim/climate.webp" alt="Climate card" width="640">

```yaml
type: custom:sf-climate-card
mode: input_select.house_mode              # optional house-mode selector
min: 15                                    # dial range, in your own unit (default 15 – 30 °C, or 60 – 86 °F)
max: 30
rooms:
  - name: Living room
    icon: mdi:sofa
    climate: climate.living_room
    temp: sensor.living_room_temperature   # optional (falls back to the climate entity)
    hum: sensor.living_room_humidity
    target: input_number.living_room_target # optional: the ± buttons change this helper; without it, they set the thermostat itself
    regul: input_boolean.living_room_auto   # optional "auto regulation" flag
    window: binary_sensor.living_room_window
extras:
  - { label: Solar boost, entity: input_boolean.solar_boost, icon: "mdi:solar-power" }
  - label: Towel dryer
    entity: script.towel_dryer_45
    timer: timer.towel_dryer       # shows the remaining time, a tap stops it
    stop: [script.towel_dryer_45, switch.towel_dryer]
# switch_script: script.my_room_toggle   # optional; default = climate.turn_on / turn_off
```

### sf-controls-card

<img src="../assets/anim/console.webp" alt="Button panel card" width="640">

**A panel of buttons you choose and group yourself** — lights, dimmers, shutters, scripts, the vacuum, a few sensors. In this documentation it is called the **button panel card** (`sf-controls-card`; in the card picker it is labelled *SF · Button panel*; its original name `sf-console-card` still works).

> **Not the same as the *SF Controls* repository.** [SF Controls](https://github.com/khrom06/SF-Controls) is a separate download from [the SF family](../README.md#the-sf-family) that adds three other cards: a fan card, a bar gauge card and a to-do card. The button panel card described here is part of **SF Cards** itself. For lights room by room, use the [room card](#sf-room-card) or the *Lights* view of the [automatic dashboard](#automatic-dashboard).

```yaml
type: custom:sf-controls-card
title: Controls
groups:
  - title: Lighting
    icon: mdi:lightbulb-group
    items:
      - { kind: dimmer, entity: light.living_room, label: Living room }   # toggle + brightness ±10 %
      - { kind: toggle, entity: switch.desk_lamp, label: Desk, icon: "mdi:desk-lamp" }
      - { kind: christmas, entity: switch.tree, label: Lights }   # a toggle that blinks like fairy lights while it is on (visual only)
      - { kind: action, label: Cosy, icon: "mdi:weather-night", service: scene.turn_on, data: { entity_id: scene.cosy } }
  - title: Home
    items:
      - { kind: cover, entity: cover.shutters, label: Shutters }
      - { kind: vacuum, entity: vacuum.robot, battery: sensor.robot_battery, label: Robot,
          shortcuts: [{ label: Kitchen, entity: button.robot_kitchen, icon: "mdi:countertop" }] }
      - { kind: sensor, entity: sensor.pm25, label: PM2.5, unit: "µg/m³" }
```

Item kinds: `toggle`, `christmas`, `dimmer`, `action`, `sensor`, `cover`, `vacuum`, `stepper`, `select`.

Press options, like Home Assistant's own tiles:

- `hold_action: more-info` (on `toggle`, `christmas` and `dimmer`): a long press (about half a second), a right click or the keyboard's context-menu key opens the entity's own page (brightness, colour, history…). A normal tap still does what it did, and the click that ends a long press does not. On a `dimmer` the long press goes on the bulb icon; the name still opens the page and the − / + buttons keep working.
- `hold_action: navigate` with `navigation_path: /lovelace/0`: the long press opens that dashboard page instead.
- `tap_action: more-info` or `navigate` (on `toggle` and `christmas`): a normal tap opens the entity's page, or the dashboard page, instead of switching it.
- `navigation_path` must start with a single `/` (same site only, no address, no `//`); anything else is ignored and the tile behaves as usual.
- **Home Assistant's object format also works** for `tap_action` and `hold_action`: `tap_action: { action: more-info }`, `{ action: navigate, navigation_path: /lovelace/0 }`, `{ action: toggle }`, `{ action: perform-action, perform_action: script.turn_on, target: { entity_id: script.movie } }` (or `call-service`), `{ action: none }`. A long press (`hold_action`) can only be `more-info`, `navigate` or `none`.
- **A value the card does not understand does nothing.** A typo, `url`, `tap_action: none`… no longer switches the entity (older versions toggled it); the browser console (F12 → Console) says what was ignored.
- **An alarm panel, or a lock with a code, opens its own dialog**, where you type the code: it has no simple on / off.
- **Risky tiles ask twice.** Toggling a **lock, a valve, a garage door, a gate or a door** (including a `cover` item, or a group that contains one) needs a second press: the tile asks "Confirm?" with its name, in your language, and screen readers hear the question. Whether a cover is a garage door or a gate is read from its `device_class` and, when it has none, from words in its id or name (in the 11 languages); give such a cover a device class in Home Assistant if the card does not ask twice for it. You have 4 seconds for the second press. Pressing a locked lock unlocks it, and the other way round, after that second press. An alarm panel, or a lock with a code, opens the Home Assistant window where you type your code.
- **The same question for your own buttons** (`service:` of an action, `tap_action: { action: perform-action … }`), on the button panel, room, assistant and wall tablet cards: every `lock.*` and `valve.*` service, and opening, closing or toggling a cover when it is a garage door, a gate or a door, or when the target is an area, a device, a label or `all` (the card cannot tell what it moves). A scene or a group that contains a lock asks too. Stopping a cover never waits. Your own `confirm:` text replaces the question.

- `off_if_unavailable: true` (on `toggle`, `christmas` and `dimmer`): an entity with no state (unavailable or unknown) reads "off" instead of dimmed "no data". For a Zigbee bulb that is cut at the wall switch.

Without these options nothing changes (a plain tap on a light still switches it).

```yaml
      - { kind: toggle, entity: light.living_room, label: Living room, hold_action: more-info }
      - { kind: dimmer, entity: light.hall, label: Hall, hold_action: navigate, navigation_path: /lovelace/lights }
```

On a `dimmer`, the long press goes on the bulb icon, so the name and the − / + buttons keep working:

<img src="../assets/anim/hold-dimmer.gif" alt="Controls card with two dimmers: a tap on the bulb switches the Living room light, a long press on the bulb opens its page and leaves the light as it was" width="440">

On a `toggle`, a tap switches the light; a long press opens its page without switching it:

<img src="../assets/anim/hold-action.gif" alt="Controls card: a tap switches the Living room light, a long press opens its page with brightness and colour and leaves the light as it was" width="440">

The `christmas` kind (left) next to a plain `toggle` that is on (middle) and one that is off (right):

<img src="../assets/anim/fairy-lights.gif" alt="Controls card: an animated fairy-lights button next to a plain toggle that is on and one that is off" width="420">

Other options: card `subtitle`; group `span` (1–4 columns); item `color`, `digits`, `unit`; for `action`: `sub` and `confirm: "text"` (asks for a second tap); for `select`: `labels: { option: Label }`.

### sf-launcher-card

<img src="../assets/anim/launcher.webp" alt="Launcher card" width="420">

Each tile shows a live summary and opens a card in a popup — an SF card, a standard Home Assistant card (`vertical-stack`, `history-graph`…) or any other custom card:

```yaml
type: custom:sf-launcher-card
columns: 2
mode_entity: input_select.day_mode   # optional: adaptive mode (see below)
tiles:
  - name: Climate
    icon: mdi:thermostat
    color: "#ff7043"
    modes: [Morning, Evening]   # optional: highlighted (and moved first) while the mode entity is in one of these states
    hash: climate            # deep link: …/dashboard/home#climate
    summary: climate         # climate | room | vehicles | commands | cameras | energy | battery | machines | text
    # sub: "free text"      # shown under the title when summary: text
    # users: [<user id>]     # optional: tile hidden from everyone else (see the note below: not a protection)
    card:                    # any card: SF, standard Home Assistant (vertical-stack, history-graph…) or custom
      type: custom:sf-climate-card
      rooms: [ … ]
```

> **`users` is not a protection.** It only hides a tile in the browser of the people who are not listed. Anyone who can open the dashboard can still read its configuration and talk to Home Assistant directly, so never use `users` to keep an entity, a camera or an action away from someone. To keep something private, do not give that person access to it (a separate dashboard restricted to administrators, a separate account) and read Home Assistant's own documentation on users and permissions.

**Keyboard.** While a popup is open, Tab and Shift+Tab stay inside it, and Esc closes it (it does not close a Home Assistant dialog opened on top of it); focus then goes back to the tile you pressed.

`summary: health` shows the verdict of a health card's checks on the tile ("All good" / "2 anomalies" + the first names; red and pulsing when a critical check fails): put the `sf-health-card` config in the tile's `card`.

With `mode_entity` (any `input_select` / `select` / `sensor`, e.g. Morning / Day / Evening / Night) the tiles whose `modes` list the current state move to the front and get a brighter outline; the order changes back when the mode changes. Without `mode_entity`, or when the entity is unavailable or matches no tile, nothing changes.

#### On a phone

**The simplest way: `phone: tile` on the cards themselves.** Keep one dashboard and one configuration per card. On a screen narrower than 768 px (the "mobile" size of Home Assistant's screen conditions; most phones held sideways are wider and get the full card) the card becomes a summary tile — two per row — that opens the full card in the bottom sheet; on a tablet or a computer it stays the full card. In the visual editor: **On a phone → A tile that opens the card**.

<img src="../assets/anim/phone-tile.gif" alt="On a phone: three cards with phone: tile are three summary tiles; a tap opens the Climate card in a bottom sheet, the close button brings the tiles back" width="300">

```yaml
type: custom:sf-climate-card
phone: tile                 # absent or "card": the full card everywhere (the default, nothing changes)
phone_name: Climate         # optional (default: the card's title, or its kind)
phone_icon: mdi:thermostat  # optional
rooms: [ … ]
```

The tile shows the same summary as a launcher tile (average temperature, consumption, lights on, cars, motion…), the phone's Back button closes the sheet, and turning the phone or resizing the window switches between the tile and the card (an open sheet closes). Not offered on the full-frame alert card (an alert must never hide behind a tile), the launcher and the wall-panel card. If you give the card a fixed height in a sections view (`grid_options: { rows: … }`), the tile keeps that height: leave `rows` out, or put the phone layout in its own section.

**The launcher**, for a page of tiles you arrange yourself:

<img src="../assets/phone.webp" alt="A phone dashboard: a banner and six summary tiles, and the Climate card open in a bottom sheet" width="560"> <img src="../assets/anim/phone.webp" alt="Tapping a tile: the card rises from the bottom, then slides back down" width="270">

A phone dashboard is a banner and a launcher card: the page stays short, each tile gives the number you glance at, and one tap opens the full card in a sheet that rises from the bottom. Close it with the ✕, a tap outside, or the phone's Back button (when the tile has a `hash`). Both pictures use fake data on a 402 × 874 screen (iPhone 17 Pro size); the banner and the tiles are simplified in the recipe below, replace the `…` placeholders with your own entities.

```yaml
type: vertical-stack
cards:
  - type: custom:sf-home-banner-card
    weather: weather.home
  - type: custom:sf-launcher-card
    columns: 2
    tiles:
      - { name: Climate, summary: climate, hash: climate, card: { type: custom:sf-climate-card, rooms: [ … ] } }
      - { name: Energy, summary: energy, hash: energy, card: { type: custom:sf-energy-flow-card, grid: sensor.grid_power, solar: sensor.solar_power } }
      - { name: Vehicles, summary: vehicles, hash: vehicles, card: { type: custom:sf-vehicles-card, cars: [ … ] } }
```

The [automatic dashboard](#automatic-dashboard) does not build this phone page for you: it generates the same views on every screen, and only its **Home** view uses popups (one compact tile per room). For a phone-first page, put the card above in a view of your own, for example `extra_views: [{ title: Phone, path: phone, cards: [ <the vertical-stack above> ] }]`.

### sf-alert-card

<img src="../assets/anim/alert.webp" alt="Alert card: a water leak turns the whole frame red" width="520">

Calm and discreet when everything is fine (or hide it with a `conditional` card), full red and pulsing when something happens.

```yaml
type: custom:sf-alert-card
leaks: [binary_sensor.leak_kitchen, binary_sensor.leak_bathroom]
doors: [binary_sensor.door_front]        # informational
alarm: alarm_control_panel.home          # optional
ring: binary_sensor.doorbell             # optional
snapshot: camera.front_door              # optional photo shown on a ring
power: sensor.ups_input_voltage          # optional, alert below power_below (200 V)
hide_sim: true                           # hides the "simulate a doorbell" test button
```

### sf-vehicles-card

<img src="../assets/anim/hangar.webp" alt="Vehicles card" width="640">

**Your electric car(s) and their charger.** Needs the sensors your car and charger integrations give you (battery level in %, charger power in **W**); nothing is found automatically, so choose them in the editor (or use *Fill from a device*, see [the visual editor](customization.md#visual-editor)).

```yaml
type: custom:sf-vehicles-card
cars:                                          # up to 3 cars
  - { name: Car A, soc: sensor.car_a_battery, range: sensor.car_a_range, target: sensor.car_a_target, charging: binary_sensor.car_a_charging, color: "#00e5ff" }
distance_unit: auto                            # auto (the range sensor's own unit) | km | mi — converts if needed
charger:
  name: Garage                                 # optional
  connected: binary_sensor.charger_connected   # or a status sensor: "Connected", "Plugged in", "Awaiting start"…
  charging: binary_sensor.charger_charging     # or a status sensor: "Charging"… (optional: without it, power > 50 W means charging)
  # connected_states: [my_status]   # optional: replace the built-in list if your charger uses unusual status words
  # charging_states: [my_status]
  power: sensor.charger_power
  current: number.charger_current
  decision: sensor.charge_controller_decision   # optional
  mode: select.charger_mode                     # optional mode selector for this charger only
mode: input_select.charge_mode                  # optional selector — an input_select or a select entity
flows: { solar: sensor.solar_power, home: sensor.house_power, surplus: sensor.solar_surplus }
warn_mode: Solar                                # optional: warn when this mode is selected in the evening…
warn_text: "No sun tonight — the car will not charge in this mode."
```

**Control the charger from the card (optional).** Add `controls: true` to a charger and the card shows what it can drive, only if the entities are set:

```yaml
charger:
  switch: switch.charger_charging        # shows Start / Stop (stopping asks for a second tap)
  switch_invert: false                   # true if the switch is ON when charging is PAUSED (e.g. "pause session")
  current: number.charger_current        # a number entity: shows − / + (bounded by its min / max)
  current_step: 1                        # optional (defaults to the entity's own step)
  current_min: 6                         # optional bounds, used when the entity does not expose min / max
  current_max: 16                        # (the current never goes below 0 without bounds)
  controls: true                         # nothing is shown, and nothing can be triggered, without this
```

Without `controls: true` the card stays a display, exactly as before. A held-down key never counts as several presses, so it cannot get past the *Stop* confirmation.

**Two chargers (or more)?** Replace `charger:` with a `chargers:` list (up to 4). Each one has its own name, status, power, current, controller decision, its own `mode` selector and its own `controls`. The cars are shown in a row above, one block per charger below; the header says *charging* as soon as one charger charges, and the launcher tile adds up the power. The single `charger:` syntax keeps working.

<img src="../assets/hangar-multi.png" alt="Vehicles card with three cars and two chargers" width="420">

```yaml
chargers:
  - { name: Garage,   connected: sensor.garage_status,   charging: sensor.garage_status,   power: sensor.garage_power,   current: number.garage_current }
  - { name: Driveway, connected: sensor.driveway_status, charging: sensor.driveway_status, power: sensor.driveway_power, mode: select.driveway_mode }
```

**Works with any charger and car integration.** "Plugged in" and "charging" accept `on` / `off` but also the status words most chargers publish — `Charging`, `Connected`, `Plugged in`, `Awaiting start`, `SuspendedEV`, `Charge done`… (case, spaces and dashes are ignored). If your brand uses something unusual, list the words in `connected_states` / `charging_states`. No status sensor at all? The card falls back on the charger power (above 50 W = charging). The car's own `charging` entity accepts the same words (`charging_states` per car).

### sf-machines-card

<img src="../assets/anim/machines.webp" alt="Machines card" width="640">

**Small tiles for any sensor or switch** you choose (a temperature with warning limits, an on/off plug with a timer…). Nothing is found automatically: add one tile per entity in the editor.

```yaml
type: custom:sf-machines-card
title: Equipment
tiles:
  - { label: NAS,    entity: sensor.nas_temperature, kind: value, digits: 0, warn: 55, crit: 65, max: 80 }
  - { label: Fridge, entity: sensor.fridge, kind: value, digits: 1, warn: 6, crit: 8 }
  - { label: Water,  entity: sensor.aquarium_temperature, kind: value, low: 24, warn: 26.5 }   # amber outside 24–26.5
  - { label: Pump,   entity: switch.pump, kind: toggle, color: "#4fc3f7" }
```

Tile kinds: `value`, `percent`, `binary`, `text`, `duration`, `timestamp`, `toggle`.

Mini-curve: `spark: true` (24 h) or `spark: <hours>` (1 to 168) on a `value` / `percent` tile draws its recent history under the figure (one request per distinct duration, refreshed every 5 minutes; nothing is drawn if the entity is unavailable).

Other tile options: `unit` (force the unit), `invert: true` (alert when the value is LOW), `ok_state` / `bad_text` (kind `binary`), `map` / `ok_values` (kind `text`: translate states / list the normal ones), `timer` / `stop` (kind `toggle`: remaining-time timer, and the entities switched off by a tap while it runs).

### sf-cells-card

<img src="../assets/anim/cells.webp" alt="Device batteries card" width="640">

**Weak batteries first.** Nothing to configure: the card finds the battery-level sensors of your devices (sensors and remotes) by itself. It is about the batteries *inside* your gadgets; for a solar storage battery use the [home battery card](#sf-battery-card).

```yaml
type: custom:sf-cells-card
warn: 30
crit: 15
limit: 12                # default 16
exclude: [sensor.some_battery]
include_pattern: ""      # optional regex on the entity id (a group with alternatives repeated with + or * is refused, see the console)
exclude_pattern: ""      # optional regex: ignore matching entity ids
```

### sf-assistant-card

<img src="../assets/anim/assistant.webp" alt="Assistant card" width="520">

State of an assistant (voice or chat), read-only: its current phase (idle / listening / thinking / running / replying / error), the last request, the current action, its result and the last reply, plus optional action buttons. It works out of the box with Home Assistant **Assist satellites** (`assist_satellite.*`: idle / listening / processing / responding); for anything else, map the entity's states to phases with `phases`. The card interprets nothing — it shows what the entities contain (text capped at 300 characters, ages refreshed every minute).

```yaml
type: custom:sf-assistant-card
name: Assistant                              # optional
state: assist_satellite.kitchen              # entity whose state describes the activity
phases: { busy: acting, done: idle }         # optional: entity state -> idle | listening | thinking | acting | speaking | error
request: sensor.assistant_last_request       # optional text entities (their state is displayed)
action: sensor.assistant_current_action
result: sensor.assistant_last_result
reply: sensor.assistant_last_reply
actions:                                     # optional buttons (up to 6)
  - name: Stop
    icon: mdi:stop
    service: script.assistant_stop           # domain.service
    confirm: "Stop?"                         # optional: asks to press twice
```

### sf-host-card

<img src="../assets/anim/host.webp" alt="Host card, dark theme" width="420"> <img src="../assets/host-light.png" alt="Host card, light theme" width="420">

Monitoring of a computer or server from sensors you already have in Home Assistant (an MQTT discovery script, System Monitor, Glances, Proxmox…): three animated gauges (CPU, GPU, memory) with temperatures and power, bars for video memory, disk and swap, a live network curve, and a footer with power draw, energy, containers, Wi-Fi signal and load. Colours turn amber then red past your thresholds, and the whole card greys out when the host is offline. Every entity is optional; read-only.

```yaml
type: custom:sf-host-card
title: Workstation             # optional
online: binary_sensor.pc_online  # optional; without it the host is offline when no measurement is available
cpu: sensor.pc_cpu             # percent
cpu_temp: sensor.pc_cpu_temp
gpu: sensor.pc_gpu
gpu_temp: sensor.pc_gpu_temp
gpu_power: sensor.pc_gpu_power
gpu_vram: sensor.pc_vram_percent
ram: sensor.pc_ram_percent
ram_used: sensor.pc_ram_gb
swap: sensor.pc_swap
disk: sensor.pc_disk
disk_free: sensor.pc_disk_free
net_rx: sensor.pc_rx           # kB/s (B/s, MB/s, GB/s and Mbit/s units are converted)
net_tx: sensor.pc_tx
wifi: sensor.pc_wifi           # dBm
containers: sensor.pc_containers
load: sensor.pc_load
uptime: sensor.pc_uptime       # hours
power: sensor.pc_power         # total draw in W
energy_total: sensor.pc_energy # energy counter in kWh
power_estimate: true           # shows "≈" when power / energy are estimated rather than metered
warn: 75                       # amber from (percent), default 75
crit: 90                       # red from (percent), default 90
temp_warn: 75                  # amber from (°C), default 75
temp_crit: 88                  # red from (°C), default 88
```

The traffic curve is built from what the card sees while the page is open (no history request).

### sf-upkeep-card

<img src="../assets/anim/upkeep.webp" alt="Upkeep card" width="560">

**"When do I change that filter?"** Filters, brushes, salt, descaling, detectors at end of life — anything that wears out. Instead of a bare percentage, each item shows **when** it will need attention: the card learns the wear rate from the entity's own history (since the last reset, glitches ignored, long-term statistics used beyond the recorder's raw history) and projects the date. A timeline shows what is due in the coming weeks; the item due first leads the header. An optional reset button (press twice) restarts an item after a replacement. Works with a percentage left, a time left (h / min / d), a date (timestamp, `input_datetime`) or a "problem" binary sensor.

```yaml
type: custom:sf-upkeep-card
title: Upkeep
horizon: 30              # days shown on the timeline; items due within it are "to plan"
soon: 14                 # amber below this many days
learn_days: 180          # history used to learn the wear rate
items:
  - name: Purifier HEPA filter
    entity: sensor.purifier_filter_life      # % left
    reset: button.purifier_reset_filter      # optional (button, input_button, script or input_datetime)
    icon: mdi:air-filter
  - name: Robot vacuum brush
    entity: sensor.robot_main_brush_left     # time left in hours
    life: 300                                # full life in the entity's unit (otherwise the highest value seen)
  - name: Coffee machine descaling
    entity: input_datetime.last_descaling    # a date = the LAST service…
    every_days: 30                           # …the next one is due 30 days later
  - name: CO detector
    entity: binary_sensor.co_detector_end_of_life   # "on" = due now
  - name: Water softener salt
    entity: sensor.softener_salt             # % left
    warn: 30                                 # orange at or below this % left (default 20)
    crit: 15                                 # red at or below this % left (default 10)
    replace_at: 10                           # due when the level reaches 10, not 0 (default 0)
```

### sf-air-card

<img src="../assets/anim/air.webp" alt="Fresh air card" width="560">

**"Should I open the windows?"** One clear verdict — *open wide*, *quick airing*, *not needed*, *keep closed* — with its reasons and the best hour of the next 12. Moisture is compared in **absolute humidity** (g/m³): 80 % outside at 5 °C is drier than 55 % inside at 21 °C, so airing really does dry the house. It also weighs CO₂, indoor and outdoor fine particles (PM2.5), rain, wind, and whether opening would chill (or heat) the house.

- **One room or several.** With `rooms:` every room gets its own line and verdict, the outside is shared, and the most urgent room leads the window animation.
- **Open-plan spaces.** One sensor often covers several rooms (living room + kitchen + dining): list them in `areas` and they are shown under the room name.
- **Window sensors.** Add the room's window / door contacts in `openings`: the card confirms *airing* when it is the right time, says *close it* once a quick airing has lasted long enough, and *close it!* when the window should not be open at all.
- Thresholds can be set for the whole card or per room (a bathroom can tolerate more humidity).
- **Winter warnings.** Add `heating: climate.living_room` to a room: if one of its `openings` stays open for 10 minutes (`heating_open_min`) while that thermostat is heating, the room shows **Heat lost**. And when a room's humidity stays at or above 65 % (`mold_max`) for 4 hours in a row (`mold_after_h`), the card says **mold risk** and for how long (read from the humidity sensor's history, one request every 10 minutes and only while the humidity is that high). Both only inform: nothing is switched. The duration is a minimum (for example *28 h+*) when the whole history the card looked at is above the limit. A bathroom or a kitchen needs a higher `mold_max` (for example 75), otherwise every shower would warn.

<img src="../assets/anim/winter.gif" alt="Winter warnings: frost expected on the Weather card, then heat lost through an open window and a mold risk on the Fresh air card" width="420">

```yaml
type: custom:sf-air-card
title: Fresh air
outdoor_temperature: sensor.outdoor_temperature   # or a weather entity alone
outdoor_humidity: sensor.outdoor_humidity
outdoor_pm25: sensor.outdoor_pm25                 # optional: polluted outside air blocks the verdict
wind: sensor.wind_speed                           # optional (km/h, m/s, mph and knots converted)
rain_chance: sensor.rain_chance                   # optional
weather: weather.home                             # optional: fallbacks + hourly forecast (best hour)
rooms:
  - name: Living area
    areas: [Living room, Kitchen, Dining]         # optional: open-plan spaces covered by the same sensors
    temperature: sensor.living_temperature
    humidity: sensor.living_humidity
    co2: sensor.living_co2                        # optional
    pm25: sensor.air_purifier_pm25                # optional: indoor fine particles
    openings: [binary_sensor.living_window, binary_sensor.patio_door]   # optional
    heating: climate.living_room                  # optional: warns if a window stays open while it heats
  - name: Bathroom
    temperature: sensor.bathroom_temperature
    humidity: sensor.bathroom_humidity
    humidity_max: 70                              # per-room threshold (also comfort_min / comfort_max)
    mold_max: 75                                  # per-room mold limit (default 65 %)
    openings: binary_sensor.bathroom_window
comfort_min: 19          # °C
comfort_max: 24
humidity_max: 60         # %
co2_max: 1000            # ppm
pm25_max: 25             # µg/m³ outside
pm25_in_max: 15          # µg/m³ inside
wind_max: 40             # km/h
mold_max: 65             # %: humidity from which the mold clock starts
mold_after_h: 4          # hours in a row before the warning
heating_open_min: 10     # minutes a window may stay open while the room heats
```

For a single room you can skip `rooms:` and use `indoor_temperature`, `indoor_humidity`, `co2`, `indoor_pm25` and `openings` (and `heating`) at the top level.

### sf-automations-card

<img src="../assets/anim/automations.webp" alt="Automations card" width="560">

**"Is everything still working?"** The health of your automations without opening the traces one by one: a health ring, counters, a 24-hour pulse of every run, and the list of what needs a look — **broken** (invalid configuration, error on the last run), pointing at an entity that is **unavailable or gone**, **silent** for too long, **disabled**, or **running** right now. Tap a line to open the automation. Reads the automation states, their latest traces and (for administrators) the entities each one uses; read-only.

```yaml
type: custom:sf-automations-card
title: Automations
stale_days: 30                 # enabled but not triggered for 30 days = silent (0 = never flag)
include: [automation.heating_*]   # optional patterns; exclude: [automation.test_*]
show_disabled: true            # list the disabled ones (otherwise only counted)
max_items: 8
check_entities: true           # look for unavailable / missing entities (admin only, every 15 min)
```

### sf-cycles-card

<img src="../assets/anim/cycles.webp" alt="Appliance cycles card" width="560">

**"When will the washing machine be done?"** All you need is a smart plug that measures power. The card finds the cycles in the power history, then shows the one running — an animated drum, elapsed time, **expected end** learnt from the previous cycles, energy and cost so far — or the last one (finished X min ago, duration, kWh, cost), with the power curve and the week's count. Works for washing machines, dryers, dishwashers, ovens, towel heaters…

```yaml
type: custom:sf-cycles-card
title: Appliances
price: sensor.electricity_price      # €/kWh: an entity or a number (optional)
currency: "€"                        # optional: the currency shown (default: the one of the price, then of Home Assistant)
days: 7                              # history used (cycles, typical duration)
appliances:
  - name: Washing machine
    power: sensor.washing_machine_power   # W (kW converted)
    icon: mdi:washing-machine
  - name: Dishwasher
    power: sensor.dishwasher_power
    start: 8          # a cycle starts above 8 W…
    stop: 3           # …and ends below 3 W…
    stop_delay: 5     # …for 5 minutes (pauses in the middle are not mistaken for an end)
    min_minutes: 3    # shorter bursts are ignored
    done_hold: 120    # "finished" stays highlighted for 2 hours
```

### sf-health-card

<img src="../assets/anim/health.webp" alt="Health card" width="520">

An overview of **your own checks**: you list entities and what is normal for each; the card gives one verdict (all good / warning / critical) and lists the anomalies, critical ones first, grouped so that ten alerts from one subsystem read as one. It decides nothing — it applies your rules to states Home Assistant already has (no request, no hidden calculation). An age check (`stale`) is re-evaluated every minute.

```yaml
type: custom:sf-health-card
title: Health                # optional
show_ok: false               # also list the normal checks
checks:                      # up to 60
  - name: Internet
    entity: binary_sensor.internet
    ok: ["on"]               # normal states; any other state is an anomaly
    severity: critical       # warning (default) | critical
    group: Network           # anomalies of one group are shown together
  - name: UPS
    entity: sensor.ups_battery
    min: 30                  # below = anomaly (max: above = anomaly)
  - name: Kitchen sensor
    entity: sensor.kitchen_temperature
    stale: 60                # no update for 60 min = anomaly
  - name: Leak
    entity: binary_sensor.leak
    bad: ["on"]              # abnormal states
    severity: critical
```

Rules of a check: unavailable / unknown is always an anomaly; then `ok`, `bad`, `min` / `max`, `stale`.

### sf-timeline-card

<img src="../assets/anim/timeline.webp" alt="Timeline card" width="520">

Read-only timeline of the latest state changes of the entities you choose (Home Assistant's logbook), grouped by day, with a plain sentence per entity type: door open / closed, motion detected, leak detected, alarm armed (home / away / night) or triggered, lock, presence… Alerts are coloured (red: leak, smoke, alarm triggered; amber: opening, unlocked). Nothing is computed or decided — it only shows the log. Loaded once, refreshed at most every 60 s; after an error, at most one retry per minute.

```yaml
type: custom:sf-timeline-card
title: Timeline            # optional
hours: 24                  # window shown
limit: 30                  # maximum number of events
group: true                # merge identical consecutive events ("× 3")
hide_unavailable: true
entities:                  # up to 40: an entity id, or an object
  - binary_sensor.front_door
  - entity: alarm_control_panel.home
    name: Alarm            # optional
    icon: mdi:shield-home  # optional
    color: "#ffb300"       # optional
  - entity: binary_sensor.hall_motion
    states: ["on"]         # optional: only show these states (here: motion detected, not "cleared")
    min_gap: 15            # optional: at least 15 minutes between two events of this entity (tames a flickering detector)
```

### sf-trend-card

<img src="../assets/anim/trend.webp" alt="Trend card" width="520">

Read-only history curves in the HUD style — nothing is computed, the card draws what Home Assistant recorded. Series that share a unit are overlaid on one chart; series with different units get one line each (`layout` forces either). Range buttons switch the window; hover or touch a chart to read the value at that moment. Up to 48 h the full history is used; beyond that the long-term statistics (hourly mean), falling back to the history for an entity without statistics. Data is fetched once per range and refreshed at most every 2 minutes (10 minutes beyond 48 h); after an error it retries at most once a minute.

```yaml
type: custom:sf-trend-card
title: Temperatures
hours: 24                  # initial range
ranges: [6, 24, 168]       # range buttons, in hours ([] = no buttons)
layout: auto               # auto | combined | separate
height: 150                # px, 80 to 400
series:                    # up to 8
  - entity: sensor.living_room_temperature
    name: Living room      # optional
    color: "#00e5ff"       # optional, otherwise the first free colour of the palette
    unit: "°C"             # optional, otherwise the entity's unit
    digits: 1
    axis: left             # optional: right = second scale on the right (e.g. outdoor temperature next to indoor ones)
    factor: 1              # optional: multiplies the values (e.g. 1000 to compare a kW sensor with a forecast in W)
    attribute: watts       # optional: draw (dashed) a time-indexed attribute of the entity's CURRENT state instead of its history
```

**Forecast against reality.** `window: today` shows local midnight to midnight, so a forecast can extend into the future (a dashed marker shows "now"); `ranges: [today, 24, 168]` adds a "Today" button. With `attribute`, a series reads a time-indexed attribute such as the `watts` of a solar-forecast sensor (`{ "2026-11-03T10:00:00+01:00": 1200, … }`), drawn dashed, next to the real production read from the history:

```yaml
type: custom:sf-trend-card
title: "Solar: forecast and real"
window: today
ranges: [today, 24, 168]
series:
  - { entity: sensor.solar_power, name: Real, unit: W, factor: 1000 }   # a kW sensor, brought to W
  - { entity: sensor.energy_production_today, attribute: watts, name: Forecast, unit: W }
```

A series that did not change during the window (a parked car, a stable setpoint) is drawn as a flat line up to now. With `axis: right` on some series (and not on others) both scales are shown, left and right, on one chart.

### sf-battery-card

<img src="../assets/anim/battery.webp" alt="Battery card" width="420">

Home battery. It needs the battery level (`soc`, in %) or its **power** (in W): choose them yourself, they are not found automatically. Everything else is optional — only configured entities are shown, and without `soc` or `power` the card hides itself.

```yaml
type: custom:sf-battery-card
title: Battery                             # optional
soc: sensor.battery_level                  # %
power: sensor.battery_power                # W, positive = discharging (invert: true to flip)
capacity_kwh: 10                           # enables "full in 3h10 / empty in …"
charged_today: sensor.battery_charged_today        # kWh
discharged_today: sensor.battery_discharged_today  # kWh
mode: select.battery_mode                  # optional mode selector (select or input_select)
temperature: sensor.battery_temperature
health: sensor.battery_health
cycles: sensor.battery_cycles
```

**Several batteries?** List them under `batteries`. The ring shows the overall level (weighted by each battery's capacity — a simple average if a capacity is missing), the power is the sum, the estimated time uses the total capacity, and one compact row per battery appears under the ring. A battery that is unavailable is simply left out of the average.

<img src="../assets/batteries.png" alt="Battery card with two batteries" width="420">

```yaml
type: custom:sf-battery-card
batteries:
  - { name: Garage, soc: sensor.garage_battery_level, power: sensor.garage_battery_power, capacity_kwh: 10 }
  - { name: Cellar, soc: sensor.cellar_battery_level, power: sensor.cellar_battery_power, capacity_kwh: 5 }
  # invert: true on a battery flips its power sign (positive = discharging by default)
charged_today: sensor.total_battery_charged_today      # optional totals, as above
```

**Where does the charge come from?** Add the entities you have, all optional:

```yaml
solar: sensor.solar_power        # W
grid: sensor.grid_power          # W, positive = import
from_grid: sensor.battery_grid_charge_power   # W, measured by your inverter (exact; skips the estimate)
home: sensor.house_power         # W, to show how much of the house the battery covers
```

While charging, the card shows *"Charging from ☀ 0.7 kW Solar · ⚡ 0.3 kW Grid"*; while discharging with `home` set, *"Covers 50 % of the home"*. Without `from_grid` the split is an **estimate**: the grid import covers the charge first (a battery does not charge from the grid while the house exports), the rest is solar — if only `solar` is given, the solar production covers it first. Nothing is shown when none of these entities is set. The energy card does the same with `battery_from_grid`: the flow to the battery turns orange when it is mostly fed by the grid, and a "Battery charge from solar" figure appears in its footer.

**Measured, calculated, estimated.** A value read from a sensor is shown as is. A value computed from sensors by a rule that always holds (a sum, a difference, a share of two readings, such as *"Covers 50 % of the home"*) is also shown as is. A value that rests on an assumption is marked **≈** and carries a tooltip that says so: here, the solar / grid split of the charge when `from_grid` (or `battery_from_grid` on the energy card) is not set. With a measured `from_grid` the ≈ disappears.

The single-battery fields (`soc`, `power`, `capacity_kwh`) keep working. The card also works as a launcher popup, with `summary: battery`.

The **energy card** shows the battery as one node: `battery_power` / `battery_soc` for one battery, or the same `batteries:` list for several (overall level, summed power) — a node per battery would make the diagram unreadable.

### sf-radiators-card

<img src="../assets/anim/radiators.webp" alt="Radiators card" width="420">

For radiators driven by presets (Voltalis, Netatmo, Tado…), which often have no room probe. One column and large touch targets, built for phones. Presets come from the device itself (`preset_modes`, or the options of a `select` entity); the setpoint buttons call `climate.set_temperature` and can be turned off for pilot-wire (fil pilote) heaters, which only know modes.

```yaml
type: custom:sf-radiators-card
title: Radiators
accent: "#e0875a"        # optional accent colour
step: 0.5                # setpoint step
max_kwh: 3               # daily energy that fills the bar
setpoint: true           # set false for pilot-wire heaters (no numeric setpoint): hides the ± control
preset_labels: { away: Frost protection }   # optional: rename presets
radiators:
  - name: Kitchen
    icon: mdi:countertop
    climate: climate.kitchen
    preset: select.kitchen_preset          # optional: use a select entity's options (may include "auto")
    presets: [auto, comfort, eco, away]    # optional: order / filter
    kwh: sensor.kitchen_energy_today       # optional (kWh or Wh)
    connection: sensor.kitchen_connection  # optional, warns when not ok/on/connected
```

### sf-camera-card

<img src="../assets/anim/camera.webp" alt="Camera card" width="520">

```yaml
type: custom:sf-camera-card
refresh: 5
cameras:
  - { entity: camera.front, name: Front, motion: binary_sensor.front_motion, persons: sensor.front_person_count, review: sensor.front_review_status }
```

**When a picture does not arrive.** A camera whose picture fails to load says **offline**; one that is still reachable but has stopped sending new pictures says **frozen for N min / N h**. A single missed picture is tolerated (the last one stays), the card says *offline* after two in a row. Each refresh is one request, made by the picture itself.

`motion` takes one sensor, or a list: any of them being on shows **MOTION**. Cameras with AI detection often raise their *person* sensor without the generic motion one, so list both:

```yaml
  - { entity: camera.front, name: Front, motion: [binary_sensor.front_motion, binary_sensor.front_person] }
```

### sf-setpoints-card

<img src="../assets/anim/setpoints.webp" alt="Target temperatures table card" width="520">

**An advanced card.** It edits **helpers** you create first: one *Number* helper per room and per program (day / night), see the [glossary](glossary.md). The card only changes those numbers; something else (an automation, a Node-RED flow) has to read them and drive the heating.

On a phone the table switches to a compact layout (tap a value to edit it, no +/- buttons); if the programs still do not fit, the table scrolls sideways and the right edge fades to show there is more.

<img src="../assets/anim/setpoints-phone.gif" alt="Setpoints card on a phone: every program fits on screen, a tap on a value opens the editor, + raises it, Apply saves" width="260">

With `times`, the hour each program starts can be changed right on the card:

<img src="../assets/anim/setpoints-times.gif" alt="Setpoints card: changing the hour the day and the night programs start" width="520">

```yaml
type: custom:sf-setpoints-card
title: Setpoints
subtitle: Heating                  # optional
columns: [{ label: Day, color: "#ffb300" }, { label: Night, color: "#4fc3f7" }]
rows:
  - { name: Living room, icon: "mdi:sofa", entities: [input_number.living_day, input_number.living_night] }
times:                             # optional: when each program starts, under the matrix (time pickers)
  - { label: Day starts, entity: input_datetime.day_start }      # an input_datetime with "time" only
  - { label: Night starts, entity: input_datetime.night_start }
```

`times` only edits the entities; whatever switches between the programs (an automation, a Node-RED flow) must read them.

### sf-ledger-card

<img src="../assets/anim/ledger.webp" alt="Energy by device card" width="520">

**Which device uses the most, and what it costs.** This card does not measure anything: it shows **energy counters (kWh) and costs that you already have** for each device, for the period you pick. Per device you need an energy sensor (kWh) and a cost sensor, plus one *Dropdown* helper that holds the period (**Settings → Devices & services → Helpers → Create helper → Dropdown**). The Energy dashboard's per-device counters are a good source of the kWh sensors. See [How to find your sensors](#which-sensors-does-a-card-need).

```yaml
type: custom:sf-ledger-card
period: input_select.energy_period
total_cost: sensor.energy_cost
solar_fraction: sensor.solar_fraction
avg_price: sensor.average_price
devices:
  - name: EV charger
    icon: mdi:car-electric
    total: sensor.ev_kwh          # period total
    edf: sensor.ev_kwh_grid       # part bought from the grid ("edf" is the historical key name)
    solar: sensor.ev_kwh_solar    # part supplied by solar
    cost: sensor.ev_cost
```

### sf-ns-card

**For a wall tablet** (Sonoff NSPanel Pro or any tablet kept on a wall). Everything is optional and nothing is filled in for you: choose your weather, rooms, cars and the **power** sensors (W) of the energy tiles in the visual editor (see [which sensors](#which-sensors-does-a-card-need)). It is not meant for a phone or a normal desktop dashboard.

A full‑screen card for wall panels and tablets, tuned for the **Sonoff NSPanel Pro (480 × 480, square)** but sized in `vmin`, so it adapts to any screen shape — square, landscape or portrait. Tested (real screenshots, every mode) on every current Sonoff NSPanel screen size:

| Screen | Resolution | Result |
|---|---|---|
| NSPanel (original) | 480 × 320 | works, no overflow |
| NSPanel Pro / Pro Gen2 (86‑type, square) | 480 × 480 | works — the size it is designed around |
| NSPanel Pro 120‑type, landscape | 1334 × 750 | works, balanced |
| NSPanel Pro 120‑type, portrait | 750 × 1334 | works, but panels have more empty space than on the other sizes — this extreme a screen is not yet tuned for density |

(The 120‑type's exact resolution comes from a Sonoff test subdomain, not its final public spec sheet — treat it as indicative rather than a guarantee for that specific model.) It shows different things depending on the time of day:

| Mode | When (default) | What it shows |
|---|---|---|
| Morning | 06 – 09 | weather, **12‑hour rain chart** ("rain in 40 min" / "dry for 12 h"), vehicles (charge, range, lock), room temperatures, shortcuts |
| Day | 09 – 18 | solar orb with self‑use, three rich tiles (home, charger, grid with peak / off‑peak price and cost per hour), charger decision, fridge / freezer pills |
| Evening | 18 – 22 | big ambience tiles (lights, shutters, TV, scenes), **today's consumption, cost, solar share and comparison with yesterday**, vehicles |
| Night | 22 – 06 | "all clear" sentinel (leaks, locks), indoor / outdoor temperature, a "Good night" button that switches everything off |

Also: one alert line when something is wrong (leak, open lock, **open door or window**, fridge too warm), a popup for a robot vacuum (shortcuts, return to base, stop), long‑press on any tile for the entity's history, confirmation on "turn everything off".

With `doors`, an open door or window shows up as an amber notice, and the night screen lists them all:

<p align="center"><img src="../assets/anim/ns-doors.gif" alt="Wall panel at night: the garage door opens, an amber notice appears, then the cellar garage door opens too, then both close" width="360"></p>

**Which mode?** Give it an `input_select` with the options `Morning / Day / Evening / Night` (or the French `Matin / Jour / Soir / Nuit`) and an automation of your choice — or leave `mode_entity` out and the mode simply follows the clock. Add `?mode=Evening` to the URL to preview a mode without changing anything.

**Kiosk mode.** Turn on **Hide the Home Assistant top bar** in the card's visual editor (YAML: `hide_header: true`) to hide Home Assistant's top bar on the wall panel. An administrator opening the dashboard from a normal browser still sees the bar (with the edit pencil); the panel itself is recognised when it runs in Fully Kiosk Browser or when its address ends with `?kiosk=1` (use that for any other kiosk browser). People who are not administrators never see the bar. Add `?header=1` to the address to bring it back anywhere. For the best result, set the view to **Panel (1 card)**: ✎ Edit → the pencil next to the view's name → *View type* → *Panel (1 card)*, with this card alone in it.

**Data that stopped coming (optional).** A panel on a wall is read from across the room. Add `offline_banner: true` and a banner says when Home Assistant has reported the connection as lost for 30 seconds of visible time (a tablet waking up reconnects in a few seconds and shows nothing), with the age of the data. Add `stale_minutes: 15` to also be warned when no new state arrived for that long while the connection looks open ("No update for 18 min"); a quiet house can go that long without any change at night, so choose the delay accordingly. Both are off by default: an existing panel does not change.

```yaml
type: custom:sf-ns-card
mode_entity: input_select.panel_mode      # optional
weather: weather.home
outdoor: sensor.outdoor_temperature
hide_header: true
rooms:
  - { name: Living, icon: mdi:sofa, entity: sensor.living_temperature, min: 17 }
fridge:
  - { name: Fridge, icon: mdi:fridge, entity: sensor.fridge_temperature, max: 6 }
doors:                                    # optional: an open one is an amber notice; the night screen lists them all
  - { name: Front door, icon: mdi:door-open, entity: binary_sensor.front_door }
  - { name: Garage, icon: mdi:garage-open, entity: binary_sensor.garage_door }
cars:
  - { name: Car A, color: "#00e5ff", soc: sensor.car_a_soc, range: sensor.car_a_range, lock: lock.car_a, charging: binary_sensor.car_a_charging, low: 20 }
tiles:                                    # up to 6, evening mode
  - { name: Living room, icon: mdi:sofa, color: "#ffb300", entity: light.living }
shortcuts:                                # buttons (morning mode + vacuum popup)
  - { name: Kitchen, icon: mdi:silverware-fork-knife, entity: button.vacuum_kitchen }
vacuum: { entity: vacuum.robot, battery: sensor.robot_battery, name: Vacuum }
lights_off: [light.living, light.bedroom]
cover: cover.shutters
scene_dim: scene.dimmed
energy:
  solar: sensor.solar_power
  home: sensor.home_power
  grid: sensor.grid_power                 # + = import, − = export
  ev: sensor.charger_power
  ev_connected: binary_sensor.charger_plugged   # optional: "plugged in" / "free"
  ev_current: sensor.charger_current      # optional, A
  ev_day: sensor.charger_energy_today     # optional, kWh charged today
  ev_solar: sensor.charger_from_solar     # optional, W or kW: with ev_grid, the solar share of the charge
  ev_grid: sensor.charger_from_grid
  price: sensor.electricity_price
  currency: "€"                           # optional: the currency shown (default: the one of the price, then of Home Assistant)
  hc_below: 0.15                          # a price below this is shown as off‑peak
  devices:                                # the two biggest are shown on the "home" tile
    - { name: Heat pump, entity: sensor.heat_pump_power, icon: mdi:heat-pump }
  day:                                    # "today" summary in the evening (long‑term statistics)
    import: sensor.grid_energy_import     # cumulative kWh counters
    export: sensor.grid_energy_export
    solar: sensor.solar_energy_total
    hp: 0.18                              # peak price per kWh
    hc: 0.14                              # off‑peak price per kWh
    hc_hours: [[0.9, 6.9], [14.4, 16.4]]  # off‑peak windows, decimal hours
```

Every entity is optional: a block without its entities is simply not displayed. The cost shown in the evening is an estimate (hourly statistics weighted by your off‑peak windows). Entity ids above are placeholders; the visual editor offers drop‑downs for everything except the free‑form `energy.devices` and `energy.day` objects, which are set in YAML.

**Rearranging a screen.** Each mode is built from a fixed set of named blocks. By default they appear in the order described in the table above, but you can reorder them with `layout` — for example to put the energy wheel on the right instead of the left:

```yaml
layout:
  jour: [energy_stats, energy_dec, energy_orb, fridge]   # was: energy_orb, energy_stats, energy_dec, fridge
```

The four screens have French names here: `matin` = morning, `jour` = day, `soir` = evening, `nuit` = night. Block names: `matin: [weather, cars, rooms, shortcuts]` · `jour: [energy_orb, energy_stats, energy_dec, fridge]` (only with `energy.solar` set) · `soir: [tiles, day, cars]` · `nuit: [sentinel, rooms]`. You only need to list the ones you want to move — anything you leave out keeps its place, nothing can disappear by a typo or an outdated list. Morning and Day keep a fixed 2×2 grid (reordering changes which of the 4 cells a block lands in — a block moved out of its usual, bigger cell gets the smaller one instead, the same way a real dashboard would resize it); Evening and Night size each row to what is actually in it, in the order you chose, so an unused block never leaves an empty gap.

**One combination to avoid:** on the Day screen, `energy_stats` (the three stacked Home / Charger / Grid tiles) is designed for the tall cell. Move `energy_orb` or `fridge` into the small cell instead — both were checked there and stay readable; `energy_stats` wasn't, and its text can run into itself if forced into the small cell.

The evening tiles (`tiles:`, up to 6) and this `layout` option were both verified with real screenshots at 2, 4 and 6 tiles and several custom orders, not just read from the code.

<p align="center"><img src="../assets/ns-evening.png" alt="Evening mode" width="300"></p>