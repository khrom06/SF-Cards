const SF_LIST_KEYS = ["leaks", "doors", "people", "rooms", "cars", "chargers", "devices", "tiles", "rows", "groups", "cameras", "extras", "batteries", "radiators",
  "exclude", "connected_states", "charging_states", "hc_windows", "home_states", "fridge", "shortcuts", "lights_off", "series", "checks", "robots"];
// CSS values coming from the configuration (`color`, `accent`, `span`): only safe forms pass (hex, colour name, rgb()/hsl(), var(--x),
// number of columns); otherwise the key is removed and the card falls back to its default (no style, tag or URL injection).
const SF_COLOR_OK = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgb|hsl)a?\([\d\s.,%\/-]{3,40}\)|var\(--[\w-]{1,40}\))$/i;
// A card written inside a tile, and the data of a service, belong to someone else: `color: light-blue` on a tile of Home Assistant, `span: 6h` of another card are not ours to judge
// (nothing of them is printed by the SF cards; an SF card placed there cleans its own configuration).
const SF_FOREIGN = new Set(["card", "data", "target"]);
function sfPlain(o) {
  if (Array.isArray(o)) return o.map(sfPlain);
  if (!o || typeof o !== "object") return o;
  const r = {}; for (const [k, v] of Object.entries(o)) if (k !== "__proto__") r[k] = sfPlain(v);
  return r;
}
function sfCleanCss(o) {
  if (Array.isArray(o)) return o.map(sfCleanCss);
  if (o && typeof o === "object") {
    const r = Object.create(null);
    for (const [k, v] of Object.entries(o)) {
      if (k === "__proto__") continue;
      if (k === "color" || k === "accent") { if ((typeof v === "string" || typeof v === "number") && SF_COLOR_OK.test(String(v).trim())) r[k] = String(v).trim(); continue; }
      if (k === "span") { const n = Math.floor(Number(v)); if (n >= 1 && n <= 4) r[k] = n; continue; }
      r[k] = SF_FOREIGN.has(k) && v && typeof v === "object" && !Array.isArray(v) ? sfPlain(v) : sfCleanCss(v);
    }
    return r;
  }
  return o;
}
function sfNormConfig(tag, c) {
  c = sfCleanCss(c);
  if ("background" in c) { const h = sfHex(c.background); if (h) c.background = h; else delete c.background; }   // the background of "my colours" (theme: custom)
  if ("theme_accent" in c) { const a = String(c.theme_accent).trim().toLowerCase(); if (sfHex(a) || SF_ACCENTS.includes(a)) c.theme_accent = sfHex(a) || a; else delete c.theme_accent; }
  if ("title" in c && !(typeof c.title === "string" || (typeof c.title === "number" && isFinite(c.title) && c.title !== 0))) delete c.title;   // an object / list as a title would throw when printed: the card falls back to its own title
  if (tag === "sf-climate-card") {   // dial range bounded (otherwise millions of SVG ticks would freeze the tab)
    const lo = Number(c.min), hi = Number(c.max);
    if (!isFinite(lo) || !isFinite(hi) || hi <= lo || hi - lo > 100 || Math.abs(lo) > 1000) { c.min = 15; c.max = 30; }
  }
  const keys = tag === "sf-setpoints-card" ? [...SF_LIST_KEYS, "columns", "times"] : SF_LIST_KEYS;
  for (const k of keys) if (k in c) { const v = c[k]; c[k] = Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined && x !== "") : (v === null || v === undefined || v === "" ? [] : [v]); }
  // The leak sensors of these two cards are entity ids; written `{ entity: … }` as in the wall tablet, they count too (a leak alert must not break on that).
  if (tag === "sf-alert-card" || tag === "sf-bridge-card") {
    c._names = {};   // the name written next to an entity is the one shown; what is neither an id nor `{ entity: … }` is left out of the alert card (it used to blank it); the banner names it in a chip
    for (const k of ["leaks", "doors"]) if (Array.isArray(c[k])) c[k] = c[k].map((x) => { if (!x || typeof x !== "object") return x; if (typeof x.entity !== "string") return tag === "sf-alert-card" ? "" : x; if (typeof x.name === "string" && x.name.trim()) c._names[x.entity] = x.name.trim(); return x.entity; }).filter((x) => tag !== "sf-alert-card" || (typeof x === "string" && x));
  }
  for (const k of ["charger", "flows", "energy"]) if (k in c && (!c[k] || typeof c[k] !== "object" || Array.isArray(c[k]))) c[k] = {};
  for (const k of ["chargers", "cars", "batteries", "radiators", "people", "rooms", "devices", "tiles", "rows", "times", "groups", "cameras", "extras", "hc_windows", "fridge", "shortcuts"]) if (Array.isArray(c[k])) c[k] = c[k].filter((x) => x && typeof x === "object");
  if (tag === "sf-setpoints-card" && Array.isArray(c.rows)) for (const r of c.rows) r.entities = Array.isArray(r.entities) ? r.entities : r.entities ? [r.entities] : [];
  if (c.charger && typeof c.charger === "object") for (const k of ["connected_states", "charging_states"]) if (k in c.charger && !Array.isArray(c.charger[k])) c.charger = { ...c.charger, [k]: c.charger[k] ? [c.charger[k]] : [] };
  return c;
}
// An image URL coming from an entity (hence from a third party) is only used if it is safe: relative, http(s) or data:image — never javascript:.
// Regular expression coming from the configuration: ignored if too long, invalid or with nested quantifiers (e.g. `(a+)+`, `(.*)*`) that
// could freeze the browser (ReDoS). Compiled only once.
// decoded URL #hash ("#%C3%A9nergie" = "énergie"), to compare it with the tiles' `hash`.
// A CSS custom property inside an SVG presentation attribute (stroke="var(--sf-cyan)") is not honoured by every browser engine: the same value is
// copied into the inline style, which always accepts var(). Called after each render of a card.
function sfSvgVars(root) {
  if (!root) return;
  root.querySelectorAll('[stroke*="var("],[fill*="var("],[stop-color*="var("],[flood-color*="var("]').forEach((el) => {
    for (const a of ["stroke", "fill", "stop-color", "flood-color"]) { const v = el.getAttribute(a); if (v && v.includes("var(")) el.style.setProperty(a, v); }
  });
}
function sfHash() { const h = location.hash.slice(1); try { return decodeURIComponent(h); } catch (e) { return h; } }
const _sfRe = Object.create(null);
function sfRegex(src) {
  if (!src) return null;
  src = String(src);
  if (!(src in _sfRe)) {
    let re = null;
    if (src.length <= 100 && (src.match(/\(/g) || []).length <= 8 && (src.replace(/\\./g, "x").replace(/\[(?:[^\]\\]|\\.)*\]/g, "c").match(/[*+]|\{\d+,\}/g) || []).length <= 3 && !/\)(?:[+*]|\{(?:\d{2,}|[3-9])|\{\d+,)/.test(src) && !/\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)(?:[+*]|\{\d)/.test(src) && !/\([^()]*\|[^()]*\)(?:[+*]|\{(?:\d{2,}|[3-9])|\{\d+,)/.test(src)) { try { re = new RegExp(src); } catch (e) { re = null; } }
    if (!re) try { console.warn(`SF Cards: pattern ignored (too long, invalid or risky): ${src.slice(0, 60)}`); } catch (e) {}
    _sfRe[src] = re;
  }
  return _sfRe[src];
}
function sfSafeUrl(u) {
  const x = String(u || "").trim();
  if (/[\\\u0000-\u001f]/.test(x)) return "";   // backslash, TAB, CR, LF: the browser reads "/\host" or "/<TAB>/host" as "//host" (external request)
  return /^(\/(?!\/)|https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(x) ? x : "";
}
