/* =================================================================== ROBOTS */
/*
 * Robot vacuums and lawn mowers in one card: what each one is doing in plain words, its battery, and the buttons it really supports.
 * Not a safety device: the emergency stop is the physical button on the robot.
 *
 * type: custom:sf-robots-card
 * robots:                                   # explicit list (the editor's "Detect my robots" button proposes one)
 *   - { entity: vacuum.living_room, name: Living room vacuum, battery: sensor.living_room_vacuum_battery }
 *   - { entity: lawn_mower.garden, name: Garden mower }
 * rain: weather.home                        # optional: weather.* or binary_sensor.*; while it rains the mower cannot be started
 * returning_alert: 30                       # minutes of "heading back to base" before the status turns amber
 * low_battery: 15                           # % below which a waiting robot reads "Low battery"
 * read_only: true                           # display only: every control is disabled and no service is ever called
 *
 * Each domain has its own table (state -> colour, words, buttons) and its own feature bits: bit 1 is TURN_ON for a vacuum but START_MOWING
 * for a mower, and a mower has no Stop. `lawn_mower.start_mowing` is always behind the two-press confirmation, never a long press.
 */
const SF_RB_DOMAINS = ["vacuum", "lawn_mower"];
const SF_RB_BITS = {
  vacuum: Object.assign(Object.create(null), { turn_on: 1, pause: 4, stop: 8, home: 16, fan: 32, locate: 512, start: 8192 }),
  lawn_mower: Object.assign(Object.create(null), { start: 1, pause: 2, home: 4 }),
};
// state -> c: colour class (work = green, go = cyan, warn = amber, err = red, rest = grey), l: words (i18n id), k: behaviour
const SF_RB_ST = (o) => Object.assign(Object.create(null), o);
const SF_RB_STATES = {
  vacuum: SF_RB_ST({
    cleaning: { c: "work", l: "robots.cleaning", k: "run" }, sweeping: { c: "work", l: "robots.cleaning", k: "run" }, mopping: { c: "work", l: "robots.cleaning", k: "run" },
    returning: { c: "go", l: "robots.returning", k: "back" }, docked: { c: "rest", l: "robots.ready_base", k: "home" }, charging: { c: "rest", l: "robots.charging", k: "home" },
    idle: { c: "rest", l: "robots.ready", k: "idle" }, paused: { c: "warn", l: "robots.paused", k: "hold" }, error: { c: "err", l: "robots.stuck", k: "err" } }),
  lawn_mower: SF_RB_ST({
    mowing: { c: "work", l: "robots.mowing", k: "run" }, returning: { c: "go", l: "robots.m_returning", k: "back" }, docked: { c: "rest", l: "robots.m_ready_base", k: "home" },
    paused: { c: "warn", l: "robots.m_paused", k: "hold" }, error: { c: "err", l: "robots.stuck", k: "err" } }),
};
// Weather conditions that block the mower (exact list, documented in the README). Anything else, including "cloudy" or "windy", does not.
const SF_RB_RAIN = new Set(["rainy", "pouring", "lightning-rainy", "snowy-rainy", "snowy", "lightning", "hail", "exceptional"]);
// read_only fails closed: only an absent option, false, 0, "false", "no", "off" and "0" leave the card active. Everything else, including `read_only:` left empty (null) or "", is read-only.
function sfRbRO(c) {
  const v = c && c.read_only;
  if (v === undefined || v === false || v === 0) return false;
  return !(typeof v === "string" && /^(false|no|off|0)$/i.test(v.trim()));
}
const sfRbNum = (v, d) => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && isFinite(Number(v)) ? Number(v) : d);
const SF_RB_MAPDOM = ["camera", "image"];
// The map picture: only a same-origin path ("/api/camera_proxy/...", "/api/image_proxy/...") or an inline image. An absolute URL is refused here even though
// sfSafeUrl accepts http(s) for other cards: the browser must never contact another host because of a robot's attribute.
// Only strings; a path is capped at 8 KB and an inline image at 300 KB.
function sfRbMapUrl(u) { if (typeof u !== "string") return ""; const x = sfSafeUrl(u); if (/^https?:/i.test(x)) return ""; return x.length > (/^data:/i.test(x) ? 300000 : 8192) ? "" : x; }
// The one rule for a robot's `map` (the card and sfValidate use it): a trimmed string, camera.* or image.*.
function sfRbMapOk(m) { return typeof m === "string" && SF_EID.test(m.trim()) && SF_RB_MAPDOM.includes(m.trim().split(".")[0]); }
// The configured robots: strings or objects, a valid vacuum / lawn_mower entity id each, no duplicate, at most 12.
function sfRbList(c) {
  const raw = c && Array.isArray(c.robots) ? c.robots : c && c.robots ? [c.robots] : [], seen = new Set(), out = [];
  for (const x of raw) {
    const o = typeof x === "string" ? { entity: x } : x && typeof x === "object" && !Array.isArray(x) ? x : null;
    const id = o && typeof o.entity === "string" ? o.entity.trim() : "";
    if (!SF_EID.test(id) || !SF_RB_DOMAINS.includes(id.split(".")[0]) || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, dom: id.split(".")[0], name: typeof o.name === "string" ? o.name.slice(0, 60) : "", battery: typeof o.battery === "string" && SF_EID.test(o.battery) ? o.battery : "",
      icon: typeof o.icon === "string" && /^[a-z0-9_-]+:[a-z0-9_-]+$/i.test(o.icon) ? o.icon : "",
      map: sfRbMapOk(o.map) ? o.map.trim() : "", mapBad: o.map !== undefined && o.map !== null && o.map !== "" && !sfRbMapOk(o.map) });
    if (out.length >= 12) break;
  }
  return out;
}
// The editor's "Detect my robots": the vacuums and lawn mowers of Home Assistant that are not in the list yet (entity + the name Home Assistant gives them).
function sfRbDetect(hass, arr) {
  const have = new Set(arr.map((x) => (typeof x === "string" ? x : x && typeof x.entity === "string" ? x.entity : "")));
  const st = (hass && hass.states && typeof hass.states === "object") ? hass.states : {};
  return Object.keys(st).filter((id) => SF_EID.test(id) && SF_RB_DOMAINS.includes(id.split(".")[0]) && !have.has(id)).sort().slice(0, 40).map((entity) => {
    const f = sfEntityName(hass, entity, "");
    // a map is pre-filled only when exactly one camera / image entity belongs to the same device (hass.entities registry); otherwise none, never a guess
    const dev = hass && hass.entities && hass.entities[entity] && typeof hass.entities[entity].device_id === "string" ? hass.entities[entity].device_id : "";
    const maps = dev ? Object.keys(st).filter((k) => SF_EID.test(k) && SF_RB_MAPDOM.includes(k.split(".")[0]) && hass.entities[k] && hass.entities[k].device_id === dev) : [];
    return { entity, label: f ? f.slice(0, 60) : sfRbHuman(entity), map: maps.length === 1 ? maps[0] : "" };
  });
}
// The name Home Assistant gives a robot, for the editor's rows (the entity id when it has none).
function sfRbHuman(id) {   // vacuum.living_room_vacuum -> "Living room vacuum"
  const t = String(id).split(".").slice(1).join(" ").replace(/_+/g, " ").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : String(id);
}
function sfRbFriendly(hass, id) {
  const f = sfEntityName(hass, id, "");
  return f ? f.slice(0, 60) : sfRbHuman(id);
}
class SfRobotsCard extends SfBase {
  defaults() { return { returning_alert: 30, low_battery: 15 }; }
  static getStubConfig() { return { robots: [] }; }
  layoutKey(w) { return sfRbList(this._config).length < 5 || w < 320 ? "list" : "chips"; }
  set hass(h) { this._rbWatch(h); super.hass = h; }
  disconnectedCallback() {
    super.disconnectedCallback();
    for (const t of (this._sentT || new Map()).values()) clearTimeout(t);
    this._sentT = new Map(); this._sent = new Map();
    clearTimeout(this._wkT); this._wkT = null; clearTimeout(this._cdT); this._cdT = null;
  }
  // "Done": a robot seen heading back to its base and then docked reads "Done" for an hour (only what this page saw, never guessed).
  _rbWatch(h) {
    if (!this._config || !h || !h.states) return;
    const prev = this._prev || (this._prev = new Map()), done = this._done || (this._done = new Map());
    for (const r of sfRbList(this._config)) {
      const s = Object.prototype.hasOwnProperty.call(h.states, r.id) ? h.states[r.id] : null, now = s ? String(s.state) : "", was = prev.get(r.id);
      if (now === "docked" && was === "returning") done.set(r.id, Date.now());
      else if (now !== "docked") done.delete(r.id);
      prev.set(r.id, now);
    }
  }
  // "none": no rain entity; "bad": one is configured but it is not a weather / binary_sensor entity (shown as a warning, never ignored silently);
  // "na": missing or unavailable; "rain" / "dry".
  _rain() {
    const id = this._config.rain;
    if (id === undefined || id === null || id === "") return "none";
    const ok = typeof id === "string" && SF_EID.test(id), d = ok ? id.split(".")[0] : "";
    if (!ok || (d !== "weather" && d !== "binary_sensor")) return "bad";
    const s = this.st(id);
    if (!s || s.state === "unavailable" || s.state === "unknown") return "na";
    return (d === "weather" ? SF_RB_RAIN.has(s.state) : s.state === "on") ? "rain" : "dry";
  }
  _wake(ms) { if (ms > 0 && ms < this._wk) this._wk = ms; }
  // Everything the card knows about one robot (state, words, colour, battery, pending command).
  _info(r) {
    const s = this.st(r.id), a = (s && s.attributes && typeof s.attributes === "object") ? s.attributes : {}, c = this._config;
    const st = s ? String(s.state) : "unavailable", off = !s || st === "unavailable" || st === "unknown";
    const tbl = SF_RB_STATES[r.dom], row = !off && Object.prototype.hasOwnProperty.call(tbl, st) ? tbl[st] : null;
    const name = r.name || sfRbFriendly(this._hass, r.id);
    let bat = null;
    if (r.battery) bat = this.num(r.battery); else { bat = this.numAttr(a.battery_level); }
    if (bat !== null) bat = Math.max(0, Math.min(100, bat));
    const low = sfRbNum(c.low_battery, 15), thr = sfRbNum(c.returning_alert, 30);
    const i = { id: r.id, dom: r.dom, mapId: r.map, mapBad: r.mapBad, a, st, name, bat, low: bat !== null && bat < low, kind: off ? "off" : row ? row.k : "unk", cls: off ? "off" : row ? row.c : "unk", icon: r.icon || (r.dom === "lawn_mower" ? "mdi:robot-mower" : "mdi:robot-vacuum") };
    // a vendor state is shown as readable text (underscores removed, first letter up); an empty one reads like "not responding", never blank
    let raw = ""; if (!off && !row) { raw = String(this.stateText(r.id) || "").replace(/_/g, " ").trim(); raw = raw.charAt(0).toUpperCase() + raw.slice(1); }
    i.label = off ? this.t("robots.offline") : row ? this.t(row.l) : raw || this.t("robots.offline");
    if (i.kind === "err") { const m = typeof a.error === "string" ? a.error.trim().slice(0, 80) : ""; if (m) i.label = this.t("robots.problem", { msg: m }); else i.hint = this.t("robots.err_hint"); }
    if (i.low && i.kind === "idle") { i.label = this.t("robots.low_battery"); i.cls = "warn"; }
    const done = this._done && this._done.get(r.id);
    if (i.kind === "home" && done && Date.now() - done < 3600000) { i.label = this.t(i.dom === "lawn_mower" ? "robots.m_done" : "robots.done"); this._wake(3600000 - (Date.now() - done)); }
    if (i.kind === "back") {
      const t0 = Date.parse(s.last_changed), min = Number.isFinite(t0) ? (Date.now() - t0) / 60000 : 0;
      if (thr > 0 && min >= thr) { i.cls = "warn"; i.label = `${i.label} · ${this.t("robots.n_min", { n: Math.round(min) })}`; } else if (thr > 0) this._wake((thr - min) * 60000);
    }
    const rec = this._sent && this._sent.get(r.id);
    if (rec) { if (rec.st !== st) { clearTimeout(this._sentT.get(r.id)); this._sent.delete(r.id); this._sentT.delete(r.id); } else { i.wait = true; i.waitSvc = rec.svc; } }
    return i;
  }
  // The buttons a robot offers right now: a primary one and the others. A button that cannot be used is `off`: drawn disabled, with no service at all.
  _acts(i, rain) {
    const D = i.dom, B = SF_RB_BITS[D], f = Number(i.a.supported_features) || 0, has = (k) => B[k] !== undefined && (f & B[k]) !== 0;
    const mower = D === "lawn_mower", k = i.kind, ro = sfRbRO(this._config), hold = !!i.wait, A = {};
    const mk = (key, lbl, icon, svc, extra) => ({ key, label: this.t(lbl), icon, svc: `${D}.${svc}`, data: { entity_id: i.id }, off: ro || i.waitSvc === `${D}.${svc}`, ...extra });
    const startSvc = mower ? (has("start") ? "start_mowing" : "") : has("start") ? "start" : has("turn_on") ? "turn_on" : "";
    if (["idle", "home", "hold", "off", "unk"].includes(k) && (startSvc || k === "off")) {   // no Start at all in error: the robot needs a look first
      const blocked = k === "err" || k === "off" || k === "unk", rainOff = mower && rain === "rain" && !blocked;
      A.start = mk("start", k === "hold" ? "robots.resume" : "robots.start", "mdi:play", startSvc || (mower ? "start_mowing" : "start"), { off: ro || hold || blocked || rainOff,
        ...(mower ? { confirm: this.t("robots.confirm_start", { name: i.name }) } : {}), ...(rainOff ? { label: this.t("robots.rain_blocked"), icon: "mdi:weather-pouring" } : {}) });
    }
    if (has("pause") && (k === "run" || k === "back")) A.pause = mk("pause", "robots.pause", "mdi:pause", "pause");
    if (has("home") && ["run", "hold", "idle", "err"].includes(k)) A.home = mk("home", "robots.return", "mdi:home-import-outline", mower ? "dock" : "return_to_base");
    if (!mower && has("stop") && ["run", "hold", "back"].includes(k)) A.stop = mk("stop", "robots.stop", "mdi:stop", "stop");
    if (!mower && has("locate") && k !== "off") A.locate = mk("locate", "robots.locate", "mdi:map-marker-radius", "locate");
    const order = { run: rain === "rain" && mower ? ["home", "pause"] : ["pause", "home"], back: ["pause", "stop"], hold: ["start", "home"] }[k] || ["start"];
    const primary = order.find((x) => A[x]) || "";
    // a short sentence says why a button is greyed (read-only, rain, error, offline)
    const why = ro ? "" : A.start && A.start.off && !hold ? (k === "off" ? "robots.why_off" : k === "err" ? "robots.why_err" : k === "unk" ? "robots.why_state" : "robots.why_rain") : "";
    // in error the main button is a visible "Details" (opens the robot's page); Start stays greyed among the others
    const more = k === "err" ? { key: "details", label: this.t("robots.details"), icon: "mdi:information-outline", more: true, data: { entity_id: i.id } } : null;
    return { why, primary: more || (primary ? A[primary] : null), others: more ? [] : ["start", "pause", "home", "stop", "locate"].filter((x) => A[x] && x !== primary).map((x) => A[x]), direct: !more && primary !== "home" && (k === "run" || k === "back") ? A.home || null : null, has };
  }
  // The robot's map (display only): the picture of its camera / image entity, if it has one right now. Nothing at all otherwise (no error, no empty frame).
  _map(i) {
    if (!i.mapId) return "";
    const s = this.st(i.mapId); if (!s || s.state === "unavailable" || s.state === "unknown") return "";
    const url = sfRbMapUrl(s.attributes && s.attributes.entity_picture); if (!url) return "";
    const ago = this.ago(i.mapId);
    return `<div class="mp"><div class="mt">${this.esc(this.t("robots.map_title"))}</div><img src="${this.esc(url)}" alt="${this.esc(this.t("robots.map_alt", { name: i.name }))}" loading="lazy" decoding="async" referrerpolicy="no-referrer">${ago ? `<div class="mu">${this.esc(this.t("robots.updated", { t: ago }))}</div>` : ""}</div>`;
  }
  _btn(b, cls) {
    const body = `${this.icon(b.icon, 18)}<span>${this.esc(b.label)}</span>`;
    if (b.more) return `<button type="button" class="btn rb ${this.esc(cls)}" data-e="${this.esc(b.data.entity_id)}">${body}</button>`;
    if (b.off) return `<button type="button" class="btn rb ${this.esc(cls)}" disabled aria-disabled="true">${body}</button>`;
    return `<button type="button" class="btn rb ${this.esc(cls)}" data-rb="${this.esc(b.data.entity_id)}" ${this.call(b.svc, b.data, b.confirm)}>${body}</button>`;
  }
  _bat(i) { return i.bat === null ? "—" : `${this.nf(i.bat, 0)} %`; }
  // the battery text stays left-to-right inside a right-to-left page ("100 %", not "% 100")
  _batH(i) { return `<bdi dir="ltr">${this.esc(this._bat(i))}</bdi>`; }
  _fan(i, acts) {
    const list = this.arr(i.a.fan_speed_list).filter((x) => typeof x === "string" && x && x.length <= 40).slice(0, 12);
    if (i.dom !== "vacuum" || !acts.has("fan") || !list.length) return "";
    const off = sfRbRO(this._config) || i.kind === "off";
    return `<div class="fan"><div class="lbl">${this.esc(this.t("robots.fan"))}</div><div class="seg">${list.map((o) => off
      ? `<button type="button" class="btn ${this.esc(i.a.fan_speed === o ? "on" : "")}" disabled aria-disabled="true" aria-pressed="${i.a.fan_speed === o ? "true" : "false"}">${this.esc(o)}</button>`
      : `<button type="button" class="btn ${this.esc(i.a.fan_speed === o ? "on" : "")}" aria-pressed="${i.a.fan_speed === o ? "true" : "false"}" ${this.call("vacuum.set_fan_speed", { entity_id: i.id, fan_speed: o })}>${this.esc(o)}</button>`).join("")}</div></div>`;
  }
  // One robot as a row. `big`: the selected robot's panel (state in large letters, battery ring, every action). Otherwise a compact line
  // whose arrow shows the other actions and the details.
  _row(i, rain, big, open) {
    const acts = this._acts(i, rain);
    // the real state stays visible; "Sending…" is a small suffix
    const snd = i.wait ? `<span class="snd"> · ${this.esc(this.t("robots.sending"))}</span>` : "";
    const status = `<span class="stt">${this.esc(i.label)}</span><span class="bt${i.low ? " lowb" : ""}"> · ${this._batH(i)}</span>${snd}`;
    const ic = `<button type="button" class="ic" data-e="${this.esc(i.id)}" aria-label="${this.esc(`${i.name}: ${this.t("robots.open_ha")}`)}">${this.icon(i.kind === "err" ? "mdi:alert-circle" : i.icon, big ? 28 : 24)}</button>`;
    const banner = i.dom === "lawn_mower" && rain === "rain" && i.kind === "run" ? `<div class="bn warn" role="status">${this.icon("mdi:weather-pouring", 18)}<span>${this.esc(this.t("robots.raining"))}</span></div>`
      : i.dom === "lawn_mower" && rain === "na" ? `<div class="bn" role="status">${this.icon("mdi:weather-cloudy-alert", 18)}<span>${this.esc(this.t("robots.weather_na"))}</span></div>` : "";
    const shown = acts.direct, rest = acts.others.filter((b) => b !== shown);
    const sec = rest.map((b) => this._btn(b, "")).join("");
    const note = (i.hint ? `<div class="why">${this.esc(i.hint)}</div>` : "") + (acts.why ? `<div class="why">${this.esc(this.t(acts.why))}</div>` : "");
    const dr = `<details class="dr" data-dr="${this.esc(i.id)}"${(i.mapId && this._map(i) ? !(this._drc && this._drc.has(i.id)) : this._dro && this._dro.has(i.id)) ? " open" : ""}><summary>${this.esc(this.t("robots.details"))}</summary>${this._fan(i, acts)}${this._map(i)}
      ${this.ago(i.id) ? `<div class="dl"><span>${this.esc(this.ago(i.id))}</span></div>` : ""}<button type="button" class="btn rb" data-e="${this.esc(i.id)}">${this.icon("mdi:open-in-new", 16)}<span>${this.esc(this.t("robots.open_ha"))}</span></button></details>`;
    const cls = `rb-row s-${i.cls}${i.wait ? " wait" : ""}`;
    if (big) {
      const R = 26, C = 2 * Math.PI * R, dash = i.bat === null ? 0 : (C * i.bat) / 100;
      const ring = `<svg class="ring" viewBox="0 0 64 64" width="72" height="72" role="img" aria-label="${this.esc(i.bat === null ? this.t("robots.battery_na") : this.t("robots.battery_n", { n: this.nf(i.bat, 0) }))}">
        <circle cx="32" cy="32" r="${R}" fill="none" stroke="rgb(var(--sf-fg-rgb) / .14)" stroke-width="6"></circle>
        <circle cx="32" cy="32" r="${R}" fill="none" stroke="${this.esc(i.low ? SF_C.amber : SF_C.cyan)}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${this.esc(dash.toFixed(1))} ${this.esc(C.toFixed(1))}" transform="rotate(-90 32 32)"></circle>
        <text x="32" y="37" text-anchor="middle" font-size="14" fill="${this.esc(SF_C.text)}" font-family="Orbitron,sans-serif">${this.esc(i.bat === null ? "—" : this.nf(i.bat, 0))}</text></svg>`;
      return `<div class="${this.esc(cls)} big" data-nm="${this.esc(i.name)}" data-row="${this.esc(i.id)}"><div class="top">${ic}<div class="mid"><div class="nm">${this.esc(i.name)}</div></div></div>
        <div class="hero">${ring}<div class="hv"><div class="stbig"><span class="stt">${this.esc(i.label)}</span></div><div class="sv"><span class="bt${i.low ? " lowb" : ""}">${this._batH(i)}</span>${snd}</div></div></div>
        ${banner}<div class="acts">${acts.primary ? this._btn(acts.primary, "pri") : ""}${sec}</div>${note}${dr}</div>`;
    }
    // the main button, the direct "Return to base" of a working robot and the "More" button share one line (they never wrap apart)
    return `<div class="${this.esc(cls)}" data-nm="${this.esc(i.name)}" data-row="${this.esc(i.id)}"><div class="top">${ic}<div class="mid"><div class="nm">${this.esc(i.name)}</div><div class="sv">${status}</div></div></div>
      <div class="line2">${acts.primary ? this._btn(acts.primary, "pri") : ""}${shown ? this._btn(shown, "") : ""}<button type="button" class="btn tg" data-tg="${this.esc(i.id)}" aria-expanded="${open ? "true" : "false"}" aria-label="${this.esc(`${i.name}: ${this.t("robots.more")}`)}">${this.icon(open ? "mdi:chevron-up" : "mdi:chevron-down", 18)}<span>${this.esc(this.t("robots.more_short"))}</span></button></div>
      ${banner}${note}${open ? `<div class="acts">${sec}</div>${dr}` : ""}</div>`;
  }
  _chip(i, sel) {
    const state = i.label, bat = i.bat === null ? this.t("robots.battery_na") : this.t("robots.battery_n", { n: this.nf(i.bat, 0) });
    return `<button type="button" class="chip s-${this.esc(i.cls)}${sel ? " sel" : ""}" data-r="${this.esc(i.id)}" aria-pressed="${sel ? "true" : "false"}" title="${this.esc(`${i.name}: ${state}`)}" aria-label="${this.esc(`${i.name}, ${state}, ${bat}`)}">
      ${i.kind === "err" ? this.icon("mdi:alert-circle", 16) : `<i class="pt"></i>`}${this.icon(i.icon, 18)}<span class="cm"><span class="cn">${this.esc(i.name)}</span><span class="cs">${this.esc(state)}</span></span><span class="cb${i.low ? " lowb" : ""}">${this._batH(i)}</span></button>`;
  }
  css() {
    return `
      .rb-card { display:flex; flex-direction:column; gap:10px; min-width:0; }
      .ro { font-size:12px; letter-spacing:.06em; padding:2px 8px; border-radius:10px; border:1px solid ${SF_C.amber}; color:${SF_C.amber}; text-transform:uppercase; }
      .band { display:flex; align-items:center; gap:8px; overflow-x:auto; scroll-snap-type:x proximity; padding-bottom:4px; scrollbar-width:thin; }
      .glab { flex:none; font-size:12px; letter-spacing:.084em; text-transform:uppercase; color:${SF_C.text}; }
      .gsep { flex:none; color:${SF_C.dim}; }
      .chip { flex:none; display:inline-flex; align-items:center; gap:6px; min-height:44px; max-width:240px; padding:4px 10px; text-align:start; border-radius:20px; scroll-snap-align:start; cursor:pointer;
        font-family:'B612 Mono',monospace; font-size:12px; color:${SF_C.text}; background:rgb(var(--sf-cyan-rgb) / .05); border:1px solid var(--ac, rgb(var(--sf-cyan-rgb) / .3)); }
      .chip.sel { background:rgb(var(--sf-cyan-rgb) / .18); color:var(--sf-strong); box-shadow:inset 0 0 0 1px var(--ac, ${SF_C.cyan}); }
      .chip .cb { white-space:nowrap; }
      .chip .cm { display:flex; flex-direction:column; min-width:0; }
      .chip .cn { font-size:14px; overflow-wrap:anywhere; }
      .chip .cs { font-size:13px; color:var(--ac, ${SF_C.dim}); }
      .s-rest.chip .cs, .s-off.chip .cs, .s-unk.chip .cs { color:${SF_C.text}; }
      .chip .pt, .lbl .pt { width:8px; height:8px; border-radius:50%; background:var(--ac, ${SF_C.grey}); flex:none; }
      .chip ha-icon { color:var(--ac, ${SF_C.dim}); }
      .rb-row { --ac:${SF_C.grey}; display:flex; flex-direction:column; gap:8px; padding:10px; border-radius:10px; border:1px solid rgb(var(--sf-cyan-rgb) / .16); background:rgb(var(--sf-cyan-rgb) / .035); min-width:0; }
      .s-work { --ac:${SF_C.green}; } .s-go { --ac:${SF_C.cyan}; } .s-warn { --ac:${SF_C.amber}; } .s-err { --ac:${SF_C.red}; } .s-rest { --ac:${SF_C.grey}; } .s-off { --ac:${SF_C.grey}; } .s-unk { --ac:${SF_C.cyan}; }
      .rb-row.s-work, .rb-row.s-warn, .rb-row.s-err { border-color:var(--ac); }
      .rb-row.s-off .top > .ic, .rb-row.s-off .mid { opacity:.6; }
      .top { display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; }
      .top .mid { flex:1 1 120px; min-width:0; }
      .line2 { display:flex; flex-wrap:nowrap; gap:8px; align-items:stretch; }
      .line2 .pri { flex:1 1 auto; min-width:0; }
      .line2 .btn { min-width:0; }
      .mp { margin:8px 0; border-radius:10px; overflow:hidden; border:1px solid rgb(var(--sf-cyan-rgb) / .25); background:rgb(var(--sf-fg-rgb) / .05); }
      .mp .mt { padding:6px 10px 0; font-size:13px; color:${SF_C.text}; font-weight:700; }
      .mp .mu { padding:0 10px 6px; font-size:12px; color:${SF_C.dim}; }
      .mp img { display:block; width:100%; max-height:260px; object-fit:contain; }
      .snd { color:${SF_C.dim}; font-size:12px; }
      .ic { display:inline-flex; align-items:center; justify-content:center; width:44px; height:44px; flex:none; border:0; border-radius:10px; background:transparent; color:var(--ac); cursor:pointer; padding:0; }
      .nm { font-size:14px; color:${SF_C.text}; overflow-wrap:anywhere; }
      .sv { font-size:14px; color:${SF_C.text}; overflow-wrap:anywhere; }
      .stt { color:var(--ac); font-weight:600; }
      .s-rest .stt, .s-off .stt, .s-unk .stt { color:${SF_C.text}; }
      .lowb { color:${SF_C.amber}; }
      .rb { gap:6px; min-height:44px; font-size:14px; font-family:'B612 Mono',monospace; cursor:pointer; text-align:center; }
      .rb.pri { background:rgb(var(--sf-cyan-rgb) / .16); border-color:${SF_C.cyan}; color:var(--sf-strong); font-size:12px; }
      .rb:disabled, .tg:disabled { cursor:not-allowed; background:transparent; border-style:dashed; color:${SF_C.text}; }
      .rb:disabled span { opacity:.8; }
      .why { font-size:13px; color:${SF_C.text}; }
      .arm { flex:1 1 100%; display:flex; flex-wrap:wrap; align-items:center; gap:8px; font-size:14px; color:${SF_C.amber}; }
      [data-call].armed { animation:none; color:var(--sf-strong) !important; background:rgb(var(--sf-amber-rgb) / .2) !important; border-width:2px; font-weight:700; }   /* steady (no pulsing): readable at every moment and for reduced motion */
      .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
      .ronote { font-size:13px; color:${SF_C.text}; }
      .tg { min-height:44px; padding:0 10px; gap:4px; flex:none; }
      .acts { display:flex; flex-wrap:wrap; gap:8px; }
      .big .acts .pri { flex:1 1 160px; min-height:48px; font-size:13px; }
      .hero { display:flex; align-items:center; gap:14px; }
      .stbig { font-family:Orbitron,sans-serif; font-size:20px; line-height:1.2; overflow-wrap:anywhere; }
      .bn { display:flex; align-items:center; gap:8px; padding:6px 10px; border-radius:8px; font-size:12px; border:1px solid rgb(var(--sf-fg-rgb) / .2); color:${SF_C.dim}; }
      .bn.warn { border-color:${SF_C.amber}; background:rgb(var(--sf-amber-rgb) / .12); color:${SF_C.amber}; }
      .dr { font-size:12px; color:${SF_C.text}; }
      .dr summary { cursor:pointer; min-height:32px; display:flex; align-items:center; }
      .dl { display:flex; justify-content:space-between; gap:8px; padding:4px 0 8px; }
      .fan { margin-bottom:8px; }
      @media (pointer: coarse) { .nm, .chip .cn { font-size:15px; } .sv, .chip .cs, .why, .arm, .dr { font-size:14px; } .rb, .chip { font-size:14px; } .rb.pri { font-size:15px; } .glab { font-size:13px; } .rb, .chip, .tg, .ic { min-height:44px; } .tg, .ic { min-width:44px; } .dr summary { min-height:44px; } }`;
  }
  render() {
    const c = this._config, list = sfRbList(c), ro = sfRbRO(c);
    const title = this.esc((typeof c.title === "string" || typeof c.title === "number") && c.title !== "" ? c.title : this.t("robots.title")), sub = ro ? `<span class="ro" title="${this.esc(this.t("robots.readonly"))}">${this.esc(this.t("robots.readonly"))}</span>` : "";
    if (!list.length) return this.frame(title, sub, "");   // never reached through the card (SF_REQ shows "card to complete" first)
    this._wk = Infinity;
    const rain = this._rain(), infos = list.map((r, idx) => ({ ...this._info(r), idx }));
    // a pending confirmation is void as soon as the robot's state or the rain state changes (it was given for a situation that no longer exists)
    const sig = rain + "|" + infos.map((i) => i.id + "=" + i.st).join("|");
    if (this._sig !== undefined && sig !== this._sig) this._rbDisarm();
    this._sig = sig;
    const pr = (i) => (i.kind === "err" ? 0 : i.kind === "run" ? 1 : i.kind === "back" || i.kind === "hold" || i.cls === "warn" ? 2 : i.kind === "off" ? 4 : 3);
    const sorted = (x) => x.slice().sort((p, q) => pr(p) - pr(q) || p.idx - q.idx);
    const gs = [["indoor", sorted(infos.filter((i) => i.dom === "vacuum"))], ["garden", sorted(infos.filter((i) => i.dom === "lawn_mower"))]].filter((g) => g[1].length);
    if (gs.length === 2 && Math.min(...gs[1][1].map(pr)) < Math.min(...gs[0][1].map(pr))) gs.reverse();
    const flat = gs.flatMap((g) => g[1]), both = gs.length === 2, lab = (k) => this.esc(this.t(k === "indoor" ? "robots.indoor" : "robots.garden"));
    const mode = this.layoutKey(this.width || 400);
    let body;
    if (mode === "list") {
      const one = flat.length === 1, tog = this._tog || (this._tog = new Set());
      body = gs.map(([k, items]) => `${both ? `<div class="glab" role="separator">${lab(k)}</div>` : ""}${items.map((i) => this._row(i, rain, false, one !== tog.has(i.id))).join("")}`).join("");
    } else {
      if (!flat.some((i) => i.id === this._sel)) { this._sel = ""; this._selUser = false; }
      const sel = (this._selUser && this._sel ? flat.find((i) => i.id === this._sel) : null) || flat.find((i) => i.kind === "err") || flat.find((i) => i.kind === "run") || flat[0];
      this._sel = sel.id;
      body = `<div class="band" role="group" aria-label="${this.esc(this.t("robots.title"))}">${gs.map(([k, items], n) => `${both ? `${n ? `<span class="gsep" aria-hidden="true">|</span>` : ""}<span class="glab">${lab(k)}</span>` : ""}${items.map((i) => this._chip(i, i.id === sel.id)).join("")}`).join("")}</div>${this._row(sel, rain, true, true)}`;
    }
    if (this.isConnected) { clearTimeout(this._wkT); this._wkT = isFinite(this._wk) ? setTimeout(() => { this._lastHtml = null; this._schedule(); }, Math.min(this._wk, 2147000000) + 250) : null; }
    return this.frame(title, sub, `<div class="rb-card ${this.esc(mode)}">${ro ? `<div class="ronote">${this.esc(this.t("robots.why_ro"))}</div>` : ""}${infos.filter((i) => i.mapBad).map((i) => `<div class="bn warn">${this.icon("mdi:map-marker-alert", 18)}<span>${this.esc(this.t("robots.map_bad", { name: i.name }))}</span></div>`).join("")}${rain === "bad" ? `<div class="bn warn">${this.icon("mdi:weather-cloudy-alert", 18)}<span>${this.esc(this.t("robots.rain_bad"))}</span></div>` : ""}${body}</div>`);
  }
  // A read-only card never calls a service, whatever the path (tap, keyboard, confirmation).
  _onCall(el) {
    if (sfRbRO(this._config)) return;
    const armed = !!el.dataset.confirm && el.classList.contains("armed");
    if (armed && Date.now() - (this._armedAt || 0) < 600) return;   // a reflex or a key repeat is not a confirmation: it needs a deliberate second tap
    const arming = !!el.dataset.confirm && !armed;
    super._onCall(el);
    if (arming) this._armedAt = Date.now(); else this._sentMark(el);
    this._rbArmUI();
  }
  // While a mower start is armed: a countdown and a Cancel button next to it (DOM only; built once, only the number changes, so a click or the
  // keyboard focus on Cancel is never lost; rebuilt only after a re-render of the card). A polite live region announces the sentence once.
  _rbArmUI() {
    const r = this.shadowRoot; if (!r) return;
    clearTimeout(this._cdT); this._cdT = null;
    const a = this._armed, el = a && Date.now() < a.until ? r.querySelector("[data-confirm].armed") : null;
    let box = r.querySelector(".arm");
    if (!el) { if (box) box.remove(); return; }
    const n = Math.max(1, Math.ceil((a.until - Date.now()) / 1000));
    if (!box || box.previousElementSibling !== el) {
      if (box) box.remove();
      box = document.createElement("div"); box.className = "arm";
      const live = document.createElement("span"); live.className = "sr"; live.setAttribute("aria-live", "polite"); live.textContent = this.t("robots.confirm_live");
      const cd = document.createElement("span"); cd.className = "cd"; cd.setAttribute("aria-hidden", "true");
      const cn = document.createElement("button"); cn.type = "button"; cn.className = "btn rb"; cn.textContent = this.t("robots.cancel");
      cn.addEventListener("click", () => this._rbDisarm());
      box.append(live, cd, cn); el.after(box);
    }
    const cd = box.querySelector(".cd"), txt = this.t("robots.confirm_in", { n });
    if (cd.textContent !== txt) cd.textContent = txt;
    if (this.isConnected) this._cdT = setTimeout(() => this._rbArmUI(), 500);
  }
  _rbDisarm() {
    this._armed = null;
    const r = this.shadowRoot; if (!r) return;
    r.querySelectorAll("[data-confirm].armed").forEach((o) => { clearTimeout(o._armT); o.classList.remove("armed"); o.innerHTML = o.dataset.label; o.setAttribute("aria-label", o.dataset.aria || ""); });
    this._rbArmUI();
  }
  // Immediate feedback: the row says "Sending…" at once; if the state has not changed after a few seconds, a message says so (never a false success).
  _sentMark(el) {
    const id = el.dataset.rb, r = sfRbList(this._config).find((x) => x.id === id), s = id && this.st(id);
    if (!r || !s) return;
    const sent = this._sent || (this._sent = new Map()), tm = this._sentT || (this._sentT = new Map());
    clearTimeout(tm.get(id)); sent.set(id, { st: String(s.state), el, svc: el.dataset.call });
    const row = el.closest(".rb-row");
    if (this.shadowRoot.activeElement === el) this._refocus = id;   // a disabled button loses the keyboard focus: given back when the robot has answered
    el.disabled = true;   // the pressed button is greyed at once; the state text stays, "Sending…" is a small suffix
    if (row) { row.classList.add("wait"); const sv = row.querySelector(".sv"); if (sv && !sv.querySelector(".snd")) { const x = document.createElement("span"); x.className = "snd"; x.textContent = " · " + this.t("robots.sending"); sv.appendChild(x); } }
    tm.set(id, setTimeout(() => {
      tm.delete(id); const rec = sent.get(id); sent.delete(id);
      if (!rec || !this.isConnected) return;
      const now = this.st(id);
      if (now && String(now.state) === rec.st && !(rec.el && rec.el.title)) sfToast(this, this.t("robots.no_response", { name: this._info(r).name }), this.t("robots.no_response_hint"), "warn");
      this._lastHtml = null; this._schedule();
    }, 8000));
  }
  afterRender() {
    const root = this.shadowRoot;
    // a held key must never confirm a start: the repeat of Enter on a button would click it again and again
    root.querySelectorAll("[data-confirm]").forEach((el) => el.addEventListener("keydown", (ev) => { if (ev.repeat) ev.preventDefault(); }));
    if (!this._escOn) root.addEventListener("focusin", (ev) => { if (this._refocus && ev.target.dataset.rb !== this._refocus) this._refocus = null; });   // the user went to another button: the focus is theirs
    if (!this._escOn) { this._escOn = true; root.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && this._armed) this._rbDisarm(); }); }   // Escape cancels a pending confirmation
    if (this._refocus && !(this._sent && this._sent.has(this._refocus))) {
      const b = root.querySelector(`[data-rb="${CSS.escape(this._refocus)}"]`), free = !document.activeElement || document.activeElement === document.body || document.activeElement === this;
      const id = this._refocus; queueMicrotask(() => { if (this._refocus !== id) return; this._refocus = null; if (b && free && !root.activeElement) b.focus({ preventScroll: true }); });   // after the base class gave the focus back to the button the user moved to
    }
    queueMicrotask(() => this._rbArmUI());   // after the base class re-armed the button
    root.querySelectorAll("[data-r]").forEach((el) => el.addEventListener("click", () => { this._sel = el.dataset.r; this._selUser = true; this._lastHtml = null; this._schedule(); }));
    root.querySelectorAll("[data-tg]").forEach((el) => el.addEventListener("click", () => {
      const t = this._tog || (this._tog = new Set()), id = el.dataset.tg; if (t.has(id)) t.delete(id); else t.add(id);
      this._lastHtml = null; this._schedule(); }));
    root.querySelectorAll("details[data-dr]").forEach((el) => el.addEventListener("toggle", () => {
      const s = this._dro || (this._dro = new Set()), c = this._drc || (this._drc = new Set()); if (el.open) { s.add(el.dataset.dr); c.delete(el.dataset.dr); } else { s.delete(el.dataset.dr); c.add(el.dataset.dr); } }));
    // a map that cannot be loaded (expired token, 404, Home Assistant restarting): the whole box goes away; the next render tries again
    root.querySelectorAll(".mp img").forEach((im) => im.addEventListener("error", () => { const m = im.closest(".mp"); if (m) m.remove(); }, { once: true }));
  }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 4 }; }
}
