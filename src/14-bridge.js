/* ================================================================== PONT */
/*
 * Full-width command banner: time, weather, tariff, house mode, crew,
 * and the list of current anomalies (or "all systems nominal").
 *
 * type: custom:sf-bridge-card
 * weather: weather.x            outdoor: sensor.x (outdoor temperature)
 * price: sensor.x (€/kWh)        hc_price: input_number.x (off-peak price: used to tell peak/off-peak when no window is entered)
 * hc_windows: [{ start: "00:56", end: "06:56" }, { start: "14:26", end: "16:26" }]   # off-peak hours (as many windows as needed): authoritative for peak/off-peak and the countdown
 * mode: input_select.x           solar_left: sensor.x (kWh solaires restants aujourd'hui)
 * people: [{ name, entity, color }]    home_states: [home]   # states counted as "at home" (e.g. [home, "My zone"])
 * power_in: sensor.x (tension secteur, < 200 V = coupure)  internet: binary_sensor.x
 * leaks: [..]  doors: [..]
 * checks: [{ name, entity, ok, bad, min, max, stale, severity }]   # same engine as the health card (`group` is ignored here): each anomaly is a chip "name · reason";
 *                                stricter than the health card: an entry that cannot be evaluated is an amber chip, never counted as OK (see _check)
 */
/* Shared health-check engine: the health card, the launcher's health tile and the bridge all apply the same rules. `card` is any SfBase card (states + number format). */
const SF_HEALTH_MAX = 60;   // most checks taken into account (health card, launcher tile, bridge)
function sfChecks(list) { return (Array.isArray(list) ? list : []).filter((c) => c && typeof c.entity === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/i.test(c.entity)).slice(0, SF_HEALTH_MAX); }
function sfCheckList(v) { return (Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]).map((x) => String(x).toLowerCase()); }
// Verdict of a check: { lvl: "ok" | "warning" | "critical", why: [translation key, variables] | null }
function sfCheckEval(card, c) {
    const st = card.st(c.entity), crit = String(c.severity).toLowerCase() === "critical", bad = crit ? "critical" : "warning";
    if (!st || ["unavailable", "unknown"].includes(st.state)) return { lvl: bad, why: ["indisponible", {}] };
    const s = String(st.state).toLowerCase(), ok = sfCheckList(c.ok), no = sfCheckList(c.bad), n = sfParseNum(st.state, st.attributes.unit_of_measurement) ?? NaN, u = st.attributes.unit_of_measurement || "";
    if (no.includes(s)) return { lvl: bad, why: ["état : {s}", { s: st.state }] };
    if (ok.length && !ok.includes(s)) return { lvl: bad, why: ["état : {s}", { s: st.state }] };
    if (c.min !== undefined && c.min !== null && c.min !== "" && isFinite(n) && n < Number(c.min)) return { lvl: bad, why: ["{v} sous le minimum ({m})", { v: `${card.nf(n, 1)} ${u}`.trim(), m: card.nf(Number(c.min), 1) }] };
    if (c.max !== undefined && c.max !== null && c.max !== "" && isFinite(n) && n > Number(c.max)) return { lvl: bad, why: ["{v} au-dessus du maximum ({m})", { v: `${card.nf(n, 1)} ${u}`.trim(), m: card.nf(Number(c.max), 1) }] };
    const sm = Number(c.stale), lu = Date.parse(st.last_updated || st.last_changed || "");
    if (isFinite(sm) && sm > 0 && isFinite(lu)) { const age = Math.round((Date.now() - lu) / 60000); if (age >= sm) return { lvl: bad, why: [age >= 120 ? "pas de mise à jour depuis {n} h" : "pas de mise à jour depuis {n} min", { n: age >= 120 ? Math.round(age / 60) : age }] }; }
    return { lvl: "ok", why: null };
}

const SF_WEATHER = Object.assign(Object.create(null), {
  "clear-night": ["Nuit claire", "mdi:weather-night"], sunny: ["Ensoleillé", "mdi:weather-sunny"],
  partlycloudy: ["Éclaircies", "mdi:weather-partly-cloudy"], cloudy: ["Nuageux", "mdi:weather-cloudy"],
  rainy: ["Pluie", "mdi:weather-rainy"], pouring: ["Averses", "mdi:weather-pouring"],
  fog: ["Brouillard", "mdi:weather-fog"], snowy: ["Neige", "mdi:weather-snowy"],
  "snowy-rainy": ["Neige fondue", "mdi:weather-snowy-rainy"], windy: ["Venteux", "mdi:weather-windy"],
  "windy-variant": ["Venteux", "mdi:weather-windy-variant"], lightning: ["Orage", "mdi:weather-lightning"],
  "lightning-rainy": ["Orage", "mdi:weather-lightning-rainy"], hail: ["Grêle", "mdi:weather-hail"],
  exceptional: ["Alerte météo", "mdi:alert"],
});
const SF_BRIDGE_WORDS = {   // states understood as good / bad per kind of sensor; any other readable state is shown as it is ("name · state: X"), never claimed
  door: { good: ["off", "closed"], bad: ["on", "open", "opening", "closing", "opened", "ajar", "tilted"] },
  leak: { good: ["off", "dry"], bad: ["on", "wet", "leak", "detected"] },
  net: { good: ["on", "home", "connected", "up", "online"], bad: ["off", "not_home", "disconnected", "down", "offline"] },
};
const SF_BRIDGE_CHIPS = 6;   // anomalies shown as chips; the rest is behind the "+N" button
const SF_BRIDGE_CAP = 120;   // longest name or reason shown on a chip, in characters
const sfBridgeCap = (v) => { const a = [...String(v)]; return a.length > SF_BRIDGE_CAP ? a.slice(0, SF_BRIDGE_CAP - 1).join("") + "…" : a.join(""); };
// An entity id of the configuration, surrounding spaces removed; "" when it is not one.
const sfBridgeId = (x) => { const s = typeof x === "string" ? x.trim() : ""; return /^[a-z0-9_]+\.[a-z0-9_]+$/i.test(s) ? s : ""; };
// A number only when the whole value is one ("12", " -3.5 ", "1e3"); null for "4,5", "12 %", "", true, a list…
const sfBridgeNum = (v) => { const n = typeof v === "number" ? v : typeof v === "string" && /^\s*[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?\s*$/i.test(v) ? Number(v) : NaN; return isFinite(n) ? n : null; };
class SfBridgeCard extends SfBase {
  defaults() { return { people: [], leaks: [], doors: [], checks: [], home_states: ["home"] }; }
  connectedCallback() {
    super.connectedCallback();
    clearInterval(this._tick); this._min = Math.floor(Date.now() / 60000);
    this._tick = setInterval(() => {
      this._sec();
      const min = Math.floor(Date.now() / 60000);   // once per minute (clock, `stale` checks): compared, so a throttled tab that misses second 0 still updates
      if (min !== this._min) { this._min = min; this._schedule(); }
    }, 1000);
  }
  // The seconds are written afterwards: in the HTML they would make every update of the house rewrite the whole banner.
  _sec() { const el = this.shadowRoot && this.shadowRoot.querySelector(".clock .s"); if (el) el.textContent = String(new Date().getSeconds()).padStart(2, "0"); }
  disconnectedCallback() { super.disconnectedCallback(); clearInterval(this._tick); this._tick = null; }
  css() {
    return `
      .hud.bridge { padding:22px 26px 20px; min-height:170px; }
      .floor { position:absolute; left:-50%; right:-50%; bottom:-40%; height:120%; pointer-events:none;
        transform: perspective(260px) rotateX(72deg); transform-origin:50% 100%; opacity:.55;
        background-image: linear-gradient(rgb(var(--sf-cyan-rgb) / .35) 1px, transparent 1px),
                          linear-gradient(90deg, rgb(var(--sf-cyan-rgb) / .35) 1px, transparent 1px);
        background-size: 46px 46px; animation: travel 3s linear infinite;
        mask-image: linear-gradient(to top, #000 0%, transparent 75%); -webkit-mask-image: linear-gradient(to top, #000 0%, transparent 75%); }
      @keyframes travel { to { background-position: 0 46px, 0 0; } }
      .horizon { position:absolute; left:0; right:0; top:58%; height:2px; pointer-events:none;
        background: linear-gradient(90deg, transparent, rgb(var(--sf-cyan-rgb) / .8), transparent); filter: blur(1px); }
      .top { position:relative; display:grid; grid-template-columns: auto minmax(220px,1fr) auto; gap:28px; align-items:center; }
      .top.nost { grid-template-columns: auto minmax(0,1fr); }   /* nothing to say in the middle (no check configured): the clock and the weather share the row */
      .top.nost .meta { justify-self:end; }
      .top.narrow { grid-template-columns: minmax(0,1fr); gap:14px; }
      @media (max-width: 900px) { .top, .top.nost { grid-template-columns: minmax(0,1fr); gap:14px; } .top.nost .meta { justify-self:start; } }
      .clock { font-family:Orbitron,sans-serif; font-weight:700; font-size:54px; line-height:1; color:var(--sf-strong);
        text-shadow: 0 0 18px rgb(var(--sf-cyan-rgb) / .75), 0 0 2px var(--sf-strong); letter-spacing:.04em; }
      .clock.h12 { font-size:38px; white-space:nowrap; }   /* "11:34 AM" is twice as long */
      .clock .s { font-size:22px; color:${SF_C.cyan}; margin-left:4px; }
      .date { margin-top:6px; letter-spacing:.144em; text-transform:uppercase; font-size:12px; color:${SF_C.dim}; }
      .status { text-align:center; }
      .status .big { font-family:Orbitron,sans-serif; font-weight:700; letter-spacing:.18em; font-size:17px; }
      .status .chips { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-top:10px; }
      .an { padding:5px 10px; border-radius:20px; font-size:12px; border:1px solid; box-sizing:border-box; max-width:100%; overflow-wrap:anywhere; }
      .an.red { color:${SF_C.red}; border-color:rgb(var(--sf-red-rgb) / .6); background:rgb(var(--sf-red-rgb) / .1); animation: blink 1.2s infinite; }
      .an.more { color:${SF_C.dim}; border-color:rgb(var(--sf-fg-rgb) / .2); }
      .an.amber { color:${SF_C.amber}; border-color:rgb(var(--sf-amber-rgb) / .5); background:rgb(var(--sf-amber-rgb) / .08); }
      .meta { display:grid; grid-template-columns: repeat(2, minmax(120px, auto)); gap:10px 22px; }
      .meta .v { font-family:Orbitron,sans-serif; font-size:15px; color:var(--sf-strong); margin-top:2px; display:flex; align-items:center; gap:6px; }
      .crew { position:relative; display:flex; gap:10px; flex-wrap:wrap; margin-top:18px; padding-top:12px;
        border-top:1px solid rgb(var(--sf-cyan-rgb) / .14); align-items:center; }
      .member { display:flex; align-items:center; gap:7px; padding:4px 12px 4px 4px; border-radius:20px;
        background:rgb(var(--sf-fg-rgb) / .03); border:1px solid rgb(var(--sf-fg-rgb) / .08); font-size:12px; }
      .member .av { width:24px; height:24px; border-radius:50%; display:grid; place-items:center;
        font-family:Orbitron,sans-serif; font-size:12px; color:var(--sf-on-accent); }
      .member.away { opacity:.7; }
      .crew .right { margin-left:auto; font-size:12px; color:${SF_C.dim}; }`;
  }
  // Peak/off-peak: the `hc_windows` entered by the user are authoritative (as many as needed: 2, 3 periods a day…).
  // Without windows, the current price is compared with the off-peak price (`hc_price`). With neither, peak/off-peak is unknown: nothing is shown.
  _isHC(now) {
    const c = this._config, toMin = (x) => { const [h, m] = String(x).split(":").map(Number); return h * 60 + m; };
    const raw = c.hc_windows && c.hc_windows.length ? c.hc_windows : (c.hc_start && c.hc_end ? [{ start: c.hc_start, end: c.hc_end }] : []);
    const wins = raw.filter((w) => w && w.start && w.end).map((w) => [toMin(w.start) % 1440, toMin(w.end)]).filter(([a, b]) => !isNaN(a) && !isNaN(b)).map(([a, b]) => [a, b % 1440 || 1440]);
    const inWin = (t) => wins.some(([a, b]) => (a > b ? (t >= a || t < b) : (t >= a && t < b)));
    const t = now.getHours() * 60 + now.getMinutes();
    const price = this.num(c.price), hcp = this.num(c.hc_price);
    let hc = null;
    if (wins.length) hc = inWin(t);
    else if (price !== null && hcp !== null) hc = Math.abs(price - hcp) < 0.0005;
    let left = null;
    if (hc !== null && wins.length) {
      // The next minute when the answer changes: two periods that touch (22:00-00:00 and 00:00-06:00) are one. Never (one period around the clock): nothing to announce.
      const d = wins.flat().map((e) => (e - t + 1440) % 1440 || 1440).filter((x) => inWin((t + x) % 1440) !== hc);
      left = d.length ? Math.min(...d) : null;
    }
    return { hc, left };
  }
  // What "configured" means. A list (doors, leaks) gives one entry per item, a bare string counts as one; each entry is its entity id,
  // or null when malformed (not a string, empty, not "domain.object_id"). A single entity (internet, power_in) is [] when not configured
  // (undefined, null, ""), else [id] or [null] when malformed (a list included: it is never reduced to its first item).
  _ids(l, single) {
    const blank = (x) => x === undefined || x === null || x === "", good = (x) => sfBridgeId(x) || null;
    if (single) return blank(l) ? [] : [good(l)];
    return (Array.isArray(l) ? l : blank(l) ? [] : [l]).map(good);
  }
  // Class of an entity state, case-insensitive: "good" (verified), "bad" (a problem), "none" (missing, unavailable, unknown) or "odd" (a word we do not know: shown, never claimed).
  _cls(kind, id) {
    const st = this.st(id); if (!this.ok(id) || typeof st.state !== "string" || !st.state.trim()) return "none";
    const w = SF_BRIDGE_WORDS[kind], s = st.state.toLowerCase();
    return w.good.includes(s) ? "good" : w.bad.includes(s) ? "bad" : "odd";
  }
  // Text of an unrecognised state: "name · state: X".
  _odd(name, id) { return sfBridgeCap(name) + " · " + sfBridgeCap(this.t("common.state_s", { s: this.st(id).state })); }
  _name(id) { return (Object.prototype.hasOwnProperty.call(this._config._names || {}, id) && this._config._names[id]) || this.entityName(id); }
  /*
   * One entry of `checks`: null when it was evaluated and is normal, else [tone, text, entity]. The verdict is the shared engine's (sfCheckEval); the banner
   * only prepares the check for it (trimmed texts, YAML booleans, strict numbers) and never counts as OK what was not really compared: an entry without
   * entity, without a usable rule, or with a value that cannot be used is an amber chip. A real anomaly always wins over "to fix".
   */
  _check(k) {
    const row = k && typeof k === "object" && !Array.isArray(k), id = row ? sfBridgeId(k.entity) : "";
    const label = row && (typeof k.name === "string" || typeof k.name === "number") ? String(k.name).trim() : "";
    const chip = (tone, why) => [tone, (label || id ? sfBridgeCap(label || this._name(id)) + " · " : "") + sfBridgeCap(why), id];   // plain text: render() escapes it once
    try {
      const r = id ? this._verdict(k, id) : { lvl: "warning", why: this.t("bridge.bad_entry") };
      return r ? chip(r.lvl === "critical" ? "red" : "amber", r.why) : null;
    } catch (e) { return chip("amber", this.t("bridge.bad_entry")); }   // whatever is in the entry, the rest of the banner keeps updating
  }
  _verdict(k, id) {
    const st = this.st(id), state = st && typeof st.state === "string" ? st.state : "", nv = sfBridgeNum(state), fix = [];   // fix: what keeps this check from being evaluated in full
    const obj = (v) => v !== null && typeof v === "object", given = (v) => v !== undefined && v !== null && v !== "";
    const toFix = (what, v) => fix.push(obj(v) ? this.t("bridge.bad_entry") : this.t("bridge.fix_" + what[0], { v: what[1] + String(v) }));
    if (obj(k.name) || obj(k.severity)) fix.push(this.t("bridge.bad_entry"));
    // ok / bad: texts trimmed (a scalar with commas also read part by part), YAML true / false also read as on / off, numbers compared as numbers ("1" = "1.0")
    const same = (x) => { const w = String(x).trim().toLowerCase(), s = state.trim().toLowerCase(), n = sfBridgeNum(x); return w === s || (x === true && s === "on") || (x === false && s === "off") || (n !== null && n === nv); };
    // A scalar text with commas ("on, wet") also stands for each trimmed part, besides the whole text (a state may contain a comma); a list item is never split.
    // A decimal comma ("4,5") is not split (it would accept 4 and 5) and is no usable number: the check is to fix. Only commas and spaces: no rule.
    const parts = (v, key) => {
      if (typeof v !== "string" || !v.includes(",")) return [v];
      if (/^[\s,]+$/.test(v)) return [];
      if (/^\s*[-+]?\d+,\d+\s*$/.test(v)) { toFix(["value", key + " "], v); return []; }
      return [v, ...v.split(",")];
    };
    const words = (v, key) => (Array.isArray(v) ? v : given(v) ? parts(v, key) : []).filter((x) => { if (obj(x)) toFix([], x); return !obj(x) && String(x ?? "").trim() !== ""; }).map((x) => (same(x) ? state : String(x).trim()));
    const ok = words(k.ok, "ok"), bad = words(k.bad, "bad");
    const bound = (key) => { const v = k[key]; if (!given(v)) return null; const n = sfBridgeNum(v); if (n === null) toFix(["value", key + " "], v); return n; };
    let min = bound("min"), max = bound("max"), stale = null;
    if (min !== null && max !== null && min > max) { toFix(["value", "min " + min + " > max "], max); min = max = null; }
    if ((min !== null || max !== null) && nv === null) {   // a state that is not a number cannot be compared, unless `ok` says it is a normal one
      if (!ok.includes(state)) fix.push(state.trim() ? this.t("common.state_s", { s: state }) : this.t("bridge.no_data"));
      min = max = null;
    }
    if (given(k.stale)) {
      const n = sfBridgeNum(k.stale);
      if (n === null || n <= 0) toFix(["stale", ""], k.stale);
      else if (!st || !isFinite(Date.parse(st.last_updated || st.last_changed || ""))) fix.push(this.t("bridge.no_data"));
      else stale = n;
    }
    if (!fix.length && !ok.length && !bad.length && min === null && max === null && stale === null) fix.push(this.t("bridge.no_rule"));
    const severity = obj(k.severity) ? "" : String(k.severity ?? "").trim().toLowerCase();   // anything but "critical" is a warning
    const r = sfCheckEval(this, { entity: id, ok, bad, min, max, stale, severity });
    if (r.lvl === "ok") return fix.length ? { lvl: "warning", why: fix[0] } : null;
    if (!this.ok(id)) return { lvl: r.lvl, why: this.t("bridge.no_data") };   // like the other banner chips, never the raw Home Assistant word
    let vars = r.why[1];
    if ("m" in vars) {   // "30.0 below minimum (30.0)": more decimals until both sides read differently
      const m = min !== null && nv < min ? min : max, u = st.attributes.unit_of_measurement || ""; let d = 1;
      while (d < 12 && this.nf(nv, d) === this.nf(m, d)) d++;
      vars = { v: `${this.nf(nv, d)} ${u}`.trim(), m: this.nf(m, d) };
    }
    return { lvl: r.lvl, why: this.t(r.why[0], vars) };
  }
  // Anomalies, as [tone, text, entity]: the built-in ones, then the user's checks, reds first (stable sort).
  _anomalies() {
    const c = this._config, an = [];
    const pw = this._ids(c.power_in, true), net = this._ids(c.internet, true), v = pw[0] ? this.num(pw[0]) : null;
    const bad = (tone) => an.push([tone, this.t("bridge.bad_entry"), ""]);   // malformed entry: a generic label (the raw value is never printed), nothing to open
    if (pw.length && (v === null || v < (sfBridgeNum(c.power_below) ?? sfMainsLow(this._hass)))) an.push(["red", v === null ? this.t("bridge.ups_not_responding") : this.t("bridge.power_cut_v_v", { v: Math.round(v) }), pw[0] || ""]);
    const leaks = this._ids(c.leaks), doors = this._ids(c.doors);
    leaks.forEach((id) => { if (id && this._cls("leak", id) === "bad") an.push(["red", this.t("bridge.leak_n", { n: this._short(id) }), id]); });
    if (net.length) {
      const k = net[0] ? this._cls("net", net[0]) : "";
      if (!k) bad("amber");
      else if (k === "bad") an.push(["red", this.t("bridge.internet_down"), net[0]]);
      else if (k === "none") an.push(["amber", this.t("bridge.internet_no_data"), net[0]]);
      else if (k === "odd") an.push(["amber", this._odd("Internet", net[0]), net[0]]);
    }
    doors.forEach((id) => {
      if (!id) return bad("amber");
      const k = this._cls("door", id);
      if (k === "bad") an.push(["amber", this.t("bridge.n_open", { n: this._short(id) }), id]);
      else if (k === "none") an.push(["amber", this.t("bridge.open_no_data", { n: this._short(id) }), id]);
      else if (k === "odd") an.push(["amber", this._odd(this._name(id), id), id]);
    });
    leaks.forEach((id) => {
      if (!id) return bad("amber");
      const k = this._cls("leak", id);
      if (k === "none") an.push(["amber", this.t("bridge.leak_n_no_data", { n: this._short(id) }), id]);
      else if (k === "odd") an.push(["amber", this._odd(this._name(id), id), id]);
    });
    const checks = this.arr(c.checks);
    for (const k of checks.slice(0, SF_HEALTH_MAX)) { const a = this._check(k); if (a) an.push(a); }
    if (checks.length > SF_HEALTH_MAX) an.push(["amber", this.t("bridge.not_checked", { n: checks.length - SF_HEALTH_MAX, m: SF_HEALTH_MAX }), ""]);
    return [...an.filter((a) => a[0] === "red"), ...an.filter((a) => a[0] !== "red")];
  }
  // Subtitle of "all normal": only what is configured AND was verified (called without any anomaly), joined with " · "; [] = nothing configured.
  _verified() {
    const c = this._config, n = this.arr(c.checks).length, v = [];
    if (this._ids(c.doors).length) v.push(this.t("bridge.doors_closed"));
    if (this._ids(c.leaks).length) v.push(this.t("bridge.no_leaks"));
    if (this._ids(c.power_in, true).length) v.push(this.t("bridge.mains_ok"));
    if (this._ids(c.internet, true).length) v.push(this.t("bridge.internet_ok"));
    if (n) v.push(n === 1 ? this.t("bridge.one_check_ok") : this.t("bridge.n_checks_ok", { n }));
    return v;
  }
  // The "+N" button: reveals every anomaly, or folds them again. The state is the card's, so it survives later renders, and so does the keyboard focus.
  _more(n) {
    const label = this._moreOpen ? this.t("bridge.show_less") : this.t("bridge.n_more", { n });
    return `<span class="an more click" role="button" tabindex="0" aria-expanded="${this.esc(this._moreOpen ? "true" : "false")}" aria-label="${this.esc(label)}" title="${this.esc(label)}">${this.esc(this._moreOpen ? label : this.t("bridge.more", { n }))}</span>`;
  }
  afterRender() {
    this._sec();
    const el = this.shadowRoot.querySelector(".an.more"); if (!el) return;
    const toggle = (ev) => { ev.stopPropagation(); this._moreOpen = !this._moreOpen; this._schedule(); };
    el.addEventListener("click", toggle);
    el.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); if (ev.repeat) ev.stopPropagation(); else toggle(ev); } });
    if (this._moreFocus) el.focus({ preventScroll: true });
  }
  render() {
    const c = this._config, now = new Date();
    const date = now.toLocaleDateString(this.locLatn, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

    const an = this._anomalies();
    const reds = an.filter((a) => a[0] === "red").length, hidden = Math.max(0, an.length - SF_BRIDGE_CHIPS), shown = this._moreOpen ? an : an.slice(0, SF_BRIDGE_CHIPS);
    const act = this.shadowRoot && this.shadowRoot.activeElement; this._moreFocus = !!act && act.matches(".an.more");   // read before the markup is replaced (see afterRender)
    const ok = an.length ? [] : this._verified();
    const status = an.length
      ? `<div class="big" style="color:${this.esc(reds ? SF_C.red : SF_C.amber)}">${this.t("bridge.s_n_issue_s", { s: this.t(reds ? "ALERTE" : "VIGILANCE"), n: an.length })}</div>
         <div class="chips">${shown.map(([k, t, id]) => `<span class="an ${this.esc(k)}${id ? " click" : ""}"${id ? ` data-e="${this.esc(id)}"` : ""}>${this.esc(t)}</span>`).join("")}${hidden ? this._more(hidden) : ""}</div>`
      : ok.length
        ? `<div class="big" style="color:${SF_C.green};text-shadow:0 0 12px rgb(var(--sf-green-rgb) / .6)">${this.t("bridge.all_normal")}</div>
         <div class="lbl" style="margin-top:8px">${this.esc(ok.join(" · "))}</div>`
        : "";   // nothing evaluable (no leak sensor, mains, internet or check configured): no green, no claim, and no block either

    const w = this.st(c.weather);
    const [wTxt0, wIco] = (w && SF_WEATHER[w.state]) || [w ? this.esc(this.ok(c.weather) ? w.state : this.t("bridge.no_data")) : "—", "mdi:weather-cloudy-alert"];
    const wTxt = w && SF_WEATHER[w.state] ? this.t(wTxt0) : wTxt0;
    // The outdoor temperature: the sensor when one is configured; otherwise what the weather entity reports (most weather entities carry a `temperature`).
    const wt = w && w.attributes && typeof w.attributes === "object" ? sfParseNum(w.attributes.temperature) : null;
    const out = c.outdoor ? this.num(c.outdoor) : (this.ok(c.weather) ? wt : null);
    const { hc, left } = this._isHC(now);
    const price = c.price ? this.money(c.price) : null;
    const mode = this.st(c.mode);
    const modeTxt = mode ? this.esc(mode.state.replace(/^[^\p{L}]+/u, "")) : "—";
    const sol = c.solar_left ? this.kwh(c.solar_left) : null;

    const crew = c.people.map((p) => {
      // "at home" = state `home`, or one of the `home_states` (custom home zone, smaller than "home").
      const hs = (c.home_states || ["home"]).map((x) => String(x).trim().toLowerCase());
      const known = this.ok(p.entity), home = known && hs.includes(String(this.st(p.entity).state).trim().toLowerCase());
      return `<span class="member click ${this.esc(home ? "" : "away")}" data-e="${this.esc(p.entity)}"><span class="av" style="background:${this.esc(p.color || SF_C.cyan)};box-shadow:0 0 8px ${this.esc(p.color || SF_C.cyan)}">${this.esc(String(p.name || "?")[0])}</span>${this.esc(p.name)} · ${home ? this.t("common.home") : known ? this.t("common.away") : this.t("common.no_data")}</span>`;
    }).join("");

    return `<div class="hud fill bridge"><div class="floor"></div><div class="horizon"></div>
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      <div class="top ${this.esc(this.layoutKey(this.width))}${status ? "" : " nost"}">
        <div><div class="clock${this.h12 ? " h12" : ""}">${this.esc(this.clock(now))}<span class="s"></span></div>
          <div class="date">${this.esc(date)}</div></div>
        ${status ? `<div class="status">${status}</div>` : ""}
        <div class="meta">
          <div class="click" data-e="${this.esc(c.weather)}"><div class="lbl">${this.t("bridge.outside")}</div><div class="v">${this.icon(wIco, 18, SF_C.cyan)}${out === null ? "—" : this.nf(out, 1) + "°"}</div><div class="lbl" style="margin-top:2px">${wTxt}</div></div>
          ${c.price || hc !== null ? `<div class="click" data-e="${this.esc(c.price || "")}"><div class="lbl">${this.t("bridge.tariff")}</div><div class="v" style="color:${this.esc(hc === null ? SF_C.text : hc ? SF_C.green : SF_C.amber)}">${hc === null ? "" : this.t(hc ? "HC" : "HP") + " "}<span style="font-size:12px;color:${SF_C.text}">${price === null ? "" : `${this.nf(price.v, 3)} ${this.esc(price.cur)}`}</span></div>${left === null ? "" : `<div class="lbl" style="margin-top:2px">${this.t("bridge.x_in_hhm", { x: this.t(hc ? "HP" : "HC"), h: Math.floor(left / 60), m: String(left % 60).padStart(2, "0") })}</div>`}</div>` : ""}
          ${c.mode ? `<div class="click" data-e="${this.esc(c.mode)}"><div class="lbl">${this.t("common.house_mode")}</div><div class="v">${modeTxt}</div></div>` : ""}
          ${c.solar_left ? `<div class="click" data-e="${this.esc(c.solar_left)}"><div class="lbl">${this.t("bridge.solar_remaining")}</div><div class="v">${this.icon("mdi:solar-power-variant", 16, SF_C.amber)}${sol === null ? "—" : this.nf(sol, 1) + " kWh"}</div></div>` : ""}
        </div>
      </div>
      ${c.people.length ? `<div class="crew"><span class="lbl">${this.t("bridge.presence")}</span>${crew}<span class="right">${this.esc(c.footer || "")}</span></div>` : ""}</div>`;
  }
  // Name without what the label already says ("Leak", "open"), as plain text: render() escapes it once.
  _short(id) { return sfBridgeCap(this._name(id).replace(/^(Fuite|Ouverture)\s*/i, "").replace(/\s*(Humidité|Contact|Porte|Water leak)$/i, "")); }
  layoutKey(w) { return w > 0 && w < 850 ? "narrow" : ""; }   // below this the three columns leave no room for the chips (a narrow card on a wide screen)
  getCardSize() { return 4; }
}

