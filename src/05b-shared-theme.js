// The colours chosen "for all my SF cards": one value kept by Home Assistant itself (2025.12 and later), read by every SF card of every dashboard, written by an administrator.
// One subscription for the whole page, whatever the number of cards; it ends with the last card. The object lives on `window` so that the other SF libraries can share it.
const SF_SHARED_KEY = "sf_theme", SF_MODES = ["dark", "light", "auto", "ha", "custom"];
// What comes from Home Assistant or from the browser is data written by someone else: only known values pass.
function sfSharedClean(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.v !== 1) return null;
  const out = {}, bg = sfHex(raw.background), ac = typeof raw.accent === "string" ? raw.accent.trim().toLowerCase() : "";
  if (SF_MODES.includes(raw.theme) && (raw.theme !== "custom" || bg)) out.theme = raw.theme;
  if (out.theme === "custom") out.background = bg;
  if (SF_ACCENTS.includes(ac) || sfHex(ac)) out.accent = sfHex(ac) || ac;
  if (SF_LOOKS.includes(raw.look)) out.look = raw.look;
  if (out.look === "glass" && SF_GLASS_LEVELS.includes(raw.glass)) out.glass = raw.glass;
  return Object.keys(out).length ? out : null;
}
function sfSharedMake() {
  const cards = new Set(), remember = (v) => { try { if (v) localStorage.setItem(SF_SHARED_KEY, JSON.stringify({ v: 1, ...v })); else localStorage.removeItem(SF_SHARED_KEY); } catch (e) { /* private window: no memory */ } };
  let conn = null, link = null, last = "";
  const S = {
    api: 1, value: null, prev: null, status: "wait",   // wait | ok | old (this Home Assistant does not know the command) | error
    set(raw) {
      S.prev = sfSharedClean(raw && raw.prev);   // the colours before the last change, kept with the others: one can go back to them days later
      S.value = sfSharedClean(raw); const js = JSON.stringify(S.value); if (js === last) return;
      last = js; remember(S.value); S.tell();
    },
    tell() { cards.forEach((c) => { try { c._sfShared(); } catch (e) { /* one card never stops the others */ } }); },
    join(card) { cards.add(card); },
    leave(card) { cards.delete(card); if (!cards.size) S.stop(); },
    stop() { const l = link; link = null; conn = null; if (l) { l.over = true; if (l.un) { try { Promise.resolve(l.un()).catch(() => {}); } catch (e) { /* the connection is gone */ } } } },
    // Called at each update of Home Assistant: does something only when the connection is a new one (after a cut, the connection resubscribes by itself).
    hass(h) {
      const c = h && h.connection; if (!c || typeof c.subscribeMessage !== "function" || !cards.size || c === conn) return;
      S.stop(); conn = c; const me = link = { over: false, un: null, _fcFail: false };
      Promise.resolve().then(() => c.subscribeMessage((ev) => { if (!me.over) { S.status = "ok"; S.set(ev && ev.value); } }, { type: "frontend/subscribe_system_data", key: SF_SHARED_KEY }))
        .then((un) => { if (me.over) { if (typeof un === "function") un(); } else { me.un = un; S.status = "ok"; } })
        .catch((e) => { if (me.over) return; me._fcFail = true; S.status = e && e.code === "unknown_command" ? "old" : "error"; if (S.status === "old") { S.set(null); S.tell(); } });   // told even without a value: an open editor then says that Home Assistant is too old; not asked again on this connection
    },
    // Writes the colours of all the cards (null: none) and gives back the previous ones. Refused by Home Assistant when the user is not an administrator.
    async save(h, v, prev = S.value) {
      const before = S.value, raw = v || prev ? { v: 1, ...v, ...(prev ? { prev: { v: 1, ...prev } } : {}) } : null, msg = { type: "frontend/set_system_data", key: SF_SHARED_KEY, value: raw };
      await (typeof h.callWS === "function" ? h.callWS(msg) : h.connection.sendMessagePromise(msg));
      S.status = "ok"; S.set(raw); return before;
    },
  };
  let kept = null; try { kept = JSON.parse(localStorage.getItem(SF_SHARED_KEY) || "null"); } catch (e) { /* unreadable: ignored */ }
  S.value = sfSharedClean(kept); last = JSON.stringify(S.value);   // the last known colours, so that the page does not open in blue before turning to them
  return S;
}
const sfShared = window.__sfTheme && window.__sfTheme.api === 1 ? window.__sfTheme : (window.__sfTheme = sfSharedMake());

// Sets on an element the colours of a look ({ palette, hex } of SfBase._look) and takes away the ones it had set before: the only place that writes them.
function sfPaint(el, look, had) {
  const want = look.vars ? look.vars : look.palette ? look.palette.vars : look.hex ? { "--sf-cyan": look.hex, "--sf-cyan-rgb": sfRgb(look.hex).join(" ") } : {}, old = had || {};
  if (want === old) return old;
  for (const k of Object.keys(old)) if (!(k in want)) el.style.removeProperty(k);
  for (const k of Object.keys(want)) if (old[k] !== want[k]) el.style.setProperty(k, want[k]);
  return want;
}
// Changes when Home Assistant changes its theme, day or night, the main colour of the user's profile, or the content of the theme files.
const sfObjIds = new WeakMap(); let sfObjN = 0;
function sfThemeKey(h) {
  const th = h && h.themes; if (!th) return "";
  const all = th.themes, sel = h.selectedTheme || {}; let id = 0; if (all && typeof all === "object") { id = sfObjIds.get(all) || (sfObjIds.set(all, ++sfObjN), sfObjN); }
  return [th.theme, th.darkMode, sel.theme, sel.primaryColor, sel.accentColor, id].join("|");
}
// Any CSS colour as "#rrggbb"; "" when it is not a colour, or not an opaque one.
const sfCssSeen = new Map(); let sfCssCtx = null;
function sfCssHex(v) {
  v = String(v || "").trim(); if (!v) return ""; if (sfHex(v)) return sfHex(v); if (sfCssSeen.has(v)) return sfCssSeen.get(v);
  let out = "";
  try {
    if (!/var\(|currentcolor|inherit|initial|unset|revert/i.test(v) && CSS.supports("color", v)) {
      if (!sfCssCtx) { const cv = document.createElement("canvas"); cv.width = cv.height = 1; sfCssCtx = cv.getContext("2d", { willReadFrequently: true }); }
      sfCssCtx.clearRect(0, 0, 1, 1); sfCssCtx.fillStyle = v; sfCssCtx.fillRect(0, 0, 1, 1); const d = sfCssCtx.getImageData(0, 0, 1, 1).data; if (d[3] >= 230) out = sfToHex([d[0], d[1], d[2]]);
    }
  } catch (e) { out = ""; }
  if (sfCssSeen.size > 100) sfCssSeen.clear(); sfCssSeen.set(v, out); return out;
}
