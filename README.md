# SF Cards

**A sci‑fi "HUD" look for Home Assistant — and a whole dashboard in two clicks.** 30 cards (energy flow, rooms, climate, weather, agenda, media, alerts, wall panels…) with a glowing, cinematic style or a calm one, a visual editor for every card and 11 languages. Nobody has to write YAML.

[![Marketplace](https://img.shields.io/badge/Marketplace%20%2F%20HACS-default-41BDF5.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Cards&category=dashboard)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Languages](https://img.shields.io/badge/languages-11-00e5ff)
[![Live demo](https://img.shields.io/badge/live-demo-2bff88)](https://khrom06.github.io/SF-Cards/)
[![Ideas and feedback](https://img.shields.io/badge/ideas%20%26%20feedback-share%20yours-ffb300)](https://github.com/khrom06/SF-Cards/discussions/categories/ideas)

<p align="center">
  <img src="assets/anim/reactor.webp" alt="Energy flow card, animated" width="780">
</p>

> **▶ [Try every card live, with fake data](https://khrom06.github.io/SF-Cards/)** — no install, 11 languages, light / dark.
>
> ⭐ **Like it? A star on GitHub is the easiest way to help other Home Assistant users find SF Cards.**

## Install once, then two clicks: a whole dashboard

1. Install SF Cards from the **Marketplace** — [Installation](#installation).
2. **Settings → Dashboards → Add dashboard → SF · Home (automatic)**.

Home Assistant builds it from your areas: a welcome banner, one tile per room (tap = the room in a popup), climate, energy, security and system views. A new lamp or a new room shows up by itself. [Options and details](#automatic-dashboard).

<p align="center">
  <img src="assets/auto-home.webp" alt="The automatic SF · Home dashboard on a demo house: welcome banner, one tile per room, weather and agenda" width="780">
</p>

<p align="center">
  <img src="assets/auto-rooms.webp" alt="The rooms view of the automatic dashboard: rooms grouped by floor, with climate, lights and shutters" width="780">
</p>

<p align="center"><sub>The home view and the rooms view (next) built on their own from the areas of the Home Assistant demo house, no card placed by hand.</sub></p>

<p align="center">
  <img src="assets/anim/room.webp" alt="Room card: presence detected, lights turning on one by one, shutters opening" width="330"> <img src="assets/anim/auto-lights.gif" alt="The Lights view of the automatic dashboard: All off asks to confirm, then every light goes off" width="440">
</p>

## Which card do I need?

New to Home Assistant? Start from what you want to see. Every card arrives **already filled with your own entities** when you add it from the card picker, and every option is in the visual editor — you never have to write YAML.

<p align="center"><img src="assets/anim/card-picker.gif" alt="The card picker before and after version 1.30: plain-language names and descriptions, then the same list in French, German, Spanish, Chinese and Arabic" width="420"></p>

<p align="center"><sub>The card picker, before and after 1.30, then in other languages (an illustration drawn from the real texts, not a screenshot of Home Assistant).</sub></p>

| I want to… | Use this card | Good to know |
|---|---|---|
| Have **everything built for me**, no card to place | The **SF · Home (automatic)** dashboard — [see how](#automatic-dashboard) | It is a *dashboard*, not a card: **Settings → Dashboards → Add dashboard** |
| See a **graph of temperatures** (or power, or any sensor) over the last hours or days | [`sf-trend-card`](#sf-trend-card) — *SF · Trend graph* | Pick one or several sensors; buttons switch the period |
| See the **temperature, lights and covers of one room** | [`sf-room-card`](#sf-room-card) — *SF · Room* | Give it a Home Assistant *area*, it finds the rest |
| See **who is at home**, the weather and the tariff at a glance | [`sf-home-banner-card`](#sf-home-banner-card) — *SF · Welcome banner* | A banner for the top of a dashboard |
| Watch **solar, grid and home power** live | [`sf-energy-flow-card`](#sf-energy-flow-card) — *SF · Energy flow* | Set up **Settings → Dashboards → Energy** first (see [Words you may meet](#words-you-may-meet)), or give it the sensors yourself |
| Read the **week, month or year** of energy, cost and solar | [`sf-report-card`](#sf-report-card) — *SF · Energy report* | Needs the **Energy dashboard** set up first; also makes an image to share |
| See **robot vacuums and lawn mowers** in plain words, and start or send them home | [`sf-robots-card`](#sf-robots-card) — *SF · Robots* | List your robots (the editor can detect them); a mower always asks twice before it starts |
| Know **which device uses the most** | [`sf-ledger-card`](#sf-ledger-card) — *SF · Energy by device* | Shows the energy and cost you already measure for each device: needs an energy sensor and a cost sensor per device, and a drop-down helper for the period (**Settings → Devices & services → Helpers → Create helper → Dropdown**) |
| Switch **lights, shutters, scripts, the vacuum** | [`sf-controls-card`](#sf-controls-card) — *SF · Controls* (buttons you choose and group yourself: lights, shutters, scripts, vacuum) | One list of buttons. For lights room by room, use *Room* below or the automatic dashboard's *Lights* view ([how to turn it on](#automatic-dashboard)) |
| See **one room at a time** (temperature, lights, shutters) | [`sf-room-card`](#sf-room-card) — *SF · Room* (one card per room) | Give it the room's *area* |
| See the **weather and the clock** | [`sf-weather-card`](#sf-weather-card) — *SF · Weather and clock* | Needs one `weather` entity |
| Watch your **cameras** | [`sf-camera-card`](#sf-camera-card) — *SF · Cameras* | |
| Follow an **electric car and its charger** | [`sf-vehicles-card`](#sf-vehicles-card) — *SF · Vehicles (EV charging)* | |
| Set the **heating by room**, or see **every room's temperature** | [`sf-climate-card`](#sf-climate-card) — *SF · Climate* · [`sf-radiators-card`](#sf-radiators-card) — *SF · Radiators* | *Climate* is for thermostats and air conditioners: it shows each room's temperature; its ± target buttons need one number (a *helper*) per room. *Radiators* is for heaters that offer presets such as eco / comfort and often have no temperature probe |
| Edit **day / night target temperatures** in one table | [`sf-setpoints-card`](#sf-setpoints-card) — *SF · Target temperatures table* | Advanced: you first create one number (a *helper*) per temperature — see [Words you may meet](#words-you-may-meet) |
| Be **warned loudly** (water leak, doorbell, alarm, power cut) | [`sf-alert-card`](#sf-alert-card) — *SF · Alert* | Calm and green when all is well; big red and pulsing on a leak, doorbell, alarm or power cut (to hide it when all is well, wrap it in a *Conditional* card from the card picker) |
| Find **weak batteries** | [`sf-cells-card`](#sf-cells-card) — *SF · Device batteries* | Finds your battery sensors by itself |
| See my **solar storage battery** | [`sf-battery-card`](#sf-battery-card) — *SF · Home battery* | |
| Know **if I should open the windows** | [`sf-air-card`](#sf-air-card) — *SF · Fresh air* | |
| Know **when a filter or a consumable** is due | [`sf-upkeep-card`](#sf-upkeep-card) — *SF · Upkeep* | |
| Follow a **washing machine** cycle | [`sf-cycles-card`](#sf-cycles-card) — *SF · Appliance cycles* | Needs a smart plug that measures power |
| See **what is playing** and control it | [`sf-media-card`](#sf-media-card) — *SF · Media* | |
| See **timers, reminders and the calendar** | [`sf-agenda-card`](#sf-agenda-card) — *SF · Agenda* | |
| Read the **latest events** of the house | [`sf-timeline-card`](#sf-timeline-card) — *SF · Timeline* | Doors, motion, leaks… in plain words |
| Check that my **automations** are healthy | [`sf-automations-card`](#sf-automations-card) — *SF · Automations* | |
| Monitor a **computer or a server** | [`sf-host-card`](#sf-host-card) — *SF · Server monitor* | |
| Use a **wall tablet** (Sonoff NSPanel Pro…) | [`sf-ns-card`](#sf-ns-card) — *SF · Wall tablet screen* | Changes with the time of day — see *Kiosk mode* there |
| Make any card a **small tile on my phone** | [`sf-launcher-card`](#sf-launcher-card) — *SF · Popup tiles*, or `phone: tile` on any card — [see it](#on-a-phone) | |

## Or pick the cards you want

Edit a dashboard → **Add card** → type **SF**. Each card arrives **already filled with your own entities** — your rooms and their thermostats, your lights, your weather, your calendars, your Energy dashboard counters — and every option is in the visual editor.

<p align="center">
  <img src="assets/anim/report.webp" alt="Energy report: the week against the week before, who consumes, an image to share" width="400"> <img src="assets/anim/air.webp" alt="Fresh air: should I open the windows, room by room" width="380">
</p>
<p align="center">
  <img src="assets/anim/weather.webp" alt="Weather and clock" width="255"> <img src="assets/anim/agenda.webp" alt="Agenda: timers, waste collection, next events" width="255"> <img src="assets/anim/media.webp" alt="Media: what is playing and the remote" width="255">
</p>
<p align="center">
  <img src="assets/anim/upkeep.webp" alt="Upkeep: when each filter or consumable will be due" width="380"> <img src="assets/anim/cycles.webp" alt="Appliance cycles: time left and cost of the washing machine" width="380">
</p>

On a **phone**, any card can fold itself into a tile that opens it in a bottom sheet — no second copy of the card to maintain ([see it](#on-a-phone)). On a **wall panel or a tablet**, `sf-ns-card` fills the screen and changes with the time of day — and says so when its data stops coming ([see it](#sf-ns-card)).

<p align="center">
  <img src="assets/ns-morning.png" alt="Wall panel, morning" width="200"> <img src="assets/ns-day.png" alt="Wall panel, day" width="200"> <img src="assets/ns-evening.png" alt="Wall panel, evening" width="200"> <img src="assets/ns-night.png" alt="Wall panel, night" width="200">
</p>

**Card empty, or showing “—”?** That means Home Assistant gave it no value for that entity (not set up, or offline) — see [Limitations](#limitations).

## Words you may meet

- **Entity** — one thing Home Assistant knows about: a lamp (`light.living_room`), a temperature sensor (`sensor.living_temperature`), a person… The visual editor lists them in drop-downs.
- **Area** — a room as defined in **Settings → Areas**. Cards such as *Room* and the automatic dashboard use them to find your devices.
- **Sensor** — an entity that measures something: a temperature, a power, a battery level.
- **Cover** — a shutter, blind, curtain, awning or garage door. **Scene** — a saved mood (several lights at once). **Preset** — a named heating setting such as eco or comfort. **Target temperature** (also *setpoint*) — the temperature you want.
- **Energy dashboard** — **Settings → Dashboards → Energy**, where you tell Home Assistant about your solar panels, grid meter and so on. Energy cards read it.
- **Helper** — a small value you create yourself, for the few cards that store a setting in one. To make a **Number** helper: **Settings → Devices & services → Helpers → Create helper → Number**, give it a name (for example *Living room target*, minimum 5, maximum 30), then, in the card's visual editor, open the room and choose the helper in its **Setpoint (input_number)** field. Set *Step* to 0.5 if your thermostat uses half degrees. One helper per room or per temperature.
- **Dashboard** and **card** — a dashboard is a page; a card is a block on that page. *SF · Home (automatic)* builds a whole dashboard; the other SF cards are blocks you add.
- **Visual editor / YAML** — every SF card can be set up by clicking in the visual editor. YAML is the same configuration written as text; the examples in this document use it only for reference.
- **Tile / popup** — a *tile* is a small summary square; tapping it can open a *popup* (a panel that slides up from the bottom of a phone).
- **Kiosk mode** — hiding Home Assistant's own top bar so a dashboard fills a wall tablet. See [`sf-ns-card`](#sf-ns-card).
- **Phone app / hard refresh** — the *Home Assistant app* is the official phone app. A *hard refresh* (Ctrl + Shift + R on a computer) makes the browser reload the cards after an update.
- **Marketplace** — Home Assistant's store for custom cards and integrations (**HACS** on older versions).

---

## Contents

- [Which card do I need?](#which-card-do-i-need) · [Words you may meet](#words-you-may-meet)
- [Features](#features) · [Installation](#installation) (Marketplace / HACS or manual)
- [The cards](#the-cards) · [Automatic dashboard](#automatic-dashboard) · [The SF family](#the-sf-family)
- [Visual editor](#visual-editor) · [Languages](#languages) · [Light theme](#light-theme) · [Look and accent](#look-and-accent) · [Layout](#layout) · [Accessibility](#accessibility) · [Numbers](#numbers)
- [Optional theme](#optional-theme) · [Requirements](#requirements) · [Security](#security) · [Development](#development)
- [About HACS and Marketplace](#about-hacs-and-marketplace) · [Limitations](#limitations) · [Ideas and feedback](#ideas-and-feedback) · [Credits](#credits) · [License](#license)

## Features

- **30 cards, one look** (neon, or `look: calm`) — cyan / amber / red / green neon on a deep‑blue background, Orbitron + B612 Mono fonts, corner brackets, scan lines, glow.
- **Cards that arrive filled** — added from the card picker, a card already shows your own rooms, thermostats, lights, weather or Energy dashboard counters; the editor shows what was picked, and flags an entity that no longer exists.
- **Visual editor for every card** — pick entities from drop‑downs, add / reorder / delete rooms, groups, tiles and devices with buttons. Advanced fields (service data, popup card…) stay editable as embedded YAML, and nothing you typed in YAML is ever lost by the editor.
- **Made for phones** — `sf-launcher-card` turns any card into a summary tile that opens in a bottom‑sheet popup (the phone's Back button closes it, `#hash` deep links work) — [see it on a phone](#on-a-phone).
- **Dynamic layouts** — the energy card re‑flows by itself for 2 or 12 devices, on a phone, a wall tablet or a wide desktop dashboard; idle devices can be hidden automatically and the number of displayed devices is capped.
- **Eleven languages** — English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese and Arabic (right-to-left), picked automatically from each user's Home Assistant profile (English for any other language).
- **Light or dark** — dark neon by default; `theme: light` or `auto` (follows the Home Assistant theme) per card, or once for all cards with a CSS variable.
- **Accessible** — keyboard and screen-reader friendly (real buttons, focus ring, Enter / Space), respects *reduce motion*, alert levels are spelled out, popups are proper dialogs.
- **No dependencies, no external resources** — one JavaScript file plus one small file per extra language, loaded only by the people who use it; the two fonts are embedded (SIL OFL).
- **Safe by design** — a missing, `unknown` or `unavailable` entity shows a grey "—" / "no data", never a fake "OK".

## Installation

### Option A — Marketplace (Home Assistant 2026.11 and later) or HACS

> On a Home Assistant older than 2026.11 there is no Marketplace: install **HACS** first (see [hacs.xyz](https://hacs.xyz)), then follow the same steps.

SF Cards is in the default catalogue, so there is nothing to add by hand:

1. Open **Marketplace** (or **HACS** on older versions).
2. Search for **SF Cards** and click **Download** (or **Install**).
3. **Reload your browser** (hard refresh, or close and reopen the Home Assistant app). Home Assistant loads the cards for you. On the mobile app, if an old version still shows after an update: **Settings → Companion app → Debugging → Reset frontend cache** on iOS (**Troubleshooting** instead of *Debugging* on Android; the label can vary with the app version).

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Cards&category=dashboard)

Updates then show up like any other update in **Settings**.

If your dashboards are in YAML mode, add the resource yourself (the exact URL is shown in **Settings → Dashboards → ⋮ → Resources** once installed):

```yaml
resources:
  - url: /hacsfiles/SF-Cards/sf-cards.js
    type: module
```

### Option B — manual

1. Download `sf-cards.js` **and the nine `sf-cards-i18n-*.js` files** from the [latest release](https://github.com/khrom06/SF-Cards/releases/latest) (or from [`dist/`](dist)) and copy them all to `/config/www/`. The language files are small and only loaded by the people who use that language; without them the cards show English (French and English are inside `sf-cards.js`).
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/sf-cards.js`, type **JavaScript module**.
3. Reload your browser.

Then edit a dashboard → **Add card** → type **SF**.

## The cards

Every card can be configured in the visual editor; the YAML below is just for reference. Optional entities that you leave out are simply not displayed. Entity ids are placeholders.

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

Home Assistant then asks SF Cards for the dashboard every time it is opened, so it always matches the house:

| View | What it shows | Built from |
|---|---|---|
| **Home** | Welcome banner, one tile per room (tap = the room in a popup), weather and clock, agenda, media, water leaks | areas, `person`, `weather`, `calendar`, `media_player`, moisture sensors |
| **Rooms** | Every room in full: temperature, presence, lights, covers, scenes | each area |
| **Climate** | Thermostats and the "should I open the windows?" verdict | `climate` entities, rooms with temperature + humidity |
| **Energy** | The energy report (and the live flow if you give the powers) | your **Energy dashboard** settings |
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

<img src="assets/anim/auto-lights.gif" alt="The Lights view: press All off, the tile asks to confirm, press again and every light goes off" width="440"> <img src="assets/anim/auto-covers.gif" alt="The Covers view: press Close all, confirm, and every shutter closes (the garage door is not listed)" width="440">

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
  energy: { grid: sensor.grid_power, solar: sensor.solar_power }     # live powers (W) → adds the energy flow card
  report: { grid: sensor.grid_kwh, solar: sensor.solar_kwh, export: sensor.export_kwh, cost: sensor.grid_cost }   # default: Energy dashboard settings
  home_cards:                                # your own cards, added to the home view
    - type: custom:sf-vehicles-card
      cars: [{ name: Car, soc: sensor.car_battery }]
  family: true                               # add the other SF cards you installed (see below)
  extra_views:                               # your own views, after the generated ones
    - title: Garden
      cards: []
```

**Other SF cards, on request.** With `family: true`, if you also installed cards of [the SF family](#the-sf-family), the automatic dashboard puts them where they fit: SF Heartbeat (silent sensors) and SF Copilot (automations to propose) in the System view, SF Trace (who opened, locked or armed it) in the Security view, SF Horizon in the Energy view when a solar forecast sensor exists, one SF Controls fan card per fan and its to-do card on the Home view. Off by default, so an existing automatic dashboard never changes by itself when you install one of them.

To go further than the options allow, use **⋮ → Take control**: Home Assistant turns the generated dashboard into a normal, editable one (it then stops following the house).

### sf-room-card

<img src="assets/anim/room.webp" alt="Room card, animated" width="390">

<img src="assets/room.png" alt="Room card: compact, standard and large sizes" width="780">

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

Without an area the card works with the entities you list. In a sections view, `grid_options: { columns: 6 }` puts two tiles side by side.

### sf-media-card

<img src="assets/anim/media.webp" alt="Media card, animated" width="460">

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

<img src="assets/anim/weather.webp" alt="Weather and clock card, animated" width="460">

**The weather with the time.** A large clock and the date, the current conditions (temperature, humidity, wind, feels-like, today's high and low), then the next hours with the rain risk and the next days. It uses the forecasts Home Assistant already has for your weather entity; the number of hours and days follows the width of the card.

```yaml
type: custom:sf-weather-card
weather: weather.home
# temperature: sensor.outdoor_temperature   # your own outdoor sensor instead of the weather entity's value
# clock: true
# forecast: both        # both | hourly | daily | none
# hours: 8              days: 5
# frost_below: 0        # °C: "Frost expected" when the next 14 hours go down to this (0 by default)
```

**Feels like** is the value your weather entity gives; when it gives none, the card computes it (Steadman apparent temperature) from the temperature, humidity and wind. **Winter line:** *Frost expected* (amber) when the next 14 hours reach `frost_below`, and *Risk of black ice* when it is 1 °C or less now and raining or sleeting.

### sf-agenda-card

<img src="assets/anim/agenda.webp" alt="Agenda card, animated" width="420">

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

<img src="assets/anim/report.webp" alt="Energy report card, animated: week, previous week, month, year" width="560">

**"How was the week?"** The energy report in plain words: consumption, solar used, autonomy and cost, each **compared with the period before**; one bar per day split into solar and grid, the heaviest day highlighted; who consumes; three facts worth knowing; and **an image of the report** (1080 × 1350, in the colours of your theme) to keep or send: on a phone or a tablet (touch screen) the button opens the system **share sheet** (messages, mail…); on a computer it downloads the PNG, as before. Week (7 days), month (30 days) or year (12 months), with a button to go back in time.

It reads the **long-term statistics** Home Assistant already keeps for energy counters (the same sensors as the Energy dashboard): nothing to install, and years of history are available at once.

```yaml
type: custom:sf-report-card
grid: sensor.grid_import_energy          # kWh counter: energy taken from the grid
solar: sensor.solar_production_energy    # kWh counter: solar production…
export: sensor.grid_export_energy        # …minus what went back to the grid = solar used by the home
# (if you have a "self-consumed solar" counter, give it as `solar` and leave `export` out)
cost: sensor.grid_import_cost            # money counter (optional)…
# price: 0.21                            # …or a price per kWh (number or entity; an estimate: one price for the whole period)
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
<td align="center" valign="top"><img src="assets/anim/robots-overview.gif" alt="Robots card: a vacuum cleaning at 42 %, heading back to base, then charging; another vacuum and a mower waiting at base" width="300"><br><sub><b>Plain words and battery.</b> A vacuum cleans, heads back, then charges.</sub></td>
<td align="center" valign="top"><img src="assets/anim/robots-mower-confirm.gif" alt="Robots card: the mower's Start asks to be pressed a second time, with an amber confirmation, a countdown and a Cancel button, then it mows" width="300"><br><sub><b>Tap Start twice.</b> A mower never starts with one tap. You can cancel.</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="assets/anim/robots-rain.gif" alt="Robots card: rain blocks the mower's Start; a mower already mowing shows It's raining with Return to base first" width="300"><br><sub><b>Rain protection.</b> When it rains the mower cannot start, and a working mower is offered "Return to base".</sub></td>
<td align="center" valign="top"><img src="assets/anim/robots-error-readonly.gif" alt="Robots card: a vacuum in error shows its cause and a Details button; read-only mode shows a badge and greyed buttons" width="300"><br><sub><b>Errors and read-only.</b> A robot in trouble shows the cause in red. Read-only mode turns every button off.</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="assets/anim/robots-map.gif" alt="Robots card: the Details panel shows the map of a vacuum and of a lawn mower" width="300"><br><sub><b>Optional map.</b> Tap <i>More</i>: the details panel opens with the robot's map.</sub></td>
<td></td>
</tr>
</table>

**Set it up**

1. **Install SF Cards first.** If you have not done it yet, follow [Installation](#installation) (about two minutes). This card is part of it.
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

<img src="assets/anim/bridge.webp" alt="Home banner card" width="780">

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

<img src="assets/anim/banner-checks.gif" alt="Home banner card: all normal with the checks it verified, a freezer too warm in red, a solar inverter fault and a silent garden sensor in amber, then many problems with the rest behind a button" width="780">

**Additional checks.** Besides leaks, doors, internet and mains voltage, the banner can watch anything you list under `checks`, or in the visual editor under **Additional checks** (no YAML needed). A check is an entity plus at least one rule: its normal states (`ok`) or abnormal states (`bad`), a minimum or maximum value (`min`, `max`), or the longest time without a state update (`stale`, in minutes). Each problem is a chip "name · reason", red (`severity: critical`) before amber; after six chips, a "+N" button reveals the others. Selecting a chip opens its entity when it has one.

- The verdicts are computed [like in the health card](#sf-health-card), but the banner is stricter about what it accepts, because green must mean "checked". These are amber, never counted as OK: an entry without a valid entity ("Entry to fix in the editor"), a check without any rule ("no rule"), a `min`, `max` or `stale` that is not a number, a `min` above `max` or a `stale` of 0 ("to fix"; a list there reads "Entry to fix in the editor"), a `min` / `max` on a state that is not a number, unless that state is listed in `ok` (it then stays green and `min` / `max` are not applied to it) ("state: …"), and the checks after the 60th ("Checks not evaluated").
- An entity that is missing, unavailable or unknown reads "no data", at the severity of its check.
- In the banner, `ok` and `bad` ignore spaces and case, read YAML `true` / `false` as `on` / `off` too, and compare numbers as numbers (`1` = `1.0`). A single text with commas (`ok: "on, wet"`) also matches each of its parts, while the items of a list are never split; a decimal comma (`ok: "4,5"`) is not split and is a check to fix ("to fix: ok 4,5"); a text of only commas and spaces is no rule. `ok` lists **all** the normal states: with `ok`, any state that is not listed is a problem, numbers included.
- `stale` looks at when Home Assistant last **updated the state**. A sensor that keeps reporting exactly the same value may not update it: choose a duration longer than its value can stay the same (a door contact may rest for days).
- Doors, leaks and internet: `doors` read `on`, `open`, `opening`, `closing`, `opened`, `ajar`, `tilted` as open and `off`, `closed` as closed; `leaks` read `on`, `wet`, `leak`, `detected` as a leak and `off`, `dry` as dry; `internet` reads `off`, `not_home`, `disconnected`, `down`, `offline` as down and `on`, `home`, `connected`, `up`, `online` as up (any case). Another state is amber and shown as it is ("Back door · state: locked"): for such an entity, use `checks` with your own normal states.
- "All normal" lists only what is configured and was checked. With nothing to check, the banner shows a neutral "No check configured" (also on the automatic dashboard of a home without leak sensor).

### sf-energy-flow-card

<img src="assets/anim/reactor.webp" alt="Energy flow card" width="780">

```yaml
type: custom:sf-energy-flow-card
solar: sensor.solar_power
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

No solar panels? Leave `solar` out: the solar node, the flow and the "solar autonomy" figure disappear. The same goes for the footer figures (`fossil`, `price`), the bridge's "solar left" / house mode, the hangar's flows and the ledger's solar share: **anything you don't configure is not displayed**.

The layout adapts to the number of visible devices and to the width: up to three columns on a wide card, a grid under the core on a phone.

### sf-climate-card

<img src="assets/anim/climate.webp" alt="Climate card" width="640">

```yaml
type: custom:sf-climate-card
mode: input_select.house_mode              # optional house-mode selector
min: 15                                    # dial range (defaults 15 – 30 °C)
max: 30
rooms:
  - name: Living room
    icon: mdi:sofa
    climate: climate.living_room
    temp: sensor.living_room_temperature   # optional (falls back to the climate entity)
    hum: sensor.living_room_humidity
    target: input_number.living_room_target # the ± buttons change this input_number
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

<img src="assets/anim/console.webp" alt="Controls card" width="640">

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

- `off_if_unavailable: true` (on `toggle`, `christmas` and `dimmer`): an entity with no state (unavailable or unknown) reads "off" instead of dimmed "no data". For a Zigbee bulb that is cut at the wall switch.

Without these options nothing changes.

```yaml
      - { kind: toggle, entity: light.living_room, label: Living room, hold_action: more-info }
      - { kind: dimmer, entity: light.hall, label: Hall, hold_action: navigate, navigation_path: /lovelace/lights }
```

On a `dimmer`, the long press goes on the bulb icon, so the name and the − / + buttons keep working:

<img src="assets/anim/hold-dimmer.gif" alt="Controls card with two dimmers: a tap on the bulb switches the Living room light, a long press on the bulb opens its page and leaves the light as it was" width="440">

On a `toggle`, a tap switches the light; a long press opens its page without switching it:

<img src="assets/anim/hold-action.gif" alt="Controls card: a tap switches the Living room light, a long press opens its page with brightness and colour and leaves the light as it was" width="440">

The `christmas` kind (left) next to a plain `toggle` that is on (middle) and one that is off (right):

<img src="assets/anim/fairy-lights.gif" alt="Controls card: an animated fairy-lights button next to a plain toggle that is on and one that is off" width="420">

Other options: card `subtitle`; group `span` (1–4 columns); item `color`, `digits`, `unit`; for `action`: `sub` and `confirm: "text"` (asks for a second tap); for `select`: `labels: { option: Label }`.

### sf-launcher-card

<img src="assets/anim/launcher.webp" alt="Launcher card" width="420">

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
    # users: [<user id>]     # optional: tile visible only to these users
    card:                    # any card: SF, standard Home Assistant (vertical-stack, history-graph…) or custom
      type: custom:sf-climate-card
      rooms: [ … ]
```

`summary: health` shows the verdict of a health card's checks on the tile ("All good" / "2 anomalies" + the first names; red and pulsing when a critical check fails): put the `sf-health-card` config in the tile's `card`.

With `mode_entity` (any `input_select` / `select` / `sensor`, e.g. Morning / Day / Evening / Night) the tiles whose `modes` list the current state move to the front and get a brighter outline; the order changes back when the mode changes. Without `mode_entity`, or when the entity is unavailable or matches no tile, nothing changes.

#### On a phone

**The simplest way: `phone: tile` on the cards themselves.** Keep one dashboard and one configuration per card. On a screen narrower than 768 px (the "mobile" size of Home Assistant's screen conditions; most phones held sideways are wider and get the full card) the card becomes a summary tile — two per row — that opens the full card in the bottom sheet; on a tablet or a computer it stays the full card. In the visual editor: **On a phone → A tile that opens the card**.

<img src="assets/anim/phone-tile.gif" alt="On a phone: three cards with phone: tile are three summary tiles; a tap opens the Climate card in a bottom sheet, the close button brings the tiles back" width="300">

```yaml
type: custom:sf-climate-card
phone: tile                 # absent or "card": the full card everywhere (the default, nothing changes)
phone_name: Climate         # optional (default: the card's title, or its kind)
phone_icon: mdi:thermostat  # optional
rooms: [ … ]
```

The tile shows the same summary as a launcher tile (average temperature, consumption, lights on, cars, motion…), the phone's Back button closes the sheet, and turning the phone or resizing the window switches between the tile and the card (an open sheet closes). Not offered on the full-frame alert card (an alert must never hide behind a tile), the launcher and the wall-panel card. If you give the card a fixed height in a sections view (`grid_options: { rows: … }`), the tile keeps that height: leave `rows` out, or put the phone layout in its own section.

**The launcher**, for a page of tiles you arrange yourself:

<img src="assets/phone.webp" alt="A phone dashboard: a banner and six summary tiles, and the Climate card open in a bottom sheet" width="560"> <img src="assets/anim/phone.webp" alt="Tapping a tile: the card rises from the bottom, then slides back down" width="270">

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

<img src="assets/anim/alert.webp" alt="Alert card: a water leak turns the whole frame red" width="520">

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

<img src="assets/anim/hangar.webp" alt="Vehicles card" width="640">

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

<img src="assets/hangar-multi.png" alt="Vehicles card with three cars and two chargers" width="420">

```yaml
chargers:
  - { name: Garage,   connected: sensor.garage_status,   charging: sensor.garage_status,   power: sensor.garage_power,   current: number.garage_current }
  - { name: Driveway, connected: sensor.driveway_status, charging: sensor.driveway_status, power: sensor.driveway_power, mode: select.driveway_mode }
```

**Works with any charger and car integration.** "Plugged in" and "charging" accept `on` / `off` but also the status words most chargers publish — `Charging`, `Connected`, `Plugged in`, `Awaiting start`, `SuspendedEV`, `Charge done`… (case, spaces and dashes are ignored). If your brand uses something unusual, list the words in `connected_states` / `charging_states`. No status sensor at all? The card falls back on the charger power (above 50 W = charging). The car's own `charging` entity accepts the same words (`charging_states` per car).

### sf-machines-card

<img src="assets/anim/machines.webp" alt="Machines card" width="640">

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

<img src="assets/anim/cells.webp" alt="Device batteries card" width="640">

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

<img src="assets/anim/assistant.webp" alt="Assistant card" width="520">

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

<img src="assets/anim/host.webp" alt="Host card, dark theme" width="420"> <img src="assets/host-light.png" alt="Host card, light theme" width="420">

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

<img src="assets/anim/upkeep.webp" alt="Upkeep card" width="560">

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
```

### sf-air-card

<img src="assets/anim/air.webp" alt="Fresh air card" width="560">

**"Should I open the windows?"** One clear verdict — *open wide*, *quick airing*, *not needed*, *keep closed* — with its reasons and the best hour of the next 12. Moisture is compared in **absolute humidity** (g/m³): 80 % outside at 5 °C is drier than 55 % inside at 21 °C, so airing really does dry the house. It also weighs CO₂, indoor and outdoor fine particles (PM2.5), rain, wind, and whether opening would chill (or heat) the house.

- **One room or several.** With `rooms:` every room gets its own line and verdict, the outside is shared, and the most urgent room leads the window animation.
- **Open-plan spaces.** One sensor often covers several rooms (living room + kitchen + dining): list them in `areas` and they are shown under the room name.
- **Window sensors.** Add the room's window / door contacts in `openings`: the card confirms *airing* when it is the right time, says *close it* once a quick airing has lasted long enough, and *close it!* when the window should not be open at all.
- Thresholds can be set for the whole card or per room (a bathroom can tolerate more humidity).
- **Winter warnings.** Add `heating: climate.living_room` to a room: if one of its `openings` stays open for 10 minutes (`heating_open_min`) while that thermostat is heating, the room shows **Heat lost**. And when a room's humidity stays at or above 65 % (`mold_max`) for 4 hours in a row (`mold_after_h`), the card says **mold risk** and for how long (read from the humidity sensor's history, one request every 10 minutes and only while the humidity is that high). Both only inform: nothing is switched. The duration is a minimum (for example *28 h+*) when the whole history the card looked at is above the limit. A bathroom or a kitchen needs a higher `mold_max` (for example 75), otherwise every shower would warn.

<img src="assets/anim/winter.gif" alt="Winter warnings: frost expected on the Weather card, then heat lost through an open window and a mold risk on the Fresh air card" width="420">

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

<img src="assets/anim/automations.webp" alt="Automations card" width="560">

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

<img src="assets/anim/cycles.webp" alt="Appliance cycles card" width="560">

**"When will the washing machine be done?"** All you need is a smart plug that measures power. The card finds the cycles in the power history, then shows the one running — an animated drum, elapsed time, **expected end** learnt from the previous cycles, energy and cost so far — or the last one (finished X min ago, duration, kWh, cost), with the power curve and the week's count. Works for washing machines, dryers, dishwashers, ovens, towel heaters…

```yaml
type: custom:sf-cycles-card
title: Appliances
price: sensor.electricity_price      # €/kWh: an entity or a number (optional)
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

<img src="assets/anim/health.webp" alt="Health card" width="520">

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

<img src="assets/anim/timeline.webp" alt="Timeline card" width="520">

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

<img src="assets/anim/trend.webp" alt="Trend card" width="520">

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
title: Solar: forecast and real
window: today
ranges: [today, 24, 168]
series:
  - { entity: sensor.solar_power, name: Real, unit: W, factor: 1000 }   # a kW sensor, brought to W
  - { entity: sensor.energy_production_today, attribute: watts, name: Forecast, unit: W }
```

A series that did not change during the window (a parked car, a stable setpoint) is drawn as a flat line up to now. With `axis: right` on some series (and not on others) both scales are shown, left and right, on one chart.

### sf-battery-card

<img src="assets/anim/battery.webp" alt="Battery card" width="420">

Home battery. Everything is optional — only configured entities are shown, and without `soc` or `power` the card hides itself.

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

<img src="assets/batteries.png" alt="Battery card with two batteries" width="420">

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

<img src="assets/anim/radiators.webp" alt="Radiators card" width="420">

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

<img src="assets/anim/camera.webp" alt="Camera card" width="520">

```yaml
type: custom:sf-camera-card
refresh: 5
cameras:
  - { entity: camera.front, name: Front, motion: binary_sensor.front_motion, persons: sensor.front_person_count, review: sensor.front_review_status }
```

`motion` takes one sensor, or a list: any of them being on shows **MOTION**. Cameras with AI detection often raise their *person* sensor without the generic motion one, so list both:

```yaml
  - { entity: camera.front, name: Front, motion: [binary_sensor.front_motion, binary_sensor.front_person] }
```

### sf-setpoints-card

<img src="assets/anim/setpoints.webp" alt="Target temperatures table card" width="520">

On a phone the table switches to a compact layout (tap a value to edit it, no +/- buttons); if the programs still do not fit, the table scrolls sideways and the right edge fades to show there is more.

<img src="assets/anim/setpoints-phone.gif" alt="Setpoints card on a phone: every program fits on screen, a tap on a value opens the editor, + raises it, Apply saves" width="260">

With `times`, the hour each program starts can be changed right on the card:

<img src="assets/anim/setpoints-times.gif" alt="Setpoints card: changing the hour the day and the night programs start" width="520">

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

<img src="assets/anim/ledger.webp" alt="Energy by device card" width="520">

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

<p align="center"><img src="assets/anim/ns-doors.gif" alt="Wall panel at night: the garage door opens, an amber notice appears, then the cellar garage door opens too, then both close" width="360"></p>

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
  price: sensor.electricity_price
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

Block names: `matin: [weather, cars, rooms, shortcuts]` · `jour: [energy_orb, energy_stats, energy_dec, fridge]` (only with `energy.solar` set) · `soir: [tiles, day, cars]` · `nuit: [sentinel, rooms]`. You only need to list the ones you want to move — anything you leave out keeps its place, nothing can disappear by a typo or an outdated list. Morning and Day keep a fixed 2×2 grid (reordering changes which of the 4 cells a block lands in — a block moved out of its usual, bigger cell gets the smaller one instead, the same way a real dashboard would resize it); Evening and Night size each row to what is actually in it, in the order you chose, so an unused block never leaves an empty gap.

**One combination to avoid:** on the Day screen, `energy_stats` (the three stacked Home / Charger / Grid tiles) is designed for the tall cell. Move `energy_orb` or `fridge` into the small cell instead — both were checked there and stay readable; `energy_stats` wasn't, and its text can run into itself if forced into the small cell.

The evening tiles (`tiles:`, up to 6) and this `layout` option were both verified with real screenshots at 2, 4 and 6 tiles and several custom orders, not just read from the code.

<p align="center"><img src="assets/ns-evening.png" alt="Evening mode" width="300"></p>

## The SF family

Separate repositories in the same look, each installed on its own from the Marketplace. They sit side by side with SF Cards on a dashboard, and the [automatic dashboard](#automatic-dashboard) adds them where they fit with `family: true`.

| Repository | What it answers |
|---|---|
| [SF Copilot](https://github.com/khrom06/SF-Copilot) | *"What do I keep doing by hand?"* Finds your routines in the history and proposes the automation, with a dry run first. Local, no cloud, no AI. |
| [SF Heartbeat](https://github.com/khrom06/SF-Heartbeat) | *"Which sensor went quiet?"* A sensor that keeps its last value for hours never turns `unavailable`: this card and its two blueprints catch it. |
| [SF Trace](https://github.com/khrom06/SF-Trace) | *"Who or what changed that?"* The origin of each change: a person, an automation, a service, the device itself. |
| [SF Horizon](https://github.com/khrom06/SF-Horizon) | *"When should I start the dishwasher?"* Solar forecast, off-peak windows and the best time to run a heavy load. |
| [SF Controls](https://github.com/khrom06/SF-Controls) | A fan card, a bar gauge card and a to-do card. |
| [SF Flux](https://github.com/khrom06/SF-Flux) | A blueprint that runs your big loads on your solar surplus (priorities, hysteresis, fail-safe). |

## Visual editor

Edit a dashboard, open any SF card and switch to the **visual editor**:

- fields are real Home Assistant pickers (entities filtered by domain, icons, numbers, toggles);
- **Help in the editor** (robots card first, the other cards follow): a short sentence under each option says what it does, and the **? Help** button at the top opens a help page for that card in your browser, in your language. The link only carries the card name and the language, nothing about your home (like any web page, it is served by GitHub Pages, which sees the visit). You can also open it yourself: [Robots card help](https://khrom06.github.io/SF-Cards/help.html?card=sf-robots-card) (use the *Language* menu to switch);

<table><tr>
<td align="center" valign="top"><img src="assets/anim/help-editor.gif" alt="Robots card editor: a short sentence under every option, the settings you rarely change folded away with their help, then the ? Help button opens the help page in the browser" width="300"><br><sub><b>Help in the editor.</b> A sentence under each option, and a <b>? Help</b> button.</sub></td>
<td align="center" valign="top"><img src="assets/anim/help-languages.gif" alt="The help page of the robots card shown in English, French, German and Arabic (right to left)" width="300"><br><sub><b>Your language.</b> The same page in 11 languages, right to left for Arabic.</sub></td>
</tr></table>

- lists (rooms, groups, items, tiles, devices, cameras…) have **+ Add**, **↑ / ↓** and a **two‑tap Delete** (the first tap arms it, so you can't delete by accident);
- in the launcher, each tile's popup content is chosen from a menu and edited with the *editor of that card*, nested;
- rarely used fields (service data, shortcuts…) are YAML boxes inside the form;
- the editor changes the configuration in place and never drops a field it doesn't know;
- **Fill from a device** — in the vehicle, charger and battery editors, pick a Home Assistant *device* and the empty fields are filled with its entities, found from their type (`device_class`, unit, name): battery level, range, power, plug, current… It is a **cautious** best guess: a field is only filled when exactly one entity matches or one matches the expected name (several candidates and no clear winner = left empty); it skips hidden entities, 12 V batteries, odometers, connectivity sensors and *pause / lock / schedule* switches; the sign of a battery's power is not guessed (check `invert`). It **never overwrites** a field you already filled, and a Home Assistant notification tells you how many fields were filled — always check the result. Needs Home Assistant's entity registry (`hass.entities`, Home Assistant 2023.3 or newer);
- every card has a **Theme** field (dark / light / auto);
- an entity id that **does not exist** in Home Assistant (renamed or removed: the usual reason for a card showing "no data") is named in the banner at the top of the editor;
- a card added from the card picker **arrives filled** with entities of your home (found from your areas, device classes and Energy dashboard settings, like the automatic dashboard), so you start from your house instead of an empty form.
- **Mandatory fields** are marked with a red bar and a red asterisk (for example the thermostat of a room, the camera of a camera entry). An amber banner at the top of the editor lists what is still missing, and a card with nothing useful to show displays **Card to complete** with the same list instead of an empty frame. The rules are lenient: only a card that would display nothing is flagged.

## Languages

The cards speak **English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese (simplified) and Arabic**. The language follows the **Home Assistant profile of the person looking at the dashboard** (*Profile → Language*), so two users of the same dashboard can see two languages. If HA is set to any other language, the cards fall back to **English**. Date and time formats follow the same locale.

Regional variants (`pt-BR`, `zh-Hans`…) use the language of the same family. Arabic switches the cards to right-to-left; diagrams and dials keep their natural orientation.

Texts coming from your own configuration (titles, labels, names) are of course shown as you typed them.

> The languages were chosen from available proxies (Home Assistant publishes no usage statistics per language): the countries behind most downloads and website traffic, and the languages of the HA frontend. The translations were written by Claude; **native speakers are very welcome to review and correct them**.

French and English are inside `sf-cards.js`; each other language is a small file next to it (`sf-cards-i18n-de.js`…), installed with the release and loaded only by the people who use it, so nobody downloads ten languages to read one.

Want another language, or a better translation? All the texts live in one table, [`src/03-i18n-data.js`](src/03-i18n-data.js) (*id → `[French, English, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese, Arabic]`*). Pull requests are welcome.

## Light theme

The cards are dark neon by default. For a light dashboard:

```yaml
type: custom:sf-energy-flow-card   # any SF card
theme: light                  # dark (default) | light | auto
```

- `auto` follows the Home Assistant theme: light when HA is in light mode, dark otherwise.
- **Set it once for every card**: add `sf-theme: light` (or `auto`) to your Home Assistant theme — HA turns every theme key into a CSS variable, here `--sf-theme` — then leave `theme` out of the cards (a `theme` set on a card always wins).
- The light variant is a **real palette** (not a colour inversion): every colour is a CSS custom property (`--sf-*`) defined for dark on `:host` and overridden for light, so text contrast, tints and glows are tuned for a light background and images/camera snapshots are never touched.
- In a launcher popup, the sheet gets a light look and SF cards switch to light themselves; other cards (standard Home Assistant cards) keep their own look.
- The wall-panel card (`sf-ns-card`) is dark-only by design (always-on screen).
- No filter is involved any more, so animations cost the same in both themes.

## Look and accent

<p align="center"><img src="assets/looks.png" alt="The same room card: neon, calm dark, calm light, amber accent, pink accent on light" width="820"></p>

Two options work on **every** card, without changing its layout:

```yaml
type: custom:sf-room-card     # any SF card
look: calm                    # neon (default) | calm
accent: amber                 # amber | green | pink | red | any #rrggbb colour
```

- **`look: calm`** keeps the layout, fonts and colours but removes the glow, the corner brackets, the scan lines and the blinking dot. It reads better on a wall screen at night and sits well next to standard Home Assistant or Mushroom cards. Combine it with `theme: light` for a plain light card.
- **`accent`** replaces the main cyan. The four presets follow the dark and light palettes (readable in both); a custom `#rrggbb` is used as is.
- **Set them once for every card**: add `sf-look: calm` and / or `sf-accent: amber` to your Home Assistant theme (like `sf-theme`), then leave the options out of the cards. An option set on a card always wins.
- Both are in the visual editor of every card ("Style" and "Accent colour").
- `sf-radiators-card` already had an `accent` option (the colour of the radiators): it keeps that meaning there; use the theme variable to recolour its frame.

## Layout

The cards **adapt their arrangement to the room you give them** (their own width, not the screen's), and fill the height of their cell — something Home Assistant does not do for custom cards on its own. The energy flow and climate cards reorganise themselves; the tile cards (equipment, sensor batteries, radiators, cameras) use balanced columns; every card stretches to a taller cell.

<p align="center"><img src="assets/layout.png" alt="Energy flow and climate cards side by side, same height, in a Home Assistant sections view" width="820"></p>

- **Even rows**: house modes in as many columns as fit, evened out (6 modes → 3 + 3), rooms and tiles on balanced columns (5 → 3 + 2); icon-only modes when very narrow; long labels end with "…".
- **Equal heights** (sections view): drag the card's resize handle taller, or set `grid_options: { rows: 13 }`: the content takes the extra height (the energy flow spreads out, the rooms grow). Give the cards side by side the same number of rows and they line up (any SF card). In a cell shorter than the content the card scrolls instead of cutting controls off.
- Equal heights work in a **sections** view and in a **panel** view (the card fills the screen). Home Assistant does not stretch custom cards inside a `horizontal-stack`; use a sections view there.
- **Width in a section**: set `grid_options: { columns: full }` to use the whole width of a section of 2 or more columns (the Home Assistant default is half a section).
- It is safe: only a change in the number of columns triggers a redraw, never every pixel, so resizing cannot loop or restart the animations. `./test/run.sh` checks columns, overflow, equal heights and the absence of render loops.

## Accessibility

Everything clickable is a real button for keyboards and screen readers (role, focus ring, **Enter / Space**, a name read aloud, `aria-pressed` on selectors). Popups are dialogs: the focus moves in and comes back, **Esc** closes. Alert levels are spelled out ("critical", "warning") instead of relying on colour alone. With *reduce motion* enabled in your system, animations are switched off, and touch screens get larger tap targets.

## Numbers

Decimals follow the language of your Home Assistant profile (`20,5 °C` in French, `20.5 °C` in English), with Latin digits everywhere and no thousands separator.

## Optional theme

[`themes/sf_hud.yaml`](themes/sf_hud.yaml) dresses the **native** Home Assistant cards (history graphs, logbook, entities lists…) in the same colours. Copy it to `/config/themes/` (with `frontend: themes: !include_dir_merge_named themes` in `configuration.yaml`), reload themes, then set `theme: SF HUD` on a view.

## Requirements

- **Home Assistant** — three different things:
  - **Supported (declared minimum): 2024.11 and later.** This is the oldest release the automated end-to-end test is run against; a bug on 2024.11 or later is a bug to report.
  - **Tested end to end** (a real Home Assistant, all cards rendered, every editor opened, the automatic dashboard): 2024.11, 2025.6, 2026.1, 2026.10 and 2026.11. The continuous integration runs the latest stable, 2026.1, 2025.6 and 2024.11 on every change, and the beta for information only.
  - **Not verified:** anything older than 2024.11 (it may work, nothing checks it; the *Fill from a device* editor feature needs the entity registry in the frontend, about 2023.3 and newer), and the iOS / Android companion apps beyond the web view they use (they follow the browser line below).
- **Browser**: Chrome / Edge 111+, Safari 16.2+, Firefox 113+ (the cards use `color-mix`; the Home Assistant mobile apps follow their system web view).
- No extra resources: the cards and their fonts are one file; they only load what your Home Assistant provides (for instance camera pictures).

## Security

Text that comes from entities (names, states, units, picture URLs) is always escaped before it is displayed and never interpreted as HTML; image URLs must start with `/`, `http://`, `https://` or be a base64 `data:image/` (PNG, JPEG, GIF, WebP) — never `javascript:`. All values from the configuration that end up in HTML attributes are escaped too, CSS values (`color`, `accent`, `span`) only accept safe forms (hex, colour name, `rgb()` / `hsl()`, `var(--x)`), and regular expressions (`include_pattern` / `exclude_pattern`) are limited and refused when they could freeze the browser. The charger controls are off unless you set `controls: true`. The cards only call the Home Assistant services you configured (`switch`, `number`, `select`, `scene`, `script`, `climate`, `light`, `cover`…) with the entities you configured. **Treat shared YAML like shared code:** like Home Assistant's own `call-service` tap action, an `action` item or a `switch_script` calls whatever service its configuration says, under whatever label it shows — read a configuration you copied from the internet before pasting it. Please report a vulnerability privately through GitHub's *Security → Report a vulnerability*.

## Development

```bash
./test/run.sh    # build check, 660 render snapshots, lint, layout, and in headless Chrome: render, security, lifecycle, requests, robustness, accessibility
node scripts/bench.mjs --throttle 4    # optional: benchmark (render cost, requests, memory) with a CPU slowed down like a tablet
```

See the [changelog](CHANGELOG.md) for what changed in each version.

## About HACS and Marketplace

Since **Home Assistant 2026.11**, HACS ships inside Core as **Marketplace**. Existing HACS installations (repositories, update entities, dashboard resources) are migrated automatically, and SF Cards is listed in the default catalogue there. Custom cards are still community content: Home Assistant does not test or support them.

SF Cards is a plain JavaScript dashboard resource, so it works the same way with Marketplace, with HACS on older versions, or installed manually.

Sources: [Matter Alpha — "Home Assistant embraces HACS into core as the marketplace"](https://www.matteralpha.com/news/home-assistant-embraces-hacs-into-core-as-the-marketplace) · [Home Assistant community thread on integrating popular HACS custom cards into standard cards](https://community.home-assistant.io/t/integrating-popular-frontend-custom-cards-on-hacs-to-standard-ha-cards/741706).

## Limitations

- Home Assistant versions: see [Requirements](#requirements) for what is supported, tested and not verified. Developed on 2026.11 with Chrome and the iOS / Android companion apps.
- Some code comments in `src/` are still in French (the UI itself is translated).
- Screenshots use fictional demo data.
- Not validated on real hardware yet: a physical battery (the solar / grid split of the battery origin was tested with simulated values, and is shown with "≈" because it is estimated), low-power tablets, Safari / iOS beyond the companion app's web view, and real screen readers (accessibility is checked by automated tests only). Reports from these setups are very welcome.
- Automated render tests (`./test/run.sh`, headless Chrome) cover every card, the visual editors (with a mock `ha-form`) and the 11 languages; everything was also tried on real installations. A real Home Assistant is driven by the end-to-end workflow on the versions listed under [Requirements](#requirements).

## Ideas and feedback

SF Cards is shaped by the people who use it. In [Discussions](https://github.com/khrom06/SF-Cards/discussions):

- 💡 **[Ideas](https://github.com/khrom06/SF-Cards/discussions/categories/ideas)** — a new card, an option, a layout, a language. Add a 👍 to the ideas you want most: the most voted ones are looked at first.
- 🖼️ **[Show and tell](https://github.com/khrom06/SF-Cards/discussions/categories/show-and-tell)** — share a screenshot of your dashboard.
- ❓ **[Q&A](https://github.com/khrom06/SF-Cards/discussions/categories/q-a)** — help with a setup.
- 🗣️ **[Remarks and criticism](https://github.com/khrom06/SF-Cards/discussions/1)** — what is confusing, ugly, slow or missing.

Found a bug? Open an [issue](https://github.com/khrom06/SF-Cards/issues/new/choose) with your versions and the card's YAML.

## Credits

- **Made with Claude**, Anthropic's AI, through Claude Code: the code, the visual editors, the translations, the screenshots pipeline and this README were written by Claude, from the ideas and requests of khrom06.
- **Ideas, direction, testing and feedback: [khrom06](https://github.com/khrom06)** — the sci‑fi look, the phone popups, the dynamic energy layout, the "hide what consumes nothing" idea, the languages, and a long list of *"what if we…?"* that shaped every card. Many of the best details here are theirs.
- Fonts: **Orbitron** (© The Orbitron Project Authors) and **B612 Mono** (© The B612 Project Authors), both under the SIL Open Font License 1.1 — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Icons: Home Assistant's Material Design Icons.

## License

[MIT](LICENSE) © khrom06. Embedded fonts are under the [SIL OFL 1.1](THIRD_PARTY_NOTICES.md).
