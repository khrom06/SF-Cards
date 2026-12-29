# Customization, editor and look

Everything that applies to every SF card: the visual editor, languages, light theme, the calm look, layout, accessibility. Back to the [README](../README.md) · [card reference](cards.md).

## Features

- **30 cards, one look** (neon, calm or glass) — cyan / amber / red / green neon on a deep‑blue background, Orbitron + B612 Mono fonts, corner brackets, scan lines, glow.
- **Cards that arrive filled** — added from the card picker, a card already shows your own rooms, thermostats, lights, weather or Energy dashboard counters; the editor shows what was picked, and flags an entity that no longer exists.
- **Visual editor for every card** — pick entities from drop‑downs, add / reorder / delete rooms, groups, tiles and devices with buttons. Advanced fields (service data, popup card…) stay editable as embedded YAML, and nothing you typed in YAML is ever lost by the editor.
- **Made for phones** — `sf-launcher-card` turns any card into a summary tile that opens in a bottom‑sheet popup (the phone's Back button closes it, `#hash` deep links work) — [see it on a phone](cards.md#on-a-phone).
- **Dynamic layouts** — the energy card re‑flows by itself for 2 or 12 devices, on a phone, a wall tablet or a wide desktop dashboard; idle devices can be hidden automatically and the number of displayed devices is capped.
- **Eleven languages** — English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese and Arabic (right-to-left), picked automatically from each user's Home Assistant profile (English for any other language).
- **Your colours** — dark neon by default, or light, or the colours of your Home Assistant, or your own: on one card, or [on all of them at once](#colours).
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
- every card has a **[Colours and style](#colours)** section, at the top;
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

<a id="light-theme"></a>

## Colours

Every SF card has a **Colours and style** section at the top of its visual editor. No code needed.

<table><tr>
<td align="center" valign="top"><img src="../assets/anim/colors-everywhere.gif" alt="Open a card, choose your colours, pick a background and a colour, press twice: the four cards change together" width="300"><br><sub><b>All your cards at once.</b></sub></td>
<td align="center" valign="top"><img src="../assets/anim/colors-undo.gif" alt="Days later, one button in any card brings the original colours back" width="300"><br><sub><b>Changed your mind?</b> One button brings the original colours back.</sub></td>
<td align="center" valign="top"><img src="../assets/anim/colors-ha.gif" alt="SF cards take the colours of the Home Assistant theme and match the standard card next to them" width="300"><br><sub><b>Like the rest of your dashboard.</b></sub></td>
</tr></table>

### Change the colours of one card

1. Press the pencil ✏️ at the top of your dashboard, then **Edit** on the card.
2. Open **Colours and style**.
3. Choose **I choose my colours**, then pick the **card background** and the **colour of titles and buttons**.
4. Press **Save**.

### Change all your SF cards

1. Edit any card and open **Colours and style**. Choose colours, a style (Glass, for example), or both.
2. Press **Use this look for all my SF cards**, then press again to confirm.

It works right away, on **all your dashboards and all your screens**, and it is already saved: closing the window does not cancel it. Cards with their own colours or style keep them.

### Go back

In the **Colours and style** section of any SF card:

- **Back to my previous look**: the colours and style you had for all your cards before the last change, even days later.
- **Back to the original SF look**: the dark blue neon of the start.
- **A card did not change?** It has its own colours or style. Edit it, choose **Same colours as my other SF cards** and **Same style as my other SF cards**, then **Save**.

### The choices

| Choice | What you get |
|---|---|
| **Same colours as my other SF cards** | The colours chosen for all your cards. Without any: dark blue, the original look. |
| **Dark**, **Light** | The two SF looks. |
| **Light or dark, follows Home Assistant** | One of these two, following Home Assistant. |
| **Same colours as Home Assistant** | The background and the main colour of your Home Assistant theme. |
| **I choose my colours** | The background you pick. |

The **colour of titles and buttons** can be changed with any of these choices.

### Choose a style

In the same section, under **Style**:

| Style | What you get |
|---|---|
| **Neon** | The original look: glow, bright corners, fine lines. |
| **Calm** | The same card without the glow. Best for a wall screen at night, or a slow tablet. |
| **Glass** | The background of your dashboard shows through the card. You choose the **transparency**: low, medium or high. |

<p align="center"><img src="../assets/anim/style-glass.gif" alt="In a card, choose the style Glass, then the transparency, then use it for all the cards" width="300"></p>

<a id="glass"></a>

**Glass looks best over a picture.** To add one to your dashboard:

1. Press the pencil ✏️ at the top of your dashboard.
2. Press the pencil next to the name of the view (the tab), then open **Background**.
3. Add a picture. It looks pale? Raise **Background opacity**.
4. Press **Save**.

- Plain text stays readable over any picture, light or dark. Coloured text can be harder to read over a very bright or very busy picture: choose a lower transparency. With high transparency, some colours change a little.
- The **Alert card** is not see-through while it shows an alert.
- The popups follow the style too. The camera picture and the wall panel (`sf-ns-card`) never do.
- If your device asks for less transparency, or its browser is too old, you do not see through the cards.
- **Before you change all your cards**, reload your dashboards on every screen. A screen that still runs the previous version shows the old style, and changing colours from it removes the new style everywhere.
- The blurry effect asks more work from the device. If your tablet gets slow, choose **Calm** on its dashboard.

### Good to know

- **"The colour is not exactly the one I picked."** Some colours are made a little darker or lighter, so the text stays readable. The editor then shows your choice next to the result.
- **Alerts always keep their own colours** (red, orange, green), so a leak or a fault is always easy to recognise.
- **Only an administrator** can change all the cards at once. Anyone who can edit a dashboard can change a card.
- **All the cards at once needs Home Assistant 2025.12 or later.** One card at a time works with every version.
- The **wall tablet screen** (`sf-ns-card`) always stays dark; only its main colour changes.
- The other SF projects (SF Controls, SF Heartbeat, SF Horizon, SF Trace, SF Copilot) follow too, from the version that has **Colours and style** in its visual editor. Older versions stay in their own colours: update them in HACS.
- Colours you chose for a single item inside a card (a `color:` on a button, for example) are used as they are.

<details>
<summary><b>For experts: YAML and Home Assistant theme files</b></summary>

```yaml
type: custom:sf-energy-flow-card   # any SF card
theme: custom                 # dark | light | auto | ha | custom
background: "#1b1030"         # with theme: custom
accent: "#ff8a3d"             # cyan | amber | green | pink | red | #rrggbb
```

- `auto` is light or dark, like Home Assistant. `ha` takes the colours of the Home Assistant theme (`--ha-card-background`, else `--card-background-color`, else `--primary-background-color`; and `--primary-color`). A see-through background, a gradient or a picture is skipped.
- `look: glass` with `glass: frosted | balanced | clear` (low, medium, high); `look: neon` for a card that must not follow the style of all the others.
- `accent: cyan` is the original colour, for a card that must not follow the colour of all the others.
- Order: the card, then the colours chosen for all the cards, then the Home Assistant theme file, then dark blue.
- An `accent` written as `#rrggbb` on a dark or light card is used as is, even if it is hard to read.
- `sf-radiators-card` already had an `accent` option (the colour of the radiators) and keeps it. The colour of its title and buttons is `theme_accent`.
- In a Home Assistant theme file: `sf-theme`, `sf-background`, `sf-accent`, `sf-look`, `sf-glass` ([example below](#look-and-accent)).

</details>

<a id="look-and-accent"></a>

## Style and animations

<p align="center"><img src="../assets/looks.png" alt="The same room card: neon, calm dark, calm light, amber accent, pink accent on light" width="820"></p>

These options work on **every** card, without changing its layout:

```yaml
type: custom:sf-room-card     # any SF card
look: calm                    # neon (default) | calm | glass
accent: amber                 # amber | green | pink | red | any #rrggbb colour
motion: off                   # on (default) | off: no animation at all
```

- **`look: calm`** keeps the layout, fonts and colours but removes the glow, the corner brackets, the scan lines and the blinking dot. It reads better on a wall screen at night and sits well next to standard Home Assistant or Mushroom cards. Combine it with `theme: light` for a plain light card.
- **`accent`** is the colour of titles and buttons: see [Colours](#colours).
- **`motion: off`** stops every animation. Useful on an old wall tablet (animations are most of what the cards cost at rest), or if movement bothers you. The *reduce motion* setting of your device is followed anyway.
- **Set them once for every card**, with your Home Assistant theme. An option set on a card always wins. No theme file yet? Setting the option on each card is easier. If you have one (in `/config/themes/`), add the lines under its name, then run the action **Reload themes** (**Tools → Actions**):

  ```yaml
  My theme:
    sf-theme: light        # dark | light | auto | ha | custom (with sf-background)
    sf-look: calm
    sf-accent: amber
    sf-motion: "off"       # with the quotes
  ```
- They are in the visual editor of every card ("Animations", and "Colours and style").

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
