# Changelog

All notable changes to SF Cards. Versions follow [semantic versioning](https://semver.org/).

## [Unreleased]

## [1.40.2] - 2026-12-29

### Changed
- **The cards of the other SF projects follow in popups too.** SF Controls, SF Heartbeat, SF Horizon, SF Trace and SF Copilot get the same colours and the same Glass style in their next versions; a popup now gives them its own.

### Internal
- `scripts/family-look.mjs` builds the file that brings these colours and styles to the other SF repositories.

## [1.40.1] - 2026-12-29

### Fixed
- **Glass style: the popups are glass too.** The panel that opens from a tile, a room or a card shown as a tile on a phone stayed opaque. The dashboard behind it is blurred, so that its text does not mix with the text of the popup.
- A popup opened from a tile that has its own Glass style now gives this style to the card inside.

## [1.40.0] - 2026-12-28
**A new style: Glass. The background of your dashboard shows through the cards.**

### Added
- **Style "Glass"**, next to Neon and Calm, with three levels of transparency: low, medium, high. It works with your colours, on one card or on all of them.
- Plain text stays readable over any picture. The Alert card is not see-through while it shows an alert. If your device asks for less transparency, you do not see through the cards.
- **Reload your dashboards on every screen** (computers, phones, tablets) before you choose a style for all the cards: a screen that still runs the previous version could remove it.
- For YAML users: `look: glass`, `glass: frosted | balanced | clear`, and `sf-glass` in a theme file.

### Changed
- "Style" moved to the section "Colours", now called "Colours and style". One button gives colours and style to all your SF cards. Your cards do not change.

### Fixed
- With an old Home Assistant, the editor could forget to say that changing all the cards at once needs a newer version.

## [1.39.0] - 2026-12-28
**Your colours, on one card or on all of them, without typing anything.**

### Added
- **A "Colours" section at the top of every card editor.** Pick a background and a colour for titles and buttons, or choose "Same colours as Home Assistant" to match the rest of your dashboard.
- **All your SF cards at once** (Home Assistant 2025.12 and later, administrators): one button, pressed twice, changes every dashboard and every screen right away. You can go back to your previous colours, or to the original ones, even days later.
- **Text stays readable whatever you pick**: a colour that would hide the text is made a little darker or lighter, and the editor shows it. Alerts always keep their own colours.
- For YAML users: `theme: ha`, `theme: custom` with `background`, `accent: cyan`, `theme_accent` on the radiators card, and `sf-background` in a theme file.
- The live demo lets you try your own colours.

### Changed
- The fields "Theme" and "Accent colour" of the editors are now in the "Colours" section. Your cards do not change: the options already written keep working.

### Fixed
- The tips of the card editors were pale yellow, hard to read on a light Home Assistant.

## [1.38.0] - 2026-12-22
**Safer doors and locks, energy figures you can trust, and a dashboard that is easier for everyone: keyboard, screen readers, no animation if you prefer.**

### What you need to do
Update, then reload the browser. Two things change on your dashboards:
- **A lock tile can now unlock the door** (press twice). It did nothing before. If a wall tablet is within reach of visitors, use a lock with a code, or remove the tile.
- **Garage doors, gates and locks ask "Confirm?"** on every card. One exception: if your gate is driven by a plain switch, a smart plug or a script, the card cannot know it. Use a button of the kind *action* with its own question, for example `confirm: "Open the gate?"`.

If you have several electricity meters, check the prices of the energy report.

### Added
- **No animation**: a new choice in the visual editor of every card (**Animations** → *Off*), for a wall tablet that heats up, or if movement bothers you.
- **The automatic dashboard has a visual editor**: rooms, pages, style and colours, without YAML. It also shows the live energy flow by itself when your Energy dashboard has power sensors (Home Assistant 2025.12 and later) and a single meter, solar system and battery. You do not want it? Write `energy: false`.
- **Energy report**: a home battery is part of the balance (`battery_in`, `battery_out`), and you can add your monthly subscription to the cost (`monthly_fee`).
- **Suggested cards** (Home Assistant 2026.6 and later): pick a thermostat, a robot, a camera or a temperature in the card picker, and the SF card made for it is proposed.
- The editor tells mistakes in your language, and has fields for options that only existed in YAML: text of the banner, order of the wall tablet's blocks, name and mode of the charger.

### Fixed
#### Safety
- **Locks and alarm panels did nothing when pressed.** Pressing a locked lock now unlocks it, and the other way round, after a second press. An alarm panel, or a lock with a code, opens the Home Assistant window where you type your code.
- **A garage door, a gate or a lock could move with one press** on the wall tablet and from buttons you made yourself. They now ask "Confirm?": press again within 4 seconds. This also covers groups, scenes, and buttons that act on a whole room.
- The question no longer disappears when something else changes meanwhile.
- A device that stops answering is no longer read as 0 or as "everything is fine".

#### Energy and climate
- **Energy report empty or wrong on recent Home Assistant.** The Energy settings changed format in 2026.3: both formats are read, and every meter is added up. Each meter has its own price: write the prices in the same order as the meters, `price: [0.14, 0.17]` (the automatic dashboard does it for you). A meter without data is named, and no partial cost is shown.
- Energy report: today, which is not over, is left out of the comparison with the period before.
- **Houses in °F**: the air card gave wrong advice, the climate dial was in °C. Both follow your unit now (60 to 86 °F on the dial).
- **Climate**: a room without `target` shows and sets the thermostat's own temperature. An unavailable thermostat says so.
- 120 V homes are no longer in alert. Off-peak hours that cross midnight, or follow each other, are right. W, kW, Wh, kWh and prices in cents are converted, and your own currency is shown.
- A solar sensor that does not exist shows "—", not 0 W.
- Button panel: a lock or a door shows "locked", "open"… instead of on / off.
- Alert card and banner: a leak or door sensor written with a `name` shows that name.
- Home battery card: with nothing set, it says what is missing. It used to be invisible.
- **Curves**: a short peak stays visible, and a period without data is a hole.

#### Easier to read and to use
- **Two quick presses on + move by two steps** (temperature, volume, brightness), instead of one.
- **What you clear in the editor stays empty**, and lists are never lost, whatever way they were written in YAML.
- **Keyboard**: the focus stays on the button you pressed when the card is updated. It used to jump out of the card.
- **Screen readers**: a button says which room or device it acts on and whether it is on. An alert is read once.
- Dates and times follow the 12 h / 24 h and number format of your user profile.
- Automatic dashboard: an excluded area is excluded everywhere, every leak sensor is listed, and the dashboard opens even when the Energy settings do not answer.
- What does not answer is easier to read, enlarged text no longer overlaps on the energy card, and the close button of a popup is bigger.
- Agenda: the calendar that does not answer is named. Upkeep: a date without a time is no longer one day off in some countries. Phone view: two rooms without a name no longer open the same page. Arabic: minus signs, durations and units. Wall tablet: shorter labels where the button was too narrow (German, Polish, Russian).

## [1.37.0] - 2026-12-21
**Easier for newcomers: cards that fill themselves in from your real sensors, plain-language editors, bigger text and bigger buttons.**

### Added
- **Home Assistant 2026.11 names.** Cards read an entity's `friendly_name`, then `hass.formatEntityName(stateObj, [device, entity])` when Home Assistant provides it (only when the entity has no `friendly_name`, and asked for the device and the entity name explicitly: without that list Home Assistant drops the device name, "Temperature" for every room), then the entity id; a `name:` / `label:` written in the card still wins. The garage door / gate / door rule of the controls card and the automatic dashboard, and the room thermometer choice, also read the device name, so a cover called "Position" on the device "Garage door" is still kept out of the shutters.
- **Cards from the card picker arrive filled from your real power sensors:** the energy flow card (grid, solar, battery power and charge, devices from the Energy settings' `stat_rate` sensors, or from the sensors of device class `power` told apart by name; never a forecast, a hidden sensor, or one of several candidates), the device tiles, the vehicles card (a charger and a car, only when their names say so) and the wall tablet screen. The energy flow card's empty state, and the ledger's and set points' ones, now carry a tip.
- **The automatic dashboard tells a new user what to do** when no room has anything to show: create the rooms first (a real link to *Settings → Areas, labels & zones*, with the names Home Assistant uses in each of the 11 languages), then assign the devices; and, when energy, climate and security are all absent, what each of the three pages needs (a power sensor or the Energy dashboard; a thermostat, or a room with temperature and humidity sensors; a camera, an opening sensor, a lock or an alarm). The default views are unchanged.
- **A card says when an entity it is configured with does not exist** ("1 entity not found: sensor.x") when all of its entities are missing, or, while the dashboard is edited, when some are, and says what to do ("Check the spelling, or pick the entity again in the editor"). Nothing on a healthy card. The climate card's − / + buttons are greyed out when the number they change does not exist. Explained in the README (*It doesn't work?*) and in `docs/cards.md`.
- **No power sensor at all:** the energy flow and vehicles cards (and their editor) say "No power sensor (W) found in your Home Assistant. You need a smart plug that measures power, a Linky or inverter meter, or a power integration", with a link to *Which sensors does a card need?*, instead of telling to pick one (11 languages).
- **The "advanced" fields of the editors show a copyable example** under the field and say what each part means: the wall tablet's day summary and tracked devices, the assistant's phases, the radiators' preset names and order, the vehicles' "plugged in" / "charging" states, the welcome banner's "at home" states (11 languages).
- **The welcome banner shows the temperature of the weather entity** when no outdoor sensor is set, and no longer shows a "No check configured" block when there is nothing to check.
- `12 ℃` and `68 ℉` are read as temperatures.

### Changed
- **The card picker calls the button panel card "SF · Button panel"** (it was "SF · Controls", easy to confuse with the separate SF-Controls repository, and "console" is jargon); its description says it is not the SF-Controls repository (fan, gauge and to-do cards). Only the label changes; the tags are the same.
- **The energy flow card's picker text no longer says to set up the Energy dashboard first**: it needs power sensors in watts (11 languages).
- **Editor labels in plain language:** no "YAML : entity, icon", "positif = soutirage", "entité lock", "(climate entity)", "Mode entity", "(regex)" or "pilot-wire"; the examples moved under the fields; "hp" / "hc" are written as peak / off-peak prices; the wall tablet's weather and outdoor fields are labelled; the colour names of the accent option are explained in every language; "Swap" and "Service" are translated; four battery / energy flow labels that were never translated now are.
- **The vehicles card** says "Car not linked: pick its sensor in the editor" instead of "car not identified by HA", and shows no "— km range" line for a car without a range sensor.
- **Text is 12 px at least** (it was 8 to 11 px in 115 places); on a touch screen every button is 44 px (the trend range buttons, the upkeep "mark as replaced" button and timeline marks, the alert chips, the climate header icons and the set point buttons included), with a mouse the compact buttons are 30 to 32 px (22 before). Sub-lines and node names wrap (two lines at most) instead of ending with "…", the footer cells of the energy, ledger, battery and vehicles cards size their columns from the width, and the console stepper keeps its − / + on one line at 340 px (the 44 px touch buttons were 68 px wide because their padding was added to the minimum size). Dark red `#ff3b60` → `#ff4d6a`, light cyan `#00758b` → `#006f84`, light amber `#9e5900` → `#9a5700` (the family's canonical tokens, which reach 4.5:1 where the old ones did not).

### Fixed
- The editor's red marking of required fields cannot throw whatever the form looks like (Web Awesome in Home Assistant 2026.12).

#### For developers
- `sfEntityName(hass, id, fallback)` / `this.entityName(id)` in `src/07-base.js`; `sfEntityRefs()` in `src/46-validate.js`; stubs in `src/32-stubs.js` (`sfStubPowers`); new test page `test/ha2026.html`; lint rules 14 (12 px text) and a wider rule 7 (contrast on the sheet background and on the 12 % tint); the end-to-end test waits explicitly for the card's Edit button and reloads once before failing.
- `test/layout.html` gained a narrow-phone scan (340 and 390 px, seven languages: no cut text, nothing out of the card, no broken word of up to 12 letters) and a second pass with touch emulation (`test/layout.mjs` opens it twice: 44 px targets); the energy settings asked by the card picker are kept for a minute per connection (`sfStubPrefs`); `SF_FIELD_HELP` (`src/47-help.js`) is the list of "advanced" fields that show an example; `sfNoPower()` / `SF_DOCS_SENSORS` (`src/07-base.js`), whose link is checked by lint rule 15. Limit, documented in `docs/cards.md`: the sign of the power sensors found for the energy flow card is not guessed.
- README: Home Assistant 2026.12 added to the versions tested end to end (the end-to-end workflow passed on 2026.12.3, 2026-12-21).

## [1.36.0] - 2026-12-20
**A safer SF Cards: no accidental garage-door taps, clearer cameras, and a much easier README.**

### Security
- **Controls card: the position of a cover could run script.** `current_position` was written into the page without escaping, so a cover entity publishing text there (an integration, a compromised device name…) executed it in the dashboard. Fixed, and `nf()` (used by most cards for numbers) now escapes anything that is not a number instead of returning it as is.
- **Wider test of hostile attributes.** The security and taint tests used to change only the string attributes and left `unit_of_measurement` / `device_class` alone. They now turn every attribute, known or not, into a string, a number-looking string, a list and an object, on every card and in every "active" state.
- **Garage doors, gates and doors are no longer offered by the room card's `area:` mode** (same rule as the automatic dashboard). One you list by hand in `covers:` still works, but opening or closing it asks for a second press; the same two presses apply to the controls card's `cover` item. Without a device class, the id / name words are now recognised in the 11 languages (whole words: `Tor`, `Rolltor`, `Tür`, `Eingangstür`, `Voordeur`, `Schuifpoort`, `cancello`, `brama`, `puerta`, `ворота`, `门`, `بوابة`, `portão`…, not `Motor`, `Stor`, `Autorité`, `Doorstep` or `Gateway`). The protection depends on the device class and the name: see `SECURITY.md`.
- **A lock, an alarm panel, a valve or a garage door / gate / door tile now asks for a second press** before it is toggled (it used to toggle on one tap).
- **`tap_action` / `hold_action` no longer fall back to a toggle.** Anything the card does not support (`url`, a typo, a number, a list…) does nothing and says so in the browser console, instead of switching the entity.
- **Entity pictures are loaded with `referrerpolicy="no-referrer"`** on every card (the alert and media cards did not), so the dashboard's address is not sent to the server that hosts a picture.
- **The launcher popup keeps keyboard focus inside** (Tab and Shift+Tab wrap), and Escape closes it when focus is in it or on nothing (`<body>`): it no longer closes under a Home Assistant dialog opened from one of its cards. Focus returns to the tile even if the launcher redrew meanwhile.
- `SECURITY.md` no longer overstates: it says which tests run and what they cannot prove, that pictures are requested by the browser from whatever host their address names, and that the launcher's `users:` option is not a security boundary.

### Changed
- **`tap_action` / `hold_action` accept Home Assistant's object format** (controls card): `{ action: more-info | navigate | toggle | perform-action | call-service | none }`, with `navigation_path`, `perform_action` / `service`, `data`, `target` and `confirmation`. The short strings (`more-info`, `navigate`) work as before. `hold_action` supports `more-info`, `navigate` and `none` only (a long press cannot toggle or call a service); the configuration check now says so for anything else. **Behaviour change:** `tap_action: none` (and any unsupported value) used to toggle the entity; it now does nothing. `{ action: navigate }` with no valid path does nothing too. Only the short string `tap_action: navigate` with no valid `navigation_path` keeps its documented behaviour (the tile behaves as usual). `perform-action` with a `data` or `target` that is not an object sends nothing.
- **Numbers read from a state are read strictly.** `2026-12-20T10:00` used to be read as 2026, `12:30` as 12 and `3 days` as 3; a state must now be a number, optionally followed by a short unit (`21.5 °C`, `21.5°C`, `23.5C`, `62 %`, `12 kWh`, `3 mm/h`), otherwise the card shows "no data" as for any non-numeric state. A decimal comma (`1,5`) was never read as 1.5 and still is not guessed.
- **Two-press buttons keep their name** ("Confirm? — Reboot") and announce the question to screen readers.
- **Visual editor:** a `tap_action` / `hold_action` written in YAML as an object shows as "Set in YAML (unchanged)" and is no longer lost when you edit another field.
- **Dark theme: inactive text is readable.** New `--sf-grey-text` (4.6:1 or more) for the "no feed", muted, "disabled" and inactive value texts; `--sf-grey` is unchanged for strokes, dots and dimmed icons.
- **Camera card:** a picture that fails to load says "offline" instead of staying on screen, a picture that stopped arriving says "frozen for N min / N h", each refresh makes one request, made by the image itself, and renders no longer multiply requests. One failed request is tolerated (the last picture is put back); the card says "offline" after two in a row, and the "frozen" notice does not blink while new requests are pending. New texts in the 11 languages.
- The agenda and media cards no longer keep a one-second timer running when no countdown is shown / nothing is playing.
- CI: the Home Assistant version of the end-to-end workflow reaches the script through `env:` (and is checked), and Playwright is pinned.

#### For developers
- `FUZZ()` in `test/fixtures.js` (attribute fuzz, used by `security.html` and `taint.html`); lint rules 12 (`referrerpolicy` on every `<img>`) and 13 (text colours use `--sf-grey-text`); new robustness, accessibility, lifecycle and render checks for each fix above, each of which fails without its fix.
- `sfParseNum()` (strict number from a state), `numAttr()` (finite number from an attribute), `_act()` (tap / hold action reader) in `src/07-base.js`.
- Removed the unused `SF_RB_WORK`. `SF_DEPRECATED` / `sfWarnDeprecated` are empty but wired (editor banner, console warning) and were kept for the next deprecation.

### Documentation
- **README shortened for newcomers.** It now holds the pitch, two screenshots, numbered installation steps (Marketplace first, HACS and manual install folded away), a troubleshooting section, a *Which card do I need?* table with a separate *Prerequisites* column, and a *Too flashy? `look: calm`* box. The per-card options and YAML moved to `docs/cards.md`; the editor, languages, themes and layout moved to `docs/customization.md`; the terms (entity, area, helper, resource, power sensor…) to `docs/glossary.md`. Each card keeps its `#sf-…-card` anchor in the README, because the card picker's help link points there.
- **New *It doesn't work?* section:** `Custom element doesn't exist`, a missing or wrongly typed resource, forcing a reload (and the phone app cache), a stale `.gz` file served instead of the `.js`, entities with other names (grey "—" / "no data"), and the *Card to complete* frame.
- **Manual install:** Advanced mode is needed to see *Resources*; the `/config/www/` folder (created, then Home Assistant restarted if it was missing) is served as `/local/`.
- **Energy cards:** the misleading "set up the Energy dashboard first" advice is gone. The energy flow and similar live cards need **power sensors in W**; the Energy dashboard stores **kWh counters** (used by the energy report and the automatic dashboard). A new section explains the difference and how to find your power sensors.
- **One name per card** (energy flow, vehicles, home banner, controls); the original names are mentioned once as aliases. The button panel card is called the *console buttons card* and told apart from the separate *SF Controls* repository.
- **Launcher `users` option:** the documentation now says it only hides tiles in the browser and is not an access control.
- **Live demo (`docs/index.html`):** starts on the automatic dashboard and the most common cards, the wall-tablet screen is last; the main button points to the Marketplace (HACS as the alternative); no horizontal scroll on a 390 px screen; the icon stylesheet is loaded with a Subresource Integrity hash.
- **Kept in step with the security and robustness changes:** the object format of `tap_action` / `hold_action`, a second press for locks, alarm panels, valves, garage doors and gates, the room card's area mode skipping them, the camera card's *offline* / *frozen* notices, strictly-read numbers (troubleshooting) and the launcher popup keyboard behaviour are described for newcomers; the README links `SECURITY.md`.
- Translations other than French and English are stated to be written by Claude, with native-speaker corrections welcome.

## [1.35.2] - 2026-12-12
**Declared minimum Home Assistant version, and a calmer automations card.**

### Added
- **`hacs.json` declares the minimum Home Assistant version (2024.11.0)**, the oldest release the end-to-end test runs against, so HACS / Marketplace can refuse an install on an older one.
- **README:** two screenshots of the automatic *SF · Home* dashboard (home and rooms views, dark theme) on the Home Assistant demo house.

### Changed
- **Automations card:** the decorative sweep over the "last 24 h" strip is gone. It restarted from the left every time the card redrew (each automation run, every minute), so it looked random and carried no information.

## [1.35.1] - 2026-12-09
**Room card and generated dashboard: the dew point is no longer mistaken for the room temperature.**

### Fixed
- **Wrong temperature picked from an area.** Dew point, feels-like, heat index, wet bulb, set points and probes all report the "temperature" device class, so the first sensor found in the area (alphabetical order) could be one of them, e.g. `sensor.office_dew_point` before `sensor.office_temperature`. The room card and the generated dashboard (rooms and air quality) now leave those out and prefer a plausible value from a sensor named `…_temperature` / `…_temp`.

### Added
- **The editor asks instead of guessing.** When the area still has several real thermometers and no temperature is chosen, the room card editor lists them (name, entity, value) and writes your choice into `temperature`. A sensor you choose, or the one set in the Home Assistant area settings, always wins.

#### For developers
- `sfTempRank` (shared by the room card and the dashboard strategy) and `sfAreaTemps` in `src/29f-room.js`; tests for the dew point, probes, set points, °F, hostile names and the editor question.

## [1.35.0] - 2026-12-08
**Built-in help, starting with the robots card: a sentence under every option, and a help page in your language.**

### Added
- **Help in the card editor (robots card).** Every option now has one short sentence under it that says what it does. At the top of the editor, a **? Help** button opens a help page for the card in your browser, in your language (11 languages). It lists every option, the good-to-know points (mower two-tap start, rain lock, read-only) and a YAML example. The link only contains the card name and the language, nothing about your home (the page itself is served by GitHub Pages). The other cards will get the same help in the next releases.

#### For developers
- One source of truth: the help texts are ordinary ids (`help.*`) of the 11-language table, listed per card in `src/47-help.js` (`SF_HELP`). The editor shows them through `ha-form`'s `computeHelper`; `scripts/build.mjs` generates `docs/help-data.js` from the same table, and `docs/help.html` + `docs/help.js` draw the page (every text is set with `textContent`; the card and language in the address are only compared with the lists).
- New checks: lint rule 11 (every help text exists in 11 languages, none copied from English, every explained option is a field of the editor), editor tests for the link and the 10 helper texts in every language, and `test/help.mjs` (the page in 11 languages, right-to-left, hostile addresses).

## [1.34.0] - 2026-12-07
**New `sf-robots-card`: robot vacuums and lawn mowers in plain words, with a two-tap start for the mower and a rain lock.**

### Added
- **New card: `sf-robots-card` (SF · Robots).** See your robot vacuums and lawn mowers in plain words (*Cleaning · 42 %*, *Mowing*, *Charging*), with their battery and one big button (*Start*, *Pause*, *Return to base*). In the editor, *Detect my robots* finds them for you.
- **Mower safety.** A lawn mower always asks you to tap twice within 4 seconds (with a countdown and a *Cancel* button). With a `rain:` weather entity or rain sensor, the mower will not start while it rains, and a working mower is offered *Return to base*.
- **Read-only mode** (`read_only: true`, also in the editor). Every button is greyed and nothing can be sent. Good for wall tablets and demos.
- **Optional map** (`map: camera.xxx` or `image.xxx`). The robot's map picture appears in its *Details* panel, which opens by itself. It is only a picture and works in read-only mode. If the picture cannot be loaded, nothing is shown.
- **Safety and reliability.** An internal review of the new card led to these guarantees: a held key or two quick taps cannot confirm a mower start, a pending confirmation is cancelled when the robot or the weather changes, a wrong `rain` or `map` entity shows a visible warning, and odd option values never stop the card from showing.

#### For developers
- Per-domain tables for states and supported features (vacuum: turn on, pause, stop, return, fan speed, locate, start; lawn mower: start, pause, return), built on null-prototype objects so a vendor state such as `constructor` cannot hit a prototype key.
- Robot texts (fan speeds, error messages, unusual states) are written as escaped plain text and covered by the taint test.
- `read_only` treats anything other than an absent option, `false`, `0`, `"false"`, `"no"`, `"off"` and `"0"` as read-only, so `null`, `""` and `"true"` are read-only. No tap, key or confirmation path can call a service.
- `map` accepts a trimmed `camera.*` or `image.*` string only. `entity_picture` must be a string, a same-origin path up to 8 KB or an inline png/jpeg/gif/webp up to 300 KB; absolute http(s) addresses are refused. There is no polling: the picture follows the entity's state and token. A failed image removes its box.
- The mower confirmation is built once and only its countdown text changes (a click or keyboard focus on *Cancel* is never lost). Escape cancels. A polite live region announces it once. The armed button no longer pulses (steady colour, AA contrast).
- Editor lists can offer a *Detect* checkbox panel, put the list first, and fold rarely used settings away. Detect fills `map` only when exactly one camera or image shares the robot's device, and says so. Robots written as plain ids are accepted (the editor saves them as `{ entity }` objects).
- `ago()` returns an empty string when the time is missing or invalid (no "NaN d ago").
- Gender agreement for the mower in French and Polish; the Arabic battery text stays left-to-right; a paused mower with a low battery still reads "Paused"; the headless test budget was raised for the larger render test.

## [1.33.0] - 2026-12-04
**A bulb cut at the wall switch can read "off" in the console card.**

### Added
- **Console card: `off_if_unavailable: true`** (on `toggle`, `christmas` and `dimmer`). An entity with no state (unavailable or unknown) reads "off" instead of dimmed "no data", for example a Zigbee bulb that is switched off at the wall. Also available in the visual editor, in 11 languages. Without the option nothing changes.

## [1.32.2] - 2026-12-03
**The camera card shows motion when a person is detected, not only when the generic motion sensor fires.**

### Fixed
- **Camera card: `motion` accepts a list of sensors.** Cameras with AI detection raise their person sensor without always raising the motion sensor (about half of the person detections of a day), so the card kept reading CALM while a person was in view. `motion: [binary_sensor.x_motion, binary_sensor.x_person]` shows MOTION as soon as one of them is on. A single sensor works as before.

## [1.32.1] - 2026-12-01
**Two phone-and-tile fixes: a warning no longer hides behind a green tile, and the setpoints table fits a phone.**

### Fixed
- **Launcher: a Health tile with a problem is no longer green.** The tile kept its configured colour (often green) for a warning and only turned red for a critical check, so "1 anomaly" could sit on a green tile. A warning now makes the tile amber and highlighted, a critical check keeps it red, and a tile with no problem keeps its colour.
- **Setpoints card: every program is reachable on a phone.** With four programs (for example cooling and heating, day and night) the last column was pushed off the right edge with no way to reach it. When the card is narrow (below 640 px of card width, not of screen), the room icon is hidden, the name wraps, the numbers are tighter (still 44 px touch targets) and the − / + buttons give way to touching the value. For a card that is narrower still, the table scrolls sideways with a fade on the right edge, and keeps its position when Home Assistant refreshes the card.

## [1.32.0] - 2026-11-30
**The welcome banner can watch anything you choose, and only says "all normal" about what it really checked.** New `checks` option, also in the visual editor: pick an entity, say what is normal for it (states, minimum / maximum, no state update for N minutes), and a problem appears as a chip on the banner. Some banners that were green will now show an amber chip: see *To get green back* below.

### Added
- **Banner: additional checks**, in YAML (`checks`) and in the visual editor, in the 11 languages. The verdict is computed like in the health card, with stricter entry rules: a check the banner cannot evaluate is an amber chip, never counted as OK.
  - *Entry to fix in the editor*: no entity or a wrong one, `checks` that is not a list of checks, an object where a text or a number is expected. The chip starts with the check's name when there is one.
  - *no rule*: none of `ok`, `bad`, `min`, `max`, `stale` is set.
  - *to fix: …*: a `min`, `max` or `stale` that is not a number (`"4,5"`, `"-15 °C"`, `"60 min"`), a `min` above `max`, a `stale` of 0 or less. A list in `min`, `max` or `stale` reads *Entry to fix in the editor*.
  - *state: …*: `min` / `max` on a state that is not a number, unless that state is listed in `ok` (it then stays green and `min` / `max` are not applied to it). `ok` lists all the normal states: with `ok`, any state that is not listed is a problem, numbers included.
  - More than 60 checks: one chip says how many are not evaluated.
- In the banner, `ok` and `bad` ignore surrounding spaces, read YAML `true` / `false` as `on` / `off` too, and compare numbers as numbers (`1` = `1.0`); a single text with commas (`ok: "on, wet"`) also matches each of its parts, while the items of a list are never split; a decimal comma (`ok: "4,5"`) is not split and reads *to fix*; a text of only commas and spaces is no rule; `severity` ignores spaces and case.
- **Banner editor:** opening it and changing another option keeps `checks` as written (empty rows and empty values are dropped), even when it is not a list of checks (a single check becomes a list of one); an entry the form cannot display is shown as text and can be deleted. The entity of a check is marked as required.

### Changed
Visible changes for existing banners (the health card and the launcher keep their verdicts):
- **Nothing configured is no longer green.** With no leak, door, internet or mains entity and no check, the banner shows a neutral **"No check configured"** instead of "all normal". This includes the automatic dashboard (*SF · Home*) of a home without leak sensor: its banner only receives the leak sensors it finds.
- **The line under "all normal" only lists what is configured** (doors closed, no leaks, mains OK, Internet OK, N checks OK). It used to say "doors closed · no leaks · mains OK" whatever was configured.
- **Doors and internet without data are amber.** Missing, unavailable or unknown entities used to be ignored (leak sensors already showed amber).
- **More state words are understood**, in any case. Door open: `on`, `open`, `opening`, `closing`, `opened`, `ajar`, `tilted`; closed: `off`, `closed`. Leak: `on`, `wet`, `leak`, `detected`; dry: `off`, `dry`. Internet down: `off`, `not_home`, `disconnected`, `down`, `offline`; up: `on`, `home`, `connected`, `up`, `online`. Only `on` (doors, leaks) and `off` (internet) used to raise an alert, so a cover listed in `doors` now shows when it is open.
- **Any other state of a door, leak or internet entity is amber**, shown as it is: "Back door · state: locked". It used to count as normal.
- **A `doors`, `leaks` or `internet` entry that is not an entity id is amber** ("Entry to fix in the editor"). Spaces around an id are ignored.
- **Six problems are shown, red ones first; the rest is behind a "+N" button** (mouse, touch or keyboard). All of them used to be listed.
- Long names wrap inside the card, and the names and reasons of checks are cut at 120 characters (door and leak names already were); door and leak names with an apostrophe or "&" no longer show escaped characters; a banner less than 850 px wide uses one column, also on a wide screen.
- French: "sans données" replaces "muet" in the banner.

**To get green back:**
- *No check configured*: add `leaks`, `doors`, `internet`, `power_in` or `checks`. On the automatic dashboard, take control of it or add your own banner.
- *no data*: the entity is missing, unavailable or unknown. Fix it, or remove it from the banner if it is gone.
- *state: …* on a door, leak or internet entity: use an entity with one of the words above, or move it to `checks` with the states that are normal for it in `ok`.
- *Entry to fix*, *to fix*, *no rule*: open the banner in the visual editor, section **Additional checks** (or **Openings**, **Leak sensors**, **Internet connection**), and correct or delete the entry.

### Fixed
- The banner updates once a minute even when the browser skips the exact second 0 (clock, `stale` checks).

## [1.31.0] - 2026-11-28
**Winter is coming: three small helpers.** The Weather card warns about frost and black ice and computes "Feels like" itself when your weather entity does not provide it, and the Fresh air card warns when heat is being lost through an open window or when a room stays damp for hours. Nothing is switched: these cards only inform. No configuration changes are needed, everything is optional.

### Added
- **Weather card: "Feels like" is computed when your entity does not provide it.** When your weather entity does not provide `apparent_temperature`, the card computes it itself (Steadman apparent temperature, from the temperature, humidity and wind). The value your entity provides is still used first. Works in °C and °F, and with wind in km/h, m/s, mph, knots or ft/s. Nothing is shown if the humidity or the wind is missing.
- **Weather card: a winter line.** When the next 14 hours (today's low if only a daily forecast is used) go down to freezing, the card shows **Frost expected** with the lowest temperature, in amber. If it is 1 °C or less now and raining or sleeting, it shows **Risk of black ice**. The limit is `frost_below` (in °C, default `0`, also in the card editor). Translated in the 11 languages.
- **Fresh air card: two winter warnings.**
  - **Heat lost:** add `heating: climate.xxx` to a room. When one of its window or door sensors stays open for `heating_open_min` minutes (default 10) while that thermostat is heating, the room says so.
  - **Mold risk:** when a room's humidity stays at or above `mold_max` (default 65 %) for `mold_after_h` hours in a row (default 4), the card warns and shows for how long (as a minimum, like "28 h+", when the whole history it looked at is above the limit). The duration comes from the humidity sensor's history, with one request per room every 10 minutes and only while the humidity is that high. A bathroom or kitchen can have its own, higher `mold_max`.
  - Both only inform, nothing is switched. Settings are in the card editor, texts translated in the 11 languages.

### Changed
- README: on the Home Assistant mobile app, if a card still shows its old name or look after an update, use **Settings → Companion app → Debugging → Reset frontend cache** (iOS; *Troubleshooting* on Android).

## [1.30.0] - 2026-11-27
**A release for people who are new to Home Assistant.** A reader told us it took a while to find the temperature graphs, and that it was the *Trend* card. So the card picker, the README and the wall-panel header now try to be understandable on the first visit, without YAML and without knowing the vocabulary. Three beginners' read-throughs and a fact-check against the code shaped the wording.

### Changed
- **Clearer card names and descriptions in the card picker** (the type names used in YAML do **not** change, and no dashboard is affected). The picker now says what each card does in plain words, and says what you must set up first:
  - *Trend* → **Trend graph** ("Line graph of temperature, power or any sensor over the last hours or days"), *Summary* → **Energy by device**, *Equipment* → **Device tiles**, *Popups* → **Popup tiles**, *Batteries* → **Device batteries**, *Battery* → **Home battery**, *Host* → **Server monitor**, *Health* → **Health checks**, *Assistant* → **Assistant status**, *Setpoints* → **Target temperatures table**, *Full-screen panel* → **Wall tablet screen**, *Vehicles* → **Vehicles (EV charging)**.
  - Descriptions no longer use jargon ("core", "reticle", "mosaic", "phase"), and a card that needs something first says so: a Number helper per room for *Climate*'s target, an energy and a cost sensor for *Energy by device*, the Energy dashboard for *Energy flow*…
  - *SF · Welcome banner* now points to the whole automatic dashboard (**Settings → Dashboards → Add dashboard → SF · Home (automatic)**), which cannot appear in the card picker because it is a dashboard, not a card.
  - **The picker texts are translated** into the 11 languages, following your Home Assistant language (English until that language's file is loaded).
- **A new README start.** Right after the install steps, a **"Which card do I need?"** table (what you want to see → which card → what to know), a **"Words you may meet"** glossary (entity, area, helper, sensor, cover, preset, Energy dashboard…), and the cards list grouped by theme (home, energy, heating, controls, maintenance, phones and tablets). Step-by-step instructions were added where a beginner got stuck: creating a Number helper, turning on the automatic dashboard's *Lights* and *Covers* views, older Home Assistant versions without the Marketplace. Corrections found by checking each sentence against the code are included (for example, the *Alert* card is calm and green when all is well, *Setpoints* only stores values, *Energy by device* does not compute anything by itself).
- **Wall panel: the Home Assistant header is no longer hidden from administrators on a normal browser.** With `hide_header: true` the header (with the edit pencil and the ⋮ menu) used to disappear everywhere, leaving no way to edit the dashboard. It is now hidden only on the wall panel itself (Fully Kiosk Browser, or `?kiosk=1` in the address) and for people who are not administrators. `?header=1` still brings it back anywhere. A kiosk that is not Fully Kiosk Browser must add `?kiosk=1` to its address to keep the header hidden.

### Removed
- **Breaking: the presence radar card is gone (`sf-radar-card`, also known as `sf-presence-card`).** It was announced as deprecated in 1.21.3. A dashboard that still uses it shows Home Assistant's "Custom element doesn't exist" error for that card: remove the card, or replace it with `sf-room-card` (presence per room) or `sf-bridge-card` / `sf-home-banner-card` (people at home). The `radar.*` translations and the demo image went with it. No other card is affected.

## [1.29.0] - 2026-11-26
### Added
- **Wall panel: doors and windows (`doors`).** Optional list of door / window sensors: an open one shows in the alert line as an amber notice ("Open: Garage") after the red alerts, and the night screen lists every door with the open ones in amber. A closed door shows nothing on the other screens. Also in the visual editor. Nothing changes for a card without `doors`.

## [1.28.0] - 2026-11-26
### Added
- **Setpoints card: the time each program starts (`times`).** Optional, under the matrix: one time picker per `input_datetime` (time only), e.g. when "Day" and "Night" begin. A change calls `input_datetime.set_datetime`; a refusal shows the "Command not sent" message. Also in the visual editor. Nothing changes for a card without `times`.

## [1.27.1] - 2026-11-26
### Fixed
- **A press that does not reach Home Assistant is no longer silent.** When a button's command is refused, or Home Assistant gives no answer within 10 s and a ping to it fails too (typically a phone whose connection fell asleep), a message appears over the dashboard, above Home Assistant's own dialogs: "Command not sent" with the reason, or "Home Assistant is not answering: check the connection". It closes itself after 7 s, on a tap or with its close button, in addition to the button flashing red. A command that goes through shows nothing, and neither does a slow one on a live connection (a cloud cover, an automation with a delay); direct `script.<name>` calls are never timed out. Translated into the 11 languages.

## [1.27.0] - 2026-11-25
> **Manual installs (not the Marketplace / HACS): copy the nine new `sf-cards-i18n-*.js` files of the release next to `sf-cards.js`**, or the cards show English instead of Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese or Arabic. French and English need nothing. Marketplace and HACS installs get them automatically.

### Added
- **One configuration for the desktop and the phone: `phone: tile`.** On a screen narrower than 768 px, a card with this option becomes a summary tile (two per row) that opens the full card in a bottom sheet; on a wider screen it stays the full card. No more second copy of each card inside a launcher. Optional `phone_name` and `phone_icon`; in every visual editor under "On a phone". Off by default: a dashboard that does not use it is drawn exactly as before. Not offered on the alert, launcher and wall-panel cards.
- **Cards arrive filled with your own entities.** A card added from the card picker now starts from your home instead of an empty form: the climate card with your rooms' thermostats, the controls card with the lights of your rooms, the room card with your first area, the weather, media, agenda, alert, camera, timeline, trend, radiators, assistant and energy report cards with what Home Assistant already knows (areas, device classes, Energy dashboard settings). The editor shows what was picked; nothing is ever switched on. Cards that only read states are drawn live in the card picker, and every card has a documentation link.
- **Automatic dashboard: the other SF cards, on request (`family: true`).** SF Heartbeat and SF Copilot in the System view, SF Trace in the Security view, SF Horizon in the Energy view (when a solar forecast sensor exists), one SF Controls fan card per fan and its to-do card on the Home view. Only their tag is checked: nothing is imported. Off by default, so an existing automatic dashboard does not change.
- **Energy report: share from a phone.** On a touch screen whose browser can share files, the button reads "Share the image" and opens the system share sheet; on a computer it downloads the PNG as before.
- **Wall panel: can say when its data stopped coming (opt-in).** `offline_banner: true` shows a banner when Home Assistant has reported the connection as lost for 30 s of visible time; `stale_minutes: N` when no new state arrived for N minutes. Both off by default.
- **Visual editor: names the entities that do not exist** in Home Assistant (renamed or removed), the usual reason for a card showing "no data".

### Changed
- **Only the language you use is loaded.** `sf-cards.js` carries French and English; each other language is its own small file, loaded the first time a card is drawn in it. `sf-cards.js` goes from 861 KB to 531 KB (263 KB to 178 KB compressed), which helps tablets and phones. Until the language file arrives (a fraction of a second, started as soon as the bundle runs) the cards show English; a file that cannot be loaded is tried again later.
- **Vacuum states** (wall panel popup, controls card) use Home Assistant's own translation of the state for the states SF Cards does not word itself, instead of the raw state (`sweeping`, `charging_completed`…); an unavailable vacuum reads "unavailable" in your language. The wall panel's vacuum popup was in French for every language: it is now translated.
- **Visual editors:** every card except the alert, launcher and wall-panel cards has a new "On a phone" field (default: the full card everywhere).
- **Automatic dashboard: one click.** The README now points to *Settings → Dashboards → Add dashboard → SF · Home (automatic)*, where it was already listed; the raw configuration editor is only needed for options.
- **README:** a shorter showcase first (automatic dashboard, cards that arrive filled, phones and wall panels), the SF family in one table, the "made with Claude" note in the credits.

## [1.26.0] - 2026-11-23
### Added
- **Controls card: more press options, like Home Assistant's own tiles.** `hold_action` now also works on a `dimmer` (long press on the bulb icon: the name and the − / + buttons are unchanged) and accepts `navigate` with a `navigation_path` such as `/lovelace/0`. New `tap_action: more-info` or `navigate` on `toggle` and `christmas` items makes a normal tap open the entity's page or a dashboard page instead of switching it. A `navigation_path` must be a path on the same site (a single leading `/`, no address, no `//`); anything else is ignored and the tile behaves as before. Available in the visual editor, in the 11 languages. Nothing changes for existing items. Animated preview in the README.

## [1.25.0] - 2026-11-23
### Added
- **Controls card: a long press can open the entity's page.** Add `hold_action: more-info` to a `toggle` or `christmas` item (also in the visual editor): a long press, a right click or the keyboard's context-menu key then opens the entity's own page (for a light: brightness, colour…), while a normal tap still toggles it and the click that ends a long press does not. Nothing changes for existing items. Animated preview in the README.

## [1.24.1] - 2026-11-22
### Fixed
- **Launcher cameras tile: "1 motion(s)" no longer breaks across two lines on a phone.** The tile now reads "1 motion" or "3 motions" (proper singular and plural in French, English, Spanish, German, Dutch, Italian and Portuguese; Polish and Russian use a count form that needs no plural, Chinese has none, and Arabic keeps its singular form).

## [1.24.0] - 2026-11-21
### Added
- **Automatic dashboard: two optional views, `lights` and `covers`.** Add them to `views` (they are not in the default list, so existing dashboards do not change). Lights: every light by room (dimmer or switch) and a confirmed "All off". Covers: every shutter, blind, curtain, shade, awning and window by room, with "Open all" and "Close all", both confirmed. A cover with a garage, gate or door device class, or with no class and such a word in its id or name, is not listed. **The bulk buttons only act on shutters, blinds, curtains, shades and awnings that support the service**: never on a window, never on a cover with no device class. Light groups are left out of the lights view. At most 150 devices are listed per view; the bulk buttons act on every eligible device of the selected rooms, including any beyond the 150. Titles in the 11 languages.
- **Automatic dashboard: floors.** When Home Assistant has floors (and `areas` is not used), rooms are ordered by floor, the Rooms view gets a full-width title per floor ("Other rooms" for rooms without one) and the new views name their groups "Floor · Room". At the same level, floors keep the order Home Assistant gives them. The `areas` option keeps the order you chose.
- **Live demo: the two new views.** A section "automatic dashboard" shows the Lights and Covers views on a small house with two floors; the buttons work (press "All off" or "Close all" twice). Animated previews of both in the README.
### Tests and project
- The automatic dashboard is now tested on a second, different house: unit tests with floors, light groups, a garage door, a gate, devices without area, hostile floors and 400 lights, and the end-to-end test on a real Home Assistant uses the `demo` integration with floors and areas, and opens every view.

## [1.23.0] - 2026-11-20
### Changed
- **Controls card: the fairy-light effect is now its own item kind, `kind: christmas`** (a toggle whose tile blinks like fairy lights while it is on; nothing extra is sent to the device). It replaces the `effect` / `effect_entity` options of 1.22.0, which are removed: they were released the same day, and a helper-driven mode was harder to set up than a dedicated item.

## [1.22.0] - 2026-11-20
### Added
- **Controls card: fairy-light effect on a toggle tile.** `effect: christmas` (always) or `effect_entity: input_select.x` (when its state is "Christmas") makes the tile of an item that is on blink like a string of lights, instead of staying a fixed colour. Visual only: nothing is sent to the device; it follows the theme colours and `prefers-reduced-motion`.

## [1.21.3] - 2026-11-20
### Deprecated
- **`sf-radar-card` (alias `sf-presence-card`) will be removed**, not before 2026-11-27. It keeps working as configured; a console warning (once per card type and page) and a notice in its visual editor announce it, and the card picker says so. `sf-setpoints-card` stays.
### Fixed
- Wall panel: an unavailable or unknown weather entity shows "no data", and the Jour screen's energy decision shows the plugged-in / free label, instead of the raw Home Assistant word.
### Tests and project
- The taint check and the robustness test no longer depend on the time of day (the wall panel screen is forced, the clock pinned).

## [1.21.2]
### Changed
- **Battery: an estimate now looks like one.** When the solar / grid split of the charge is not measured (no `from_grid` / `battery_from_grid`), the battery card and the energy card show it with **≈** and an explanatory tooltip in the 11 languages; with a measured value the ≈ is gone. The README spells out the difference between measured, calculated and estimated values.
- README: the Home Assistant section now separates the supported minimum (2024.11), the versions tested end to end and what is not verified.
### Tests and project
- `scripts/taint.mjs` now runs with the test suite: it also tries encoded and break-out payloads, and a template interpolation that no hostile scenario reaches must be on a reviewed list (`test/taint-reviewed.json`) or the check fails. A new check (`test/tools.mjs`) makes sure the benchmark and taint tools fail visibly with a non-zero exit code.
- A "card contract" lint rule: every card needs a full fixture (which puts it in every generic test), an editor specification, a required-configuration rule, and a place in the README and the demo.

## [1.21.1]
### Fixed
- **Fewer requests to Home Assistant while you edit a card.** Re-applying a card's configuration (the visual editor does it on every change) no longer throws away the history it had loaded: the automations card, for example, made about 150 requests per keystroke in a house with 150 automations, now none.
- **No work left behind when a card is removed.** The refresh timer of a card with a running timer, and the forecast subscription of the fresh-air and wall-panel cards, could stay alive if the card was removed at the wrong moment.
- **Unexpected data no longer breaks a card.** A unit, an options list or a console group with the wrong type (an integration or a YAML typo) is ignored instead of stopping the card; an unavailable weather or climate entity shows "no data" instead of the raw word.
- A camera showing an inline `data:` image keeps it intact; the hard-coded French "Erreur" in the popups is translated.
### Changed
- **Contrast.** A few text colours of the light theme (amber, cyan, heat, dry) and the red of the dark theme are about 3 % darker or lighter so that small text reaches the WCAG AA ratio (4.5:1). The look is otherwise unchanged.
### Tests and project
- New automated checks: hostile values in states and configuration, card life cycle, request counts, robustness to missing or odd data, accessibility (names, keyboard, Arabic direction), palette contrast and version consistency; a benchmark script (`scripts/bench.mjs`). `SECURITY.md`, Dependabot, pinned CI actions, contributor guide for adding a card.

## [1.21.0]
### Added
- **Battery: where the power comes from.** `sf-battery-card` shows *"Charging from ☀ Solar · ⚡ Grid"* while charging (options `solar`, `grid`, or a measured `from_grid`) and *"Covers N % of the home"* while discharging (option `home`). Without a measured value the split is an estimate: the grid import covers the charge first, the rest is solar. Nothing is shown when none of these entities is set. The battery's flow in `sf-energy-flow-card` turns orange when it is mostly fed by the grid, and a "Battery charge from solar" figure joins its footer (option `battery_from_grid` for a measured value). All options are new and optional: existing configurations are unchanged. 11 languages, editor fields included.
  Tested with simulated values only (no real battery was available to the author): reports are welcome in [Discussions](https://github.com/khrom06/SF-Cards/discussions).
- **Companion project: [SF Copilot](https://github.com/khrom06/SF-Copilot).** A separate card from the SF family that reads Home Assistant's own history, finds the things you keep doing by hand (same light at the same time, same switch after the same door, same appliance turned off after the same delay) and proposes the automation with its evidence, a dry run and two-press creation. Local, no cloud, no AI model. It is not part of SF Cards (its own repository, installed separately); the README now points to it.

## [1.20.2]
### Added
- **Ideas and feedback**: [Discussions](https://github.com/khrom06/SF-Cards/discussions) are open. Propose a card or an option and vote (👍) for the ideas you want most in [Ideas](https://github.com/khrom06/SF-Cards/discussions/categories/ideas), share your dashboard, ask for help, or tell us what is confusing or missing. Links from the README, the live demo and the "New issue" page; a short form for ideas.

## [1.20.1]
### Fixed
- `sf-report-card`: a yearly total of 10 000 kWh or more was cut off in its tile ("10723 k…"); it is now shown in MWh ("10.7 MWh").
### Added
- Animated previews of the five 1.20 cards in the README.

## [1.20.0]
### Added
- **Automatic dashboard (`strategy: { type: custom:sf-home }`).** A dashboard whose configuration is two lines builds itself from what Home Assistant knows: a home view (banner, one tile per room, weather and clock, agenda, media, water leaks), every room in full, climate, energy (the report, from the Energy dashboard settings), security (cameras, log of openings) and system (sensor batteries, automations). Hidden, diagnostic and configuration entities are ignored; empty views are left out; options choose the areas, the views, the theme / look / accent, and add your own cards or views.
- **New `sf-room-card`: one room, found from its Home Assistant area.** Temperature and humidity (the sensors set on the area first), CO₂, presence, thermostat, lights, covers, window sensors and media player are discovered; anything set by hand wins. Three sizes that follow the width: a compact tile (opens the room in a popup, or navigates), standard (dial, one button per light, covers, scenes, "all off") and large (temperature curve with min / max / target, devices of the room).
- **New `sf-media-card`:** artwork, title, artist, live progress, previous / play-pause / next, volume and mute — only what the player supports — and chips to switch between several players.
- **New `sf-weather-card`:** large clock and date, current conditions, the next hours (with rain risk) and the next days, from the forecasts of the weather entity.
- **New `sf-agenda-card`:** running timers with a live countdown, pinned reminders (`pin: true`, made for waste collection), and the next calendar events grouped by day.
- **New `sf-report-card`: the energy report of the week, month or year.** Consumption, solar used, autonomy and cost compared with the period before, one bar per day (solar / grid), who consumes, three facts worth knowing, navigation back in time, and **export as an image**. Reads the long-term statistics of your energy counters (`solar` + `export` accepted, like the Energy dashboard).
- **`look: calm` on every card** — same layout and colours without the glow, the corner brackets, the scan lines and the blinking dot; and **`accent`** (`amber`, `green`, `pink`, `red` or any `#rrggbb`) to recolour a card. Both can be set once for the whole dashboard from the Home Assistant theme (`sf-look`, `sf-accent`) and are in every visual editor.
- All five cards: visual editor, dark / light themes, 11 languages, keyboard and screen-reader support.
### Fixed
- `sf-launcher-card`: `summary: health` no longer raises a false configuration warning, and is back in the editor's list.
### Changed
- The live demo shows the 30 cards.
- `sf-radiators-card` keeps its own `accent` option (colour of the radiators); the new global accent reaches it through the theme variable only.

## [1.19.1]
### Fixed
- `sf-launcher-card`: tapping a value inside a popup (thermostat dial, setpoint, any clickable entity) now opens the entity dialog. The popup panel is attached to `<body>`, outside Home Assistant, so the `hass-more-info` events of the cards it holds never reached HA; the launcher now relays them.

## [1.19.0]
### Added
- **New `sf-upkeep-card`: maintenance forecast.** Filters, brushes, salt, descaling, detectors at end of life: each item shows *when* it will be due, learnt from the entity's own wear rate (least squares since the last reset, glitches ignored, long-term statistics beyond the raw history). Percent, time-left, date and "problem" entities; timeline of what is due; optional two-press reset button.
- **New `sf-air-card`: "should I open the windows?"** A verdict (open wide / quick airing / not needed / keep closed) from absolute humidity inside vs outside, CO₂, indoor and outdoor PM2.5, rain, wind and the comfort range, with its reasons and the best hour of the next 12 (hourly forecast). **Several rooms** (`rooms:`): one line and one verdict per room, the most urgent one leads; per-room thresholds; `areas` for open-plan spaces covered by the same sensors; `openings` (window / door contacts) to confirm the room is being aired, or to say "close it" when it has been open long enough or should not be open at all.
- **New `sf-automations-card`: health of your automations.** Broken (invalid config, error on the last run), pointing at an unavailable or missing entity, silent for N days, disabled, running now; health ring, counters and a 24 h pulse of runs. Read-only.
- **New `sf-cycles-card`: appliance cycles from a power plug.** Live cycle with animated drum, elapsed time, expected end learnt from past cycles, energy and cost; last cycle and the week otherwise.
- All four: visual editor, dark / light themes, 11 languages.
- **Animated previews of every card** in the README (`assets/anim/*.webp`), recorded from the live demo with invented data.
- The live demo now shows all 25 cards, including the host card and the four new ones.
### Changed
- `sf-trend-card`: the range buttons (`ranges`) can now be set in the visual editor.
- README: installation through Marketplace (Home Assistant 2026.11) / HACS default catalogue.

## [1.18.0]
### Added
- **New `sf-host-card`: monitoring of a computer or server.** Three animated gauges (CPU, GPU, memory) with temperatures and power, bars for video memory, disk and swap, a live network curve, and a footer with power draw, energy counter, containers, Wi-Fi signal and load. It only displays states already in Home Assistant, so any exporter works (MQTT discovery script, System Monitor, Glances, Proxmox…). Amber / red thresholds are configurable, `power_estimate: true` marks estimated power with "≈", and the card greys out when the host is offline. Dark and light themes, 11 languages, visual editor.

## [1.17.0]
### Added
- **`sf-ns-card`: `layout` option** — reorder the blocks of each screen (Morning / Day / Evening / Night) in config, e.g. to put the energy wheel on the right instead of the left. Default unchanged if you don't set it; an unknown block name is ignored, an unlisted one keeps its place (nothing can disappear). Evening and Night size each row to what's actually in it in the order you chose, so an unused block never leaves an empty gap. One known limitation documented in the README: the Day screen's `energy_stats` block needs the tall cell, forcing it into the small one can make its text overlap.
- **`sf-ns-card`: the evening tiles (`tiles:`) now use balanced columns** from the real number of tiles (2 tiles → 2 columns, not always 3), the same `balance()` mechanism as the other SF-Cards tile grids.
- **`sf-ns-card`: confirmed compatible with every current Sonoff NSPanel screen size** (480×320, 480×480, and the 120‑type's two orientations, 1334×750 and 750×1334) — checked with real screenshots of all 4 modes at each size, not just assumed from the `vmin` sizing. See the README table.
### Fixed
- **`sf-alert-card`: the triggered (full-frame red) state is now announced to screen readers** (`role="alert"`, `aria-live="assertive"`), and the doorbell snapshot image has an `alt` text (it had none). Verified in a real browser; this state has no automated render-test coverage yet (not exercised by the default fixtures).
### Changed
- `test/render.html` gained render tests for both new `sf-ns-card` behaviours (layout reorder, tile column count).

## [1.16.1]
### Changed
- `dist/sf-cards.js` (the file HACS/Lovelace loads) is now minified at build time (esbuild): ~12% smaller over the wire after gzip, which HA already serves. No behaviour change — pixel-identical renders, same 440 snapshots, confirmed with a pixel-by-pixel screenshot comparison against the previous build. `src/` stays the readable source of truth; `test/lint.js`'s reliability rules now scan `src/*.js` instead of the (now minified) `dist/sf-cards.js`, so their line numbers stay meaningful.

## [1.16.0]
### Added
- **Equal heights for every card** (sections view): all cards now fill the height of their cell, so cards side by side line up when you give them the same number of rows (drag the resize handle, or `grid_options: { rows: N }`). Nothing changes when the cell is not taller than the content; in a cell shorter than the content the card scrolls.
- **Balanced columns** for the tile cards too — equipment (`sf-machines-card`), sensor batteries (`sf-cells-card`), radiators and cameras: as many columns as fit, evened out (5 tiles become 3 + 2, never 4 + 1), re-rendered only when a column count changes.
- Sections-view grid options for every card (minimum width so it cannot be dragged to an unusable size).
- `test/layout.mjs` now also checks, for every card at phone / tablet / desktop widths, that nothing overflows and that the card stretches to a taller cell.
### Changed
- The equipment tiles are 3 pixels shorter at the bottom (a stray text-baseline gap is gone).

## [1.15.0]
### Added
- **Layout that follows the room you give a card** (energy flow and climate cards first). The card measures its own width and chooses its arrangement from that, not from the screen: the house modes sit on even rows (six modes become 3 + 3, never 5 + 1), the rooms on balanced columns (five rooms become 3 + 2, never 4 + 1), the modes shrink to icons when the card is very narrow, and long labels are shortened with "…" instead of wrapping. The re-render only happens when a column count changes (never on every pixel), so resizing cannot loop and animations are not restarted.
- **Equal heights**: in a sections view, when you give a card more rows (drag its resize handle, or `grid_options: { rows: N }`) the content takes the extra height — the energy flow spreads out, the rooms grow — so two cards side by side line up. In a cell shorter than the content the card scrolls instead of cutting controls off. Nothing changes when the cell is not taller than the content.
- Sections-view grid options for both cards (`getGridOptions`): minimum size so they cannot be dragged to an unusable width.
- `test/layout.mjs` (run by `./test/run.sh`): columns at 8 widths in LTR and RTL, no overflow, equal heights, no render loop, grid options. `test/demo_layout.html` is a fake-data page to look at the arrangement at any width.
### Changed
- Climate card: the house-mode label is now on its own line above the buttons, and the mode "Dehumidify" gets the drop icon.

## [1.14.1]
### Fixed
- Light theme: small secondary text (labels, units, state captions) and unavailable tiles are now darker and more contrasted.

## [1.14.0]
### Added
- **Real light theme**: a dedicated light palette built on CSS custom properties (`--sf-*`) replaces the previous brightness-inversion filter. Better contrast, no filter cost on animations, images untouched.
### Changed
- All colours in the code are semantic tokens; a lint rule forbids hard-coded colours. SVG attributes using `var()` are mirrored to inline styles for Safari.
### Removed
- **Seasonal themes** (Halloween / Christmas decorations, `events: false`, `window.SF_EVENTS`, `?event=`): removed to keep the library focused. An `events:` option left in an existing configuration is ignored without any warning.

## [1.13.0]
### Changed
- The library is now written as modules in `src/` and built into the single `dist/sf-cards.js` (byte-for-byte concatenation); `./test/run.sh` also checks 440 render snapshots (every card, language and theme) so that behaviour-preserving refactorings can be proven.
- **Translation ids**: every UI text has a neutral namespaced id (e.g. `health.all_good`) with its eleven translations on one table line; the French text still works as a legacy key. Nothing changes on screen (render snapshots identical in all 11 languages).
- The three cards that load data (trend, timeline, mini-curves) share one guarded `SfLoader` (one run at a time, validity period, failure back-off).
### Added
- **Friendly card names**: `sf-energy-flow-card` (was `sf-reactor-card`), `sf-vehicles-card` (`sf-hangar-card`), `sf-home-banner-card` (`sf-bridge-card`), `sf-controls-card` (`sf-console-card`), `sf-presence-card` (`sf-radar-card`). The original names keep working (same card, options and editor); the card picker lists the friendly names.
- **Configuration validation** (non-blocking): probable typos (`hieght` → did you mean `height`?), wrong types, out-of-range numbers, unlisted choices and malformed entity ids are reported in the browser console and in a banner of the visual editor; the card still works as configured. Derived from the editor specs; options the specs do not describe are never flagged.

## [1.12.0]
### Added
- `sf-trend-card`: **forecast against reality**. `window: today` (local midnight to midnight, with a "now" marker and a "Today" range button), per-series `attribute` (draws, dashed, a time-indexed attribute of the entity's current state, e.g. the `watts` forecast of a solar-forecast sensor) and per-series `factor` (e.g. 1000 to compare a kW sensor with a forecast in W). The attribute read is bounded (5,000 entries).
- `sf-machines-card`: **mini-curves** in `value` / `percent` tiles (`spark: true` = 24 h, or a number of hours, 1 to 168). Grouped requests (one per distinct duration), refreshed every 5 minutes, at most one retry per minute after an error.
- `sf-launcher-card`: **health tile** (`summary: health`): verdict of a health card's checks on the tile, red and pulsing when a critical check fails.

## [1.11.1]
### Fixed
- `sf-trend-card`: a series that did not change during the window (only its start state is returned) is now drawn as a flat line up to now instead of nothing ("No data").
### Added
- `sf-trend-card`: per-series `axis: right` — a second scale on the right so that, e.g., the outdoor temperature no longer flattens the indoor curves.
- `sf-timeline-card`: per-entity `states` (only show these states) and `min_gap` (minutes between two events of the entity) to tame flickering detectors.

## [1.11.0]
### Added
- `sf-assistant-card`: **state of an assistant**, read-only — phase (idle / listening / thinking / running / replying / error), last request, current action, result, last reply, optional action buttons. Works out of the box with Assist satellites; `phases` maps any other entity. Text capped, ages refreshed every minute, visual editor and 11 languages included.
- `sf-launcher-card`: **adaptive mode** — `mode_entity` + per-tile `modes`: tiles matching the current mode (Morning / Day / Evening / Night…) move first and are highlighted. No effect without `mode_entity` (existing dashboards are unchanged).
- `sf-health-card`: **overview of your own checks**. You list entities and what is normal for each (`ok` / `bad` states, `min` / `max`, `stale` minutes); the card gives one verdict (all good / warning / critical) and the anomalies, critical first, grouped by subsystem. Decides nothing (applies your rules to existing states, no request), age checks re-evaluated every minute. Visual editor and 11 languages included.
- `sf-timeline-card`: **timeline** of the latest state changes of the chosen entities (logbook), grouped by day, in plain words per entity type (door open / closed, motion, leak, alarm armed / triggered, lock, presence…), alerts coloured, identical consecutive events merged. Read-only, failure-safe (one retry per minute at most), visual editor and 11 languages included.
- `sf-trend-card`: **history curves** (read-only). Several series on one chart (same unit) or one line each, range buttons (default 6 h / 24 h / 7 d), hover / touch readout, long-term statistics beyond 48 h with fallback to the history. Failure-safe: at most one retry per minute, bounded point count, entity ids validated. Visual editor and 11 languages included.
### Fixed
- Card editor: cards nested in a panel (launcher) now get `hass` updates in their own editor.
- Every card now calls the base `disconnectedCallback`, so timers never stack or outlive a card when HA moves it in edit mode.

## [1.10.1]
### Fixed
- Card editor: choosing an entity could freeze the page (browser tab or iOS app). The red "required field" marking re-triggered its own observer in an endless loop because `:scope > style` never matches inside a shadow root. Regression test added.
- `sf-ns-card`: a failing hourly-forecast subscription (weather entity without hourly forecast, unavailable…) was retried on every `hass` update, i.e. several times per second. It is now retried at most once a minute.

## [1.10.0]
### Added
- `sf-setpoints-card`: **setpoint editor**. Tap a value to open an editor with a slider and large − / + buttons (range and step read from the `input_number`), then *Apply*. Choose the scope: this value only, the whole program (column) or the whole room (row). Works on phones, where the inline − / + buttons are hidden. 6 new translated strings (11 languages).

## [1.9.1]
### Fixed
- Seasonal theme: the welcome banner (`sf-bridge-card`) now gets the decoration too.

## [1.9.0]
### Added
- **Seasonal themes**, automatic by date, on every card: Halloween (20 Oct – 1 Nov: orange accents, cobweb and pumpkin) and Christmas (1 – 26 Dec: red accents, tree and snow). The wall-panel card gets a full theme (pumpkin, flying bat, falling snow; never at night). Turn off with `events: false` on a card or `window.SF_EVENTS = false`; preview with `?event=halloween|noel`. Respects *reduce motion*; red alerts keep their red.

## [1.8.1]
### Added
- Continuous validation (HACS action + render tests), live demo page, contributing guide and issue templates. No change to the cards.

## [1.8.0]
### Added
- **`sf-ns-card` — full-screen panel** (16th card) for a wall tablet or a **Sonoff NSPanel Pro** (480 × 480): one screen that changes with the time of day — **Morning** (weather with a 12-hour rain strip and a "rain in 40 min" / "dry for 12 h" message, vehicles, room temperatures, shortcuts), **Day** (solar core, rich Home / Charger / Grid tiles with the two biggest consumers, charger current and solar share, peak / off-peak price and cost per hour, fridge and freezer), **Evening** (ambience tiles, daily summary: kWh, estimated cost, solar share, comparison with yesterday, vehicle levels) and **Night** (standby sentinel: leaks and locks, "good night" with confirmation). A red alert line (leak, unlocked car, low battery, cold room, warm fridge) slides in at any time; a dock keeps *turn off / shutters / dimmed / vacuum / mode* within reach, and the vacuum popup has your shortcuts, *return to base* and *stop*.
  - Sized in `vmin`, so it stays proportional (tested at 480 × 480 in 11 languages × 4 modes); `--sf-ns-height` overrides the available height; `hide_header: true` hides the Home Assistant top bar (kiosk) and `?header=1` brings it back; `?mode=Evening` previews a mode; the mode follows an optional `input_select` (Morning / Day / Evening / Night, French names accepted too) or the clock; long press opens an entity's details.
  - No default entity, nothing personal: everything comes from the card configuration. Visual editor, 11 languages, light / auto theme, reduce-motion, keyboard access.
  - The daily summary reads hourly long-term statistics of your cumulative energy counters (`energy.day`: `import`, optional `export` and `solar`, optional `hp` / `hc` prices and `hc_hours`).

## [1.7.0]
### Added
- **Light theme**: `theme: dark | light | auto` on every card (editor field included), or once for all cards via the `--sf-theme` CSS variable of your HA theme (re-read when the HA theme changes). `auto` follows the HA theme. In a launcher popup the sheet gets a real light look, SF cards switch to light themselves (no double inversion, snapshots keep their colours) and standard HA cards keep their own look.
- **Accessibility**: clickable elements are real buttons (role, focus ring, Enter / Space, accessible names with spaces between blocks, `aria-pressed`), popups are dialogs (focus in / back, Esc), alert levels spelled out ("critical" / "warning"), `prefers-reduced-motion` respected, larger touch targets on touch screens.
- **Locale-aware numbers and dates**: the decimal separator follows the HA profile language (`20,5` in French), Latin digits for numbers *and* dates (even with `ar-SA`), no thousands separator, plain `-` for negatives. The timestamp tile no longer forces French.
- **Editor — fill from a device**: vehicle, charger and battery editors can pick a HA device and fill the empty fields from its entities (by `device_class`, unit and name). Cautious: ambiguous fields stay empty; hidden entities, 12 V batteries, odometers, connectivity sensors and pause / lock / schedule switches are skipped; it never overwrites a filled field; a notification says how many fields were filled. Needs the entity registry in the frontend (Home Assistant 2023.3+).
- **Vehicles card — wider compatibility**: "plugged in" and "charging" accept `on` / `off` *and* the status words chargers publish (`Charging`, `Connected`, `Plugged in`, `Awaiting start`, `SuspendedEV`, `Charge done`…; case, spaces and dashes ignored), from any entity type. `connected_states` / `charging_states` override the built-in lists (per charger and per car). Without a charging entity, charger power above 50 W counts as charging, and charging implies plugged in.
- **Vehicles card — several chargers**: `chargers: [{ name, connected, charging, power, current, decision, mode }]` (up to 4), each with its own state, power and optional mode selector. Header: *charging* if any charger charges; the launcher tile sums the power. The single `charger:` syntax is unchanged.
- **Vehicles card — up to 3 cars** (was 2), laid out in a row above the chargers.
- **Vehicles card — distance unit**: `distance_unit: auto | km | mi` (`auto` shows the range sensor's own unit; `km` / `mi` converts).
- **Vehicles card — `select` mode entities**: the charge-mode selector works with `select` entities as well as `input_select`.
- **Charger controls (optional)**: `controls: true` shows Start / Stop (`switch`, two taps to stop; `switch_invert` for pause-type switches) and current − / + (`number`, bounded by its min / max or by `current_min` / `current_max`, `current_step`). Nothing changes without `controls: true`.
- **Mandatory fields**: required fields of the visual editors are marked with a red bar and a red asterisk; an amber banner lists what is missing, and a card with nothing useful to show displays "Card to complete" instead of an empty frame.
- **Duplicate resource guard**: if the file is loaded twice (HACS + manual), the first copy stays active and a console warning explains it.

### Changed
- **Behaviour changes to know about**: the vehicles card's info line, mode selector and figure boxes, the energy card's footer boxes and the battery card's blocks are now **centered** (they were left-aligned or spread); a charger counts as *plugged in* when it is charging, and more status words are recognised (`full`, `finished`, `waiting`…), so a status sensor that used those words may now read as plugged in.
- Visual editor: the charger entity pickers are no longer limited to binary sensors; two YAML fields for custom status words; all new fields translated in 11 languages.
- Render tests now also cover the editors, locale numbers, accessibility, themes, charger controls, the device guess, injection attempts (attributes, CSS, texts), hostile states and every fix below. README screenshots refreshed.

### Fixed
- An invalid Home Assistant language (`en_US`, empty…) no longer breaks rendering: it is normalised and falls back to English, for numbers and dates alike.
- Climate card: no more `NaN°` when the room probe is missing and the climate entity has no current temperature.
- The two-tap confirmation (*Stop?*) survives a card refresh (a moving power value redraws the card every few seconds); an armed button announces the confirmation.
- Launcher popups: closing one opened by a direct link no longer navigates back out of the dashboard; closing then opening another tile at once no longer closes it; a popup can no longer reappear (or stay) after its card is removed from the page.
- Vehicles card: a charger power in kW or MW is read correctly (it showed `7 W` for 7.2 kW and ignored the charging state); the English info line no longer has a French space before the colon.
- Battery card: the estimated time can no longer read `1h60`.
- Accessibility: tiles and elements with no target entity are no longer announced as buttons; current − / + only appear when the value is a number.
- Camera card: `refresh` is bounded (1 – 3600 s, 0 or invalid falls back to 5 s) and re-read on every config change.
- Launcher: the tile summaries read the card configuration through the same normalisation as the card itself, so a mistyped card inside a tile no longer empties the whole launcher; a tile `hash` with accents or spaces (`énergie`) now works for the URL, the history and direct links; a launcher with an explicit `theme: dark` keeps its popup cards dark even when the HA theme is light; a card rendered before being attached re-reads its theme once it is.
- Accessibility: icon-only buttons (cover arrows, plug…) get an accessible name; only one confirmation button can be armed at a time.
- Numbers: a tiny negative value no longer reads `-0.00`; `kw()` handles missing values and rounds `999.6 W` up; a power in `mW` (milliwatt) is no longer read as megawatts.
- Layout: German, Dutch and Russian labels no longer overflow the summary and footer boxes on narrow screens (columns can shrink, long words wrap).
- Visual editor: going back to a configuration that was already emitted is no longer ignored, and the emitted YAML no longer gets empty `charger: {}` / `flows: {}` / `chargers: []` entries.
- Regular expressions: a group repeated a fixed number of times (`(a|b){2}`) is accepted; a refused pattern is reported once in the browser console instead of being ignored silently.
- Mistyped configurations (a string where a list is expected, empty entries) no longer crash a card; a Home Assistant object without `states` no longer throws; states such as `constructor` or `__proto__` no longer break the climate, bridge, console or radiators cards.

### Security
- Everything coming from entities (names, states, units, options) and **everything interpolated into an HTML attribute** (ids, services, SVG attributes…) is escaped, as are the vehicle, presence-radar and room labels coming from the configuration. A fuzz test poisons every text field of every card, one at a time.
- **CSS values from the configuration** (`color`, `accent`, `span`) only accept safe forms (hex, colour name, `rgb()` / `hsl()`, `var(--x)`, 1–4 columns); anything else is dropped, so a shared YAML cannot inject styles, tags or URLs. The climate dial range is bounded.
- Image URLs from entities (`entity_picture`) must start with `/`, `http://`, `https://` or be a base64 `data:image/` (PNG, JPEG, GIF, WebP) — never `javascript:`.
- Regular expressions from the configuration (`include_pattern` / `exclude_pattern`) are length-limited, compiled once, and ignored when invalid or when they nest quantifiers (ReDoS freeze). Very long entity names no longer freeze the cards.
- Keyboard activation ignores key repeat (a held key cannot get past the *Stop* confirmation) and no longer triggers a parent through a nested button.
- A service called by a card must look like `domain.service`; popups only create directly custom elements with a valid name (everything else goes through Home Assistant's own card helpers).
- Services reachable from a card are still chosen by the configuration, like Home Assistant's own `call-service` tap action: **read any YAML you copy from the internet before pasting it** (mentioned in the README).

## [1.6.0]
### Added
- **Several batteries**: `sf-battery-card` and the energy card accept `batteries: [{ name, soc, power, capacity_kwh, invert }]`. Overall level weighted by capacity (simple average if a capacity is missing), summed power, total capacity for the time estimate, one row per battery under the ring. An unavailable battery is left out of the average. The energy card still shows a single battery node.
- Visual editor: a "Batteries" list on both cards, translated in all 11 languages.

### Changed
- **Energy card on phones**: solar now sits above the core (like on wide screens) instead of beside it; the grid stays on the side. Without solar, the core moves up.
- Fixed a first-frame glitch: before it knew its width, the energy card briefly drew the wide-screen layout on phones.
- The single-battery fields (`soc`, `power`, `capacity_kwh`, `battery_soc`, `battery_power`) are unchanged and keep working.
- Render tests check that solar is above the core at both widths, and cover the multi-battery maths (weighted level, summed power, fallback, unavailable battery) and the launcher summary.

## [1.5.0]
### Added
- **Seven new languages**: Dutch, Italian, Portuguese, Polish, Russian, Chinese (simplified) and Arabic — 11 languages in total. Regional variants (`pt-BR`, `zh-Hans`…) fall back to their family.
- **Right-to-left layout** for Arabic (diagrams and dials keep their natural orientation).
- Screenshot of the battery card in the README.

### Changed
- Render tests now cover all 11 languages, the right-to-left switch and regional variants.

## [1.4.0]
### Added
- **Launcher**: a popup can now open **any Home Assistant card** — standard ones (`vertical-stack`, `weather-forecast`, `history-graph`…) as well as other custom cards — not only SF cards.
- **Bridge**: off-peak hours are now a real setting. `hc_windows` takes as many ranges as your contract has (2, 3…); they decide peak / off-peak and the countdown. Without ranges, the card compares `price` with `hc_price`; without either, nothing is guessed and no HP/HC label is shown.
- Automatic render tests (`test/run.sh`): every card, 4 languages, "no solar" and "empty card" scenarios, missing translations, multi-range off-peak logic, popups. Run before each release.

### Changed
- The 22:00–06:00 default off-peak range is gone (it showed wrong tariffs for contracts with other hours).

## [1.3.0]
### Added
- **`sf-battery-card`**: home battery — level ring, charge / discharge, estimated time, daily energy, health, mode selector. Hides itself without `soc` / `power`.
- Energy card: optional battery node (`battery_power`, `battery_soc`, `battery_invert`).
- Launcher summary `battery`.

### Changed
- Anything that is not configured is no longer displayed: solar node and "solar autonomy", fossil share, instant cost, bridge "solar left" and "house mode", hangar flows, ledger solar share and legend.

## [1.2.1]
### Added
- Bridge: `home_states` option (a custom home zone smaller than "Home" was shown as away).

## [1.2.0]
### Added
- **`sf-radiators-card`**: radiators driven by presets, with optional setpoint (turn it off for pilot-wire heaters), presets from a `select` entity, preset labels, daily energy bar, connection warning.

## [1.0.0]
### Added
- First public release: 13 cards (bridge, energy, climate, console, launcher, alert, hangar, machines, cells, camera, setpoints, ledger, radar), visual editors, en / fr / es / de, embedded fonts, optional theme.
