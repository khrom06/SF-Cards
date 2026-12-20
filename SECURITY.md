# Security policy

SF Cards is a front-end resource for Home Assistant: it has no server and no account, and its code makes no request to an outside server of its own (the language files are loaded from the folder the cards are installed in). Its data comes from your Home Assistant. Two things still reach the network, and both are done by your browser, not by the cards: the images an entity points to (see below), and the help page, which only opens when you click the "? Help" button of the editor (a link to GitHub Pages carrying the card name and the language, nothing about your home).

## Reporting a vulnerability
Please **do not open a public issue** for a security problem. Use GitHub's private reporting: **Security → Report a vulnerability** on this repository. Include the card, the configuration or entity state that triggers it, and what you observed. SF Cards is maintained by one person: expect an answer as soon as possible, not a guaranteed delay. A confirmed problem is fixed in a new release.

## What is protected
- **Text from entities** (names, states, units, attributes) goes through an escaping function before it is written into the page (`esc()`; numbers go through `nf()` / `numAttr()`, which only ever print a finite number or escaped text). A cloud integration can publish any JSON for any attribute, so this covers strings, numbers, lists and objects alike.
- **Configuration values** are filtered where they would be dangerous: colours and accents (CSS context), image addresses and dashboard paths (`src/06-config-normalise.js`, `navPath()`), service names (`domain.service` only).
- **Service calls** come only from your own dashboard configuration; heavy actions can require a second press (`confirm`). Toggling a lock, an alarm panel, a valve, or a garage door / gate / door asks for a second press by default, and the room card does not list those covers by itself from an area.
- **Images** from entity attributes (camera snapshots, album art, robot maps) are only accepted if they are a relative address, an `https://` / `http://` address or an inline `data:image/` picture, and they are loaded with `referrerpolicy="no-referrer"`. They are still requested by your browser **from whatever host the address points to**: if an integration publishes the address of a third-party server, that server sees your browser's request (your IP address, the time). SF Cards cannot prevent that; a Home Assistant proxy address (`/api/…`) does not leave your installation.

## How this is tested (what the tests do and do not cover)
Every run of `./test/run.sh` (and of the CI) does the following in a real headless Chrome:
- `test/security.html`: every card in `FULL` (test/fixtures.js) is rendered with hostile entity states, with hostile configuration (colours, addresses, texts), and with a **fuzz of every entity attribute** (the unit and the device class included, and attributes no fixture lists) turned into a hostile string, a number-looking string, a list and an object. No script, inline handler or `javascript:` address may appear in the page.
- `scripts/taint.mjs`: instruments every `${…}` of every template (about 2 200 sites), replays hostile values through hostile states, attributes, configuration, entity ids and "active" states, and fails if a raw hostile value reaches an HTML interpolation. A site that no hostile scenario reaches must be on a list a person read (`test/taint-reviewed.json`).
- `test/editors.html`, `test/help.mjs`, `test/robustness.html`: the visual editors, the help page and odd data.

What this is **not**: a formal proof. It exercises the configurations of the fixtures, one card at a time, with the payloads listed in the tests; an option or a combination that no fixture uses, or a payload shape nobody thought of, can escape it. Findings from the reviews are in `docs/audit/`. If you find a way through, please report it (below).

## Out of scope
Anyone who can edit your dashboard can already call any service and display anything; this is how Home Assistant dashboards work, not a vulnerability of SF Cards.

## Not a security boundary
- The launcher card's `users:` option only **hides a tile** from the other Home Assistant users in the dashboard. It does not protect anything: the dashboard configuration, the entities and the services are available to every user who can open the dashboard (and to anyone who can read its configuration or use the Home Assistant API). Do not rely on it to keep a user away from a control; use Home Assistant's own permissions for that.
