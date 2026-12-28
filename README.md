<p align="center"><img src="assets/logo.png" alt="SF Cards logo" width="128"></p>

# SF Cards

**A sci‑fi "HUD" look for Home Assistant — and a whole dashboard in two clicks.** For anyone who wants a good-looking Home Assistant dashboard **without writing YAML**, beginners included: 30 cards, a visual editor for every one of them, 11 languages, a glowing style or a calm one.

[![Marketplace](https://img.shields.io/badge/Marketplace%20%2F%20HACS-default-41BDF5.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Cards&category=dashboard)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Languages](https://img.shields.io/badge/languages-11-00e5ff)
[![Live demo](https://img.shields.io/badge/live-demo-2bff88)](https://khrom06.github.io/SF-Cards/)
[![Ideas and feedback](https://img.shields.io/badge/ideas%20%26%20feedback-share%20yours-ffb300)](https://github.com/khrom06/SF-Cards/discussions/categories/ideas)

<p align="center">
  <img src="assets/auto-home.webp" alt="The automatic SF · Home dashboard on a demo house: welcome banner, one tile per room, weather and agenda" width="780">
</p>

### 🎨 Your colours, on one card or on all of them

Press the pencil ✏️ at the top of your dashboard, edit a card, open **Colours and style**, then pick a background and a colour. One more button gives them to **all your SF cards**. Nothing to type, and you can go back at any time.

<p align="center">
  <img src="assets/anim/colors-everywhere.gif" alt="Open a card, choose your colours, pick a background and a colour, press twice: the four cards change together" width="300">
</p>

**New: the Glass style.** Your cards let the background picture of your dashboard show through. Three levels of transparency, and the main text stays readable. [Add a background picture](docs/customization.md#glass)

<p align="center">
  <img src="assets/anim/style-glass.gif" alt="In a card, choose the style Glass, then the transparency, then use it for all the cards" width="300">
</p>

[How it works, and how to match your Home Assistant theme](docs/customization.md#colours) · [Try it live](https://khrom06.github.io/SF-Cards/)

<p align="center">
  <img src="assets/auto-rooms.webp" alt="The rooms view of the automatic dashboard: rooms grouped by floor, with climate, lights and shutters" width="780">
</p>

<p align="center"><sub>Both views were built on their own from the areas of the Home Assistant demo house: no card placed by hand.</sub></p>

> **▶ [Try every card live, with fake data](https://khrom06.github.io/SF-Cards/)** — no install, 11 languages, and your own colours.
>
> ⭐ **Like it? A star on GitHub is the easiest way to help other Home Assistant users find SF Cards.**

> **Too flashy?** In the visual editor of a card, open **Colours and style** and choose *Calm*: same layout, without the glow, scan lines and corner brackets. **Movement bothers you, or your wall tablet gets hot?** Set **Animations** to *Off*. [Details, and how to set it once for every card](docs/customization.md#look-and-accent).

## Installation

You need Home Assistant **2024.11 or later** and about two minutes. Home Assistant calls a dashboard block a *card* and a thing it knows about (a lamp, a sensor…) an *entity*; the [glossary](docs/glossary.md) explains these words and others.

**With the Marketplace (Home Assistant 2026.11 and later)** — nothing to add by hand, SF Cards is in the default catalogue:

1. Open **Settings → Marketplace** and search for **SF Cards**.
2. Open it and press **Install**.
3. **Reload your browser** (a hard refresh: Ctrl + Shift + R, or Cmd + Shift + R on a Mac). In the phone app, close and reopen it; if an old version still shows after an update, use **Settings → Companion app → Debugging → Reset frontend cache** (iOS) or the same menu under **Troubleshooting** (Android; the label varies with the app version).
4. Show something: **Settings → Dashboards → Add dashboard → SF · Home (automatic)** builds a whole dashboard from your areas (its *Lights* and *Covers* views are not in the default list: they are added only on request, [see how](docs/cards.md#automatic-dashboard)); or edit any dashboard, press **Add card** and type **SF** to pick a card ([which one?](#which-card-do-i-need)).

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Cards&category=dashboard)

Updates then show up like any other update in **Settings**.

<details>
<summary><b>It is not in the list?</b></summary>

In the Marketplace, choose **Add from link** and paste `https://github.com/khrom06/SF-Cards`, category **Dashboard**. The Marketplace may ask you to connect a (free) GitHub account first.

</details>

<details>
<summary><b>Older Home Assistant: install with HACS</b></summary>

Before 2026.11 there is no Marketplace: install **HACS** first (see [hacs.xyz](https://hacs.xyz)), then search for **SF Cards** there, press **Download**, and continue at step 3. If your dashboards are in YAML mode, add the resource yourself (the exact URL is in **Settings → Dashboards → ⋮ → Resources** once installed):

```yaml
resources:
  - url: /hacsfiles/SF-Cards/sf-cards.js
    type: module
```

</details>

<details>
<summary><b>Manual install (no Marketplace, no HACS)</b></summary>

1. Download `sf-cards.js` **and the nine `sf-cards-i18n-*.js` files** from the [latest release](https://github.com/khrom06/SF-Cards/releases/latest) (or from [`dist/`](dist)) and put them all in the **`/config/www/`** folder (use the File editor, Samba or SSH add-on). **If `www` does not exist, create it, then restart Home Assistant once**: the folder is only served after a restart. Everything in `/config/www/` is available at the address `/local/…`. The language files are small and only loaded by the people who use that language; without them the cards show English (French and English are inside `sf-cards.js`).
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/sf-cards.js`, type **JavaScript module**.
3. Reload your browser (Ctrl + Shift + R), then edit a dashboard → **Add card** → type **SF**.

</details>

## It doesn't work?

Most problems come from one of these.

- **A red box says `Custom element doesn't exist: sf-room-card`** (or another `sf-…-card`). The browser has not loaded the card file. Check, in this order:
  1. **The resource exists.** Open **Settings → Dashboards → ⋮ → Resources**. A line ending in `sf-cards.js` must be there, with the type **JavaScript module** (not *Stylesheet*). Marketplace / HACS installs add it for you (`/hacsfiles/SF-Cards/sf-cards.js`); a manual install needs `/local/sf-cards.js` added by hand. If it is missing, add it.
  2. **The file really is served.** Type the address of the resource after your Home Assistant address (for example `http://homeassistant.local:8123/local/sf-cards.js`) in a new browser tab: you should see JavaScript, not `404: Not Found`. A 404 on a manual install means the file is not in `/config/www/` (see the manual install above).
  3. **Force a reload.** Hard refresh with Ctrl + Shift + R (Cmd + Shift + R on a Mac). The phone app keeps its own cache: **Settings → Companion app → Debugging → Reset frontend cache** (iOS; **Troubleshooting** on Android), or close and reopen the app.
  4. **No `.gz` next to the `.js`.** Home Assistant can serve a `sf-cards.js.gz` found beside `sf-cards.js` instead of the `.js`, so an old compressed copy hides the new version. Delete every `sf-cards*.js.gz` in `/config/www/` (or `/config/www/community/SF-Cards/`) and reload.
- **The card shows "—" or "no data" everywhere.** The card works, but Home Assistant gave it no value: the examples in this documentation use made-up names such as `sensor.solar_power`, and **your entities have other names**. Pick yours in the visual editor (a name that does not exist is flagged in a banner at the top of the editor). To see the real names: **Settings → Devices & services → Entities**, search, and read the **Entity ID** column. Also check that the entity is not *unavailable* (a device that is offline), and that its state is a real number: a card that needs a number shows "no data" for a date, a time such as `12:30` or a text such as `3 days` (a number followed by a short unit such as `21.5 °C` or `62 %` is fine).
- **A camera says "offline" or "frozen".** *Offline*: the picture could not be loaded (the camera or its integration is down). *Frozen for N min*: the camera answers but sends no new picture. Check the camera in Home Assistant itself first.
- **A tile asks "Confirm?" before it switches.** That is intended for locks, valves, garage doors, gates and doors: press again within 4 seconds. An alarm panel, or a lock with a code, opens a window where you type the code instead.
- **A line under a card says "1 entity not found: sensor.x".** The card is set up with an entity that Home Assistant does not have: a typo, an entity that was renamed or deleted, or an example name copied from this documentation. Check the name in **Settings → Devices & services → Entities**, or pick the entity again in the visual editor. The line shows when *every* entity of the card is missing, or, while you edit the dashboard, when only some are; on a card that works it never appears.
- **The energy flow card is empty.** It needs **power** sensors in **W**, not kWh counters: see [Which sensors does a card need?](docs/cards.md#which-sensors-does-a-card-need).
- **The card says "Card to complete".** Nothing useful is set up yet. The list under the title says what is missing (for example "at least one room with its thermostat"); open the visual editor (the pencil, then the card) and fill the fields marked with a red bar.
- **Still stuck?** Ask in [Q&A](https://github.com/khrom06/SF-Cards/discussions/categories/q-a), or open an [issue](https://github.com/khrom06/SF-Cards/issues/new/choose) with your Home Assistant version, your browser and the messages of the browser console (F12 → Console).

## Which card do I need?

Start from what you want to see. Cards added from the card picker **arrive filled** with your own rooms and entities whenever they can find them; every option is in the **visual editor** — every SF card has one, so you never have to write YAML. Click a card name for its screenshots and options in the [card reference](docs/cards.md).

<p align="center"><img src="assets/anim/card-picker.gif" alt="The card picker before and after version 1.30: plain-language names and descriptions, then the same list in French, German, Spanish, Chinese and Arabic" width="420"></p>

<p align="center"><sub>The card picker, before and after 1.30, then in other languages (an illustration drawn from the real texts, not a screenshot of Home Assistant).</sub></p>

| I want to… | Card (name in the picker) | Prerequisites |
|---|---|---|
| Have **everything built for me** | The **[SF · Home (automatic)](docs/cards.md#automatic-dashboard)** dashboard (a dashboard, not a card: **Settings → Dashboards → Add dashboard**) | Your rooms defined as *areas* (**Settings → Areas**) |
| See **one room** (temperature, lights, shutters) | <a id="sf-room-card"></a>[`sf-room-card`](docs/cards.md#sf-room-card) — *SF · Room* | An *area* with its devices |
| See **who is home**, the weather and the tariff | <a id="sf-home-banner-card"></a>[`sf-home-banner-card`](docs/cards.md#sf-home-banner-card) — *SF · Welcome banner* | None (a `weather` entity and `person` entities make it richer) |
| See the **weather and the clock** | <a id="sf-weather-card"></a>[`sf-weather-card`](docs/cards.md#sf-weather-card) — *SF · Weather and clock* | One `weather` entity |
| See **timers, reminders and the calendar** | <a id="sf-agenda-card"></a>[`sf-agenda-card`](docs/cards.md#sf-agenda-card) — *SF · Agenda* | A calendar or a timer |
| See **what is playing** and control it | <a id="sf-media-card"></a>[`sf-media-card`](docs/cards.md#sf-media-card) — *SF · Media* | A media player |
| See a **graph** of temperatures, power or any sensor | <a id="sf-trend-card"></a>[`sf-trend-card`](docs/cards.md#sf-trend-card) — *SF · Trend graph* | Sensors that keep a history |
| Set the **heating by room** | <a id="sf-climate-card"></a>[`sf-climate-card`](docs/cards.md#sf-climate-card) — *SF · Climate* | Thermostats or air conditioners (`climate`). The ± buttons work right away; a *Number helper* per room is optional |
| Control **radiators with presets** (eco, comfort…) | <a id="sf-radiators-card"></a>[`sf-radiators-card`](docs/cards.md#sf-radiators-card) — *SF · Radiators* | Heaters with presets, often without a temperature probe |
| Edit **day / night target temperatures** in one table | <a id="sf-setpoints-card"></a>[`sf-setpoints-card`](docs/cards.md#sf-setpoints-card) — *SF · Target temperatures table* | Advanced: one *Number helper* per temperature |
| Know **if I should open the windows** | <a id="sf-air-card"></a>[`sf-air-card`](docs/cards.md#sf-air-card) — *SF · Fresh air* | Indoor temperature and humidity sensors, and the outdoor temperature or a `weather` entity |
| Switch **lights, shutters, scripts, the vacuum** with buttons you group yourself | <a id="sf-controls-card"></a>[`sf-controls-card`](docs/cards.md#sf-controls-card) — the *button panel* card, labelled *SF · Button panel* in the card picker (not the separate [SF Controls](https://github.com/khrom06/SF-Controls) repository) | The entities you want to switch |
| Watch **solar, grid and home power** live | <a id="sf-energy-flow-card"></a>[`sf-energy-flow-card`](docs/cards.md#sf-energy-flow-card) — *SF · Energy flow* | **Power sensors in W** (solar, grid…). *Not* kWh counters: [how to find yours](docs/cards.md#which-sensors-does-a-card-need) |
| Read the **week, month or year** of energy, cost and solar | <a id="sf-report-card"></a>[`sf-report-card`](docs/cards.md#sf-report-card) — *SF · Energy report* | **Energy counters in kWh** — filled in from the Energy dashboard when it is set up (**Settings → Dashboards → Energy**) |
| Know **which device uses the most** | <a id="sf-ledger-card"></a>[`sf-ledger-card`](docs/cards.md#sf-ledger-card) — *SF · Energy by device* | Per device: an energy sensor (kWh) and a cost sensor; one *Dropdown helper* for the period |
| See my **solar storage battery** | <a id="sf-battery-card"></a>[`sf-battery-card`](docs/cards.md#sf-battery-card) — *SF · Home battery* | The battery level (%) or power (W) sensor |
| Follow an **electric car and its charger** | <a id="sf-vehicles-card"></a>[`sf-vehicles-card`](docs/cards.md#sf-vehicles-card) — *SF · Vehicles (EV charging)* | The car's and charger's sensors (battery %, charger power in W) |
| See **robot vacuums and lawn mowers** in plain words, and start or send them home | <a id="sf-robots-card"></a>[`sf-robots-card`](docs/cards.md#sf-robots-card) — *SF · Robots* | `vacuum` or `lawn_mower` entities (the editor detects them); a mower always asks twice before it starts |
| Follow a **washing machine** cycle | <a id="sf-cycles-card"></a>[`sf-cycles-card`](docs/cards.md#sf-cycles-card) — *SF · Appliance cycles* | A smart plug that measures power (W) |
| Be **warned loudly** (water leak, doorbell, alarm, power cut) | <a id="sf-alert-card"></a>[`sf-alert-card`](docs/cards.md#sf-alert-card) — *SF · Alert* | At least one of those sensors. Calm and green when all is well; to hide it then, wrap it in a *Conditional* card |
| Watch your **cameras** | <a id="sf-camera-card"></a>[`sf-camera-card`](docs/cards.md#sf-camera-card) — *SF · Cameras* | `camera` entities |
| Find **weak batteries** in sensors and remotes | <a id="sf-cells-card"></a>[`sf-cells-card`](docs/cards.md#sf-cells-card) — *SF · Device batteries* | None: it finds the battery sensors itself |
| Know **when a filter or a consumable** is due | <a id="sf-upkeep-card"></a>[`sf-upkeep-card`](docs/cards.md#sf-upkeep-card) — *SF · Upkeep* | An entity with a level, a time left or a last-service date |
| Read the **latest events** of the house in plain words | <a id="sf-timeline-card"></a>[`sf-timeline-card`](docs/cards.md#sf-timeline-card) — *SF · Timeline* | The entities to follow (doors, motion, leaks…) |
| Check that my **automations** are healthy | <a id="sf-automations-card"></a>[`sf-automations-card`](docs/cards.md#sf-automations-card) — *SF · Automations* | None |
| Get **one verdict** from checks I define (internet up, sensor silent…) | <a id="sf-health-card"></a>[`sf-health-card`](docs/cards.md#sf-health-card) — *SF · Health checks* | Your list of entities and what is normal for each |
| Monitor a **computer or a server** | <a id="sf-host-card"></a>[`sf-host-card`](docs/cards.md#sf-host-card) — *SF · Server monitor* | Sensors of that machine (System Monitor, Glances, Proxmox…) |
| See what a **voice assistant** is doing | <a id="sf-assistant-card"></a>[`sf-assistant-card`](docs/cards.md#sf-assistant-card) — *SF · Assistant status* | An Assist satellite, or text entities |
| Show **any sensor or switch** as a small tile with warning limits | <a id="sf-machines-card"></a>[`sf-machines-card`](docs/cards.md#sf-machines-card) — *SF · Device tiles* | The entities, chosen one by one |
| Make any card a **small tile on my phone** | <a id="sf-launcher-card"></a>[`sf-launcher-card`](docs/cards.md#sf-launcher-card) — *SF · Popup tiles*, or `phone: tile` on any card ([see it](docs/cards.md#on-a-phone)) | The cards you want to open from the tiles |
| Use a **wall tablet** (Sonoff NSPanel Pro…) | <a id="sf-ns-card"></a>[`sf-ns-card`](docs/cards.md#sf-ns-card) — *SF · Wall tablet screen* | A wall tablet in a kiosk browser; your weather, rooms and power sensors. Changes with the time of day |

**Card empty, or showing "—"?** See [It doesn't work?](#it-doesnt-work).

<p align="center">
  <img src="assets/ns-morning.png" alt="Wall panel, morning" width="200"> <img src="assets/ns-day.png" alt="Wall panel, day" width="200"> <img src="assets/ns-evening.png" alt="Wall panel, evening" width="200"> <img src="assets/ns-night.png" alt="Wall panel, night" width="200">
</p>

## Learn more

- **[Card reference](docs/cards.md)** — every card with screenshots, all options and YAML; the [automatic dashboard](docs/cards.md#automatic-dashboard).
- **[Customization](docs/customization.md)** — the [visual editor](docs/customization.md#visual-editor), [languages](docs/customization.md#languages), [colours](docs/customization.md#colours), [look and accent](docs/customization.md#look-and-accent), [layout](docs/customization.md#layout), [accessibility](docs/customization.md#accessibility), the optional [Home Assistant theme](docs/customization.md#optional-theme).
- **[Glossary](docs/glossary.md)** — entity, area, helper, resource…
- **11 languages**, picked from each person's Home Assistant profile. The translations other than French and English were written by Claude (an AI): native speakers are welcome to correct them.

## The SF family

Separate repositories in the same look, each installed on its own from the Marketplace. They sit side by side with SF Cards on a dashboard, and the [automatic dashboard](docs/cards.md#automatic-dashboard) adds them where they fit with `family: true`.

| Repository | What it answers |
|---|---|
| [SF Copilot](https://github.com/khrom06/SF-Copilot) | *"What do I keep doing by hand?"* Finds your routines in the history and proposes the automation, with a dry run first. Local, no cloud, no AI. |
| [SF Heartbeat](https://github.com/khrom06/SF-Heartbeat) | *"Which sensor went quiet?"* A sensor that keeps its last value for hours never turns `unavailable`: this card and its two blueprints catch it. |
| [SF Trace](https://github.com/khrom06/SF-Trace) | *"Who or what changed that?"* The origin of each change: a person, an automation, a service, the device itself. |
| [SF Horizon](https://github.com/khrom06/SF-Horizon) | *"When should I start the dishwasher?"* Solar forecast, off-peak windows and the best time to run a heavy load. |
| [SF Controls](https://github.com/khrom06/SF-Controls) | A fan card, a bar gauge card and a to-do card. *Not* the button panel of SF Cards (the [button panel card](docs/cards.md#sf-controls-card), which is inside SF Cards). |
| [SF Flux](https://github.com/khrom06/SF-Flux) | A blueprint that runs your big loads on your solar surplus (priorities, hysteresis, fail-safe). |


## Uninstall

1. Delete the SF cards from your dashboards (and the *SF · Home* dashboard if you added it): a card left behind shows a red box.
2. **Settings → Marketplace → SF Cards → ⋮ → Remove** (or the same in HACS). If you installed the files by hand, delete `sf-cards.js` and the `sf-cards-i18n-*.js` files from `/config/www/`, and remove the line in **Settings → Dashboards → ⋮ → Resources**.
3. Reload the browser. The cards keep nothing in Home Assistant; helpers you created for them (**Settings → Devices & services → Helpers**) stay until you delete them.

## Requirements

- **Home Assistant** — three different things:
  - **Supported (declared minimum): 2024.11 and later.** This is the oldest release the automated end-to-end test is run against; a bug on 2024.11 or later is a bug to report.
  - **Tested end to end** (a real Home Assistant, all cards rendered, every editor opened, the automatic dashboard): 2024.11, 2025.6, 2026.1, 2026.10, 2026.11 and 2026.12 (2026.12.3, the latest stable at the time: the end-to-end workflow of 2026-12-21 passed on it). The continuous integration runs the latest stable, 2026.1, 2025.6 and 2024.11 on every change, and the beta for information only.
  - **Not verified:** anything older than 2024.11 (it may work, nothing checks it; the *Fill from a device* editor feature needs the entity registry in the frontend, about 2023.3 and newer), and the iOS / Android companion apps beyond the web view they use (they follow the browser line below).
- **Browser**: Chrome / Edge 111+, Safari 16.2+, Firefox 113+ (the cards use `color-mix`; the Home Assistant mobile apps follow their system web view).
- No extra resources: the cards and their fonts are one file; they only load what your Home Assistant provides (for instance camera pictures).

## Security

Text that comes from entities (names, states, units, picture URLs) is always escaped before it is displayed and never interpreted as HTML; image URLs must start with `/`, `http://`, `https://` or be a base64 `data:image/` (PNG, JPEG, GIF, WebP) — never `javascript:`. All values from the configuration that end up in HTML attributes are escaped too, CSS values (`color`, `accent`, `span`) only accept safe forms (hex, colour name, `rgb()` / `hsl()`, `var(--x)`), and regular expressions (`include_pattern` / `exclude_pattern`) are limited and refused when they could freeze the browser. The charger controls are off unless you set `controls: true`. The cards only call the Home Assistant services you configured (`switch`, `number`, `select`, `scene`, `script`, `climate`, `light`, `cover`…) with the entities you configured. **Treat shared YAML like shared code:** like Home Assistant's own `call-service` tap action, an `action` item or a `switch_script` calls whatever service its configuration says, under whatever label it shows — read a configuration you copied from the internet before pasting it. The `users` option of the launcher card only hides tiles in the browser: it is not an access control ([why](docs/cards.md#sf-launcher-card)). What the tests do and do not prove, and the protections that depend on a device's class or name, are in [SECURITY.md](SECURITY.md). Please report a vulnerability privately through GitHub's *Security → Report a vulnerability*.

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
