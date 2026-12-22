# Customization, editor and look

Everything that applies to every SF card: the visual editor, languages, light theme, the calm look, layout, accessibility. Back to the [README](../README.md) · [card reference](cards.md).

## Features

- **30 cards, one look** (neon, or `look: calm`) — cyan / amber / red / green neon on a deep‑blue background, Orbitron + B612 Mono fonts, corner brackets, scan lines, glow.
- **Cards that arrive filled** — added from the card picker, a card already shows your own rooms, thermostats, lights, weather or Energy dashboard counters; the editor shows what was picked, and flags an entity that no longer exists.
- **Visual editor for every card** — pick entities from drop‑downs, add / reorder / delete rooms, groups, tiles and devices with buttons. Advanced fields (service data, popup card…) stay editable as embedded YAML, and nothing you typed in YAML is ever lost by the editor.
- **Made for phones** — `sf-launcher-card` turns any card into a summary tile that opens in a bottom‑sheet popup (the phone's Back button closes it, `#hash` deep links work) — [see it on a phone](cards.md#on-a-phone).
- **Dynamic layouts** — the energy card re‑flows by itself for 2 or 12 devices, on a phone, a wall tablet or a wide desktop dashboard; idle devices can be hidden automatically and the number of displayed devices is capped.
- **Eleven languages** — English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese and Arabic (right-to-left), picked automatically from each user's Home Assistant profile (English for any other language).
- **Light or dark** — dark neon by default; `theme: light` or `auto` (follows the Home Assistant theme) per card, or once for all cards with a CSS variable.
- **Accessible** — keyboard and screen-reader friendly (real buttons, focus ring, Enter / Space), animations can be switched off, alert levels are spelled out, popups are proper dialogs.
- **No dependencies, no external resources** — one JavaScript file plus one small file per extra language, loaded only by the people who use it; the two fonts are embedded (SIL OFL).
- **Safe by design** — a missing, `unknown` or `unavailable` entity shows a grey "—" / "no data", never a fake "OK".

## Visual editor

Edit a dashboard, open any SF card and switch to the **visual editor**. **Every SF card has one** — to our knowledge SF Cards is the only collection where all the cards can be set up by clicking, and almost everything can be done there; the few advanced options that still need a little YAML are named as such:

- fields are real Home Assistant pickers (entities filtered by domain, icons, numbers, toggles);
- **Help in the editor** (robots card first, the other cards follow): a short sentence under each option says what it does, and the **? Help** button at the top opens a help page for that card in your browser, in your language. The link only carries the card name and the language, nothing about your home (like any web page, it is served by GitHub Pages, which sees the visit). You can also open it yourself: [Robots card help](https://khrom06.github.io/SF-Cards/help.html?card=sf-robots-card) (use the *Language* menu to switch);

<table><tr>
<td align="center" valign="top"><img src="../assets/anim/help-editor.gif" alt="Robots card editor: a short sentence under every option, the settings you rarely change folded away with their help, then the ? Help button opens the help page in the browser" width="300"><br><sub><b>Help in the editor.</b> A sentence under each option, and a <b>? Help</b> button.</sub></td>
<td align="center" valign="top"><img src="../assets/anim/help-languages.gif" alt="The help page of the robots card shown in English, French, German and Arabic (right to left)" width="300"><br><sub><b>Your language.</b> The same page in 11 languages, right to left for Arabic.</sub></td>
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

> The languages were chosen from available proxies (Home Assistant publishes no usage statistics per language): the countries behind most downloads and website traffic, and the languages of the HA frontend. **The translations other than French and English were written by Claude** (an AI), not by native speakers; **native speakers are very welcome to review and correct them**.

French and English are inside `sf-cards.js`; each other language is a small file next to it (`sf-cards-i18n-de.js`…), installed with the release and loaded only by the people who use it, so nobody downloads ten languages to read one.

Want another language, or a better translation? All the texts live in one table, [`src/03-i18n-data.js`](../src/03-i18n-data.js) (*id → `[French, English, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese, Arabic]`*). Pull requests are welcome.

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

<a id="look-and-accent"></a>

## Look, accent and animations

<p align="center"><img src="../assets/looks.png" alt="The same room card: neon, calm dark, calm light, amber accent, pink accent on light" width="820"></p>

Three options work on **every** card, without changing its layout:

```yaml
type: custom:sf-room-card     # any SF card
look: calm                    # neon (default) | calm
accent: amber                 # amber | green | pink | red | any #rrggbb colour
motion: off                   # on (default) | off: no animation at all
```

- **`look: calm`** keeps the layout, fonts and colours but removes the glow, the corner brackets, the scan lines and the blinking dot. It reads better on a wall screen at night and sits well next to standard Home Assistant or Mushroom cards. Combine it with `theme: light` for a plain light card.
- **`accent`** replaces the main cyan. The four presets follow the dark and light palettes (readable in both); a custom `#rrggbb` is used as is.
- **`motion: off`** stops every animation. Useful on an old wall tablet (animations are most of what the cards cost at rest), or if movement bothers you. The *reduce motion* setting of your device is followed anyway.
- **Set them once for every card**, with your Home Assistant theme. An option set on a card always wins. No theme file yet? Setting the option on each card is easier. If you have one (in `/config/themes/`), add the lines under its name, then run the action **Reload themes** (**Tools → Actions**):

  ```yaml
  My theme:
    sf-theme: light        # dark | light | auto
    sf-look: calm
    sf-accent: amber
    sf-motion: "off"       # with the quotes
  ```
- The three options are in the visual editor of every card ("Style", "Animations" and "Accent colour").
- `sf-radiators-card` already had an `accent` option (the colour of the radiators): it keeps that meaning there; use the theme variable to recolour its frame.

## Layout

The cards **adapt their arrangement to the room you give them** (their own width, not the screen's), and fill the height of their cell — something Home Assistant does not do for custom cards on its own. The energy flow and climate cards reorganise themselves; the tile cards (equipment, sensor batteries, radiators, cameras) use balanced columns; every card stretches to a taller cell.

<p align="center"><img src="../assets/layout.png" alt="Energy flow and climate cards side by side, same height, in a Home Assistant sections view" width="820"></p>

- **Even rows**: house modes in as many columns as fit, evened out (6 modes → 3 + 3), rooms and tiles on balanced columns (5 → 3 + 2); icon-only modes when very narrow; long labels end with "…".
- **Equal heights** (sections view): drag the card's resize handle taller, or set `grid_options: { rows: 13 }`: the content takes the extra height (the energy flow spreads out, the rooms grow). Give the cards side by side the same number of rows and they line up (any SF card). In a cell shorter than the content the card scrolls instead of cutting controls off.
- Equal heights work in a **sections** view and in a **panel** view (the card fills the screen). Home Assistant does not stretch custom cards inside a `horizontal-stack`; use a sections view there.
- **Width in a section**: set `grid_options: { columns: full }` to use the whole width of a section of 2 or more columns (the Home Assistant default is half a section).
- It is safe: only a change in the number of columns triggers a redraw, never every pixel, so resizing cannot loop or restart the animations. `./test/run.sh` checks columns, overflow, equal heights and the absence of render loops.

## Accessibility

Everything clickable is a real button for keyboards and screen readers (role, focus ring, **Enter / Space**, a name read aloud, `aria-pressed` on selectors). Popups are dialogs: the focus moves in and comes back, **Esc** closes. Alert levels are spelled out ("critical", "warning") instead of relying on colour alone. If your phone or computer is set to *reduce motion* (in its accessibility settings), the animations stop by themselves; you can also stop them on one card (visual editor → **Animations** → *Off*). Touch screens get larger tap targets.

## Numbers

Decimals follow the language of your Home Assistant profile (`20,5 °C` in French, `20.5 °C` in English), with Latin digits everywhere and no thousands separator.

## Optional theme

[`themes/sf_hud.yaml`](../themes/sf_hud.yaml) dresses the **native** Home Assistant cards (history graphs, logbook, entities lists…) in the same colours. Copy it to `/config/themes/` (with `frontend: themes: !include_dir_merge_named themes` in `configuration.yaml`), reload themes, then set `theme: SF HUD` on a view.
