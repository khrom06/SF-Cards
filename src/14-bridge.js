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
 * checks: [{ name, entity, ok, bad, min, max, stale, severity }]   # same rules as the health card (`group` is ignored here): each anomaly is a chip "name · reason"
 */
/* Shared health-check engine: the health card, the launcher's health tile and the bridge all apply the same rules. `card` is any SfBase card (states + number format). */
const SF_HEALTH_MAX = 60;   // most checks taken into account (health card, launcher tile, bridge)
function sfChecks(list) { return (Array.isArray(list) ? list : []).filter((c) => c && typeof c.entity === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/i.test(c.entity)).slice(0, SF_HEALTH_MAX); }
function sfCheckList(v) { return (Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]).map((x) => String(x).toLowerCase()); }
// Verdict of a check: { lvl: "ok" | "warning" | "critical", why: [translation key, variables] | null }
function sfCheckEval(card, c) {
    const st = card.st(c.entity), crit = String(c.severity).toLowerCase() === "critical", bad = crit ? "critical" : "warning";
    if (!st || ["unavailable", "unknown"].includes(st.state)) return { lvl: bad, why: ["indisponible", {}] };
    const s = String(st.state).toLowerCase(), ok = sfCheckList(c.ok), no = sfCheckList(c.bad), n = parseFloat(st.state), u = st.attributes.unit_of_measurement || "";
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
const SF_BRIDGE_WORDS = {   // states understood as good / bad per kind of sensor; anything else is "no data"
  door: { good: ["off", "closed"], bad: ["on", "open", "opening", "closing"] },
  leak: { good: ["off", "dry"], bad: ["on", "wet"] },
  net: { good: ["on", "home", "connected", "up", "online"], bad: ["off", "not_home", "disconnected", "down", "offline"] },
};
const SF_BRIDGE_CHIPS = 6;   // anomalies shown as chips; the rest is summed up as "+N"
class SfBridgeCard extends SfBase {
  defaults() { return { people: [], leaks: [], doors: [], checks: [], home_states: ["home"] }; }
  connectedCallback() {
    super.connectedCallback();
    clearInterval(this._tick);
    this._tick = setInterval(() => {
      const el = this.shadowRoot && this.shadowRoot.querySelector(".clock .s");
      if (el) el.textContent = String(new Date().getSeconds()).padStart(2, "0");
      if (new Date().getSeconds() === 0) this._schedule();
    }, 1000);
  }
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
      .top { position:relative; display:grid; grid-template-columns: auto 1fr auto; gap:28px; align-items:center; }
      @media (max-width: 900px) { .top { grid-template-columns: 1fr; gap:14px; } }
      .clock { font-family:Orbitron,sans-serif; font-weight:700; font-size:54px; line-height:1; color:var(--sf-strong);
        text-shadow: 0 0 18px rgb(var(--sf-cyan-rgb) / .75), 0 0 2px var(--sf-strong); letter-spacing:.04em; }
      .clock .s { font-size:22px; color:${SF_C.cyan}; margin-left:4px; }
      .date { margin-top:6px; letter-spacing:.24em; text-transform:uppercase; font-size:11px; color:${SF_C.dim}; }
      .status { text-align:center; }
      .status .big { font-family:Orbitron,sans-serif; font-weight:700; letter-spacing:.18em; font-size:17px; }
      .status .chips { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-top:10px; }
      .an { padding:5px 10px; border-radius:20px; font-size:11px; border:1px solid; }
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
        font-family:Orbitron,sans-serif; font-size:11px; color:var(--sf-on-accent); }
      .member.away { opacity:.45; }
      .crew .right { margin-left:auto; font-size:11px; color:${SF_C.dim}; }`;
  }
  // Peak/off-peak: the `hc_windows` entered by the user are authoritative (as many as needed: 2, 3 periods a day…).
  // Without windows, the current price is compared with the off-peak price (`hc_price`). With neither, peak/off-peak is unknown: nothing is shown.
  _isHC(now) {
    const c = this._config, toMin = (x) => { const [h, m] = String(x).split(":").map(Number); return h * 60 + m; };
    const raw = c.hc_windows && c.hc_windows.length ? c.hc_windows : (c.hc_start && c.hc_end ? [{ start: c.hc_start, end: c.hc_end }] : []);
    const wins = raw.filter((w) => w && w.start && w.end).map((w) => [toMin(w.start), toMin(w.end)]).filter(([a, b]) => !isNaN(a) && !isNaN(b));
    const t = now.getHours() * 60 + now.getMinutes();
    const price = this.num(c.price), hcp = this.num(c.hc_price);
    let hc = null;
    if (wins.length) hc = wins.some(([a, b]) => (a > b ? (t >= a || t < b) : (t >= a && t < b)));
    else if (price !== null && hcp !== null) hc = Math.abs(price - hcp) < 0.0005;
    let left = null;
    if (hc !== null && wins.length) {
      const edges = wins.map((w) => w[hc ? 1 : 0]);
      left = Math.min(...edges.map((e) => { const d = (e - t + 1440) % 1440; return d === 0 ? 1440 : d; }));
    }
    return { hc, left };
  }
  // What "configured" means. A list (doors, leaks) gives one entry per item, a bare string counts as one; each entry is its entity id,
  // or null when malformed (not a string, empty, not "domain.object_id"). A single entity (internet, power_in) is [] when not configured
  // (undefined, null, ""), else [id] or [null] when malformed (a list included: it is never reduced to its first item).
  _ids(l, single) {
    const blank = (x) => x === undefined || x === null || x === "", good = (x) => (typeof x === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/i.test(x) ? x : null);
    if (single) return blank(l) ? [] : [good(l)];
    return (Array.isArray(l) ? l : blank(l) ? [] : [l]).map(good);
  }
  // Class of an entity state, case-insensitive: "good" (verified), "bad" (a problem) or "unknown" (no data or a word we do not know: never claimed).
  _cls(kind, id) {
    const st = this.st(id); if (!st || typeof st.state !== "string") return "unknown";
    const w = SF_BRIDGE_WORDS[kind], s = st.state.toLowerCase();
    return w.good.includes(s) ? "good" : w.bad.includes(s) ? "bad" : "unknown";
  }
  // Anomalies, as [tone, text, entity]: the built-in ones, then the user's checks, reds first (stable sort).
  _anomalies() {
    const c = this._config, an = [];
    const pw = this._ids(c.power_in, true), net = this._ids(c.internet, true), v = pw[0] ? this.num(pw[0]) : null;
    const bad = (tone) => an.push([tone, this.t("bridge.bad_entry"), ""]);   // malformed entry: a generic label (the raw value is never printed), nothing to open
    if (pw.length && (v === null || v < 200)) an.push(["red", v === null ? this.t("bridge.ups_not_responding") : this.t("bridge.power_cut_v_v", { v: Math.round(v) }), pw[0] || ""]);
    const leaks = this._ids(c.leaks), doors = this._ids(c.doors);
    leaks.forEach((id) => { if (id && this._cls("leak", id) === "bad") an.push(["red", this.t("bridge.leak_n", { n: this._short(id) }), id]); });
    if (net.length && net[0] && this._cls("net", net[0]) === "bad") an.push(["red", this.t("bridge.internet_down"), net[0]]);
    if (net.length && !net[0]) bad("amber");
    else if (net.length && this._cls("net", net[0]) === "unknown") an.push(["amber", this.t("bridge.internet_no_data"), net[0]]);   // no data or an unknown word: nothing is claimed about the connection
    doors.forEach((id) => { if (!id) return bad("amber"); const k = this._cls("door", id); if (k === "bad") an.push(["amber", this.t("bridge.n_open", { n: this._short(id) }), id]); else if (k === "unknown") an.push(["amber", this.t("bridge.open_no_data", { n: this._short(id) }), id]); });
    leaks.forEach((id) => { if (!id) bad("amber"); else if (this._cls("leak", id) === "unknown") an.push(["amber", this.t("bridge.leak_n_no_data", { n: this._short(id) }), id]); });
    for (const k of sfChecks(c.checks)) {
      const r = sfCheckEval(this, k); if (r.lvl === "ok") continue;
      const s = this.st(k.entity), name = k.name || (s && s.attributes.friendly_name) || k.entity;
      an.push([r.lvl === "critical" ? "red" : "amber", String(name) + " · " + (r.why ? (r.why[0] === "indisponible" ? this.t("common.no_data") : this.t(r.why[0], r.why[1])) : ""), k.entity]);   // plain text: render() escapes it once, as the chip text; an entity without data reads "no data" like the other banner chips
    }
    return [...an.filter((a) => a[0] === "red"), ...an.filter((a) => a[0] !== "red")];
  }
  // Subtitle of "all normal": only what is configured AND was verified (called without any anomaly), joined with " · "; [] = nothing configured.
  _verified() {
    const c = this._config, n = sfChecks(c.checks).length, v = [];
    if (this._ids(c.doors).length) v.push(this.t("bridge.doors_closed"));
    if (this._ids(c.leaks).length) v.push(this.t("bridge.no_leaks"));
    if (this._ids(c.power_in, true).length) v.push(this.t("bridge.mains_ok"));
    if (this._ids(c.internet, true).length) v.push(this.t("bridge.internet_ok"));
    if (n) v.push(n === 1 ? this.t("bridge.one_check_ok") : this.t("bridge.n_checks_ok", { n }));
    return v;
  }
  render() {
    const c = this._config, now = new Date();
    const hh = String(now.getHours()).padStart(2, "0"), mm = String(now.getMinutes()).padStart(2, "0");
    const date = now.toLocaleDateString(this.locLatn, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

    const an = this._anomalies();
    const reds = an.filter((a) => a[0] === "red").length, shown = an.slice(0, SF_BRIDGE_CHIPS);
    const ok = an.length ? [] : this._verified();
    const status = an.length
      ? `<div class="big" style="color:${this.esc(reds ? SF_C.red : SF_C.amber)}">${this.t("bridge.s_n_issue_s", { s: this.t(reds ? "ALERTE" : "VIGILANCE"), n: an.length })}</div>
         <div class="chips">${shown.map(([k, t, id]) => `<span class="an ${this.esc(k)}${id ? " click" : ""}"${id ? ` data-e="${this.esc(id)}"` : ""}>${this.esc(t)}</span>`).join("")}${an.length > shown.length ? `<span class="an more">${this.esc(this.t("bridge.more", { n: an.length - shown.length }))}</span>` : ""}</div>`
      : ok.length
        ? `<div class="big" style="color:${SF_C.green};text-shadow:0 0 12px rgb(var(--sf-green-rgb) / .6)">${this.t("bridge.all_normal")}</div>
         <div class="lbl" style="margin-top:8px">${this.esc(ok.join(" · "))}</div>`
        : `<div class="big" style="color:${SF_C.dim}">${this.esc(this.t("bridge.none_configured"))}</div>`;   // nothing evaluable: no green, no claim

    const w = this.st(c.weather);
    const [wTxt0, wIco] = (w && SF_WEATHER[w.state]) || [w ? this.esc(this.ok(c.weather) ? w.state : this.t("common.no_data")) : "—", "mdi:weather-cloudy-alert"];
    const wTxt = w && SF_WEATHER[w.state] ? this.t(wTxt0) : wTxt0;
    const out = this.num(c.outdoor);
    const { hc, left } = this._isHC(now);
    const price = this.num(c.price);
    const mode = this.st(c.mode);
    const modeTxt = mode ? this.esc(mode.state.replace(/^[^\p{L}]+/u, "")) : "—";
    const sol = this.num(c.solar_left);

    const crew = c.people.map((p) => {
      // "at home" = state `home`, or one of the `home_states` (custom home zone, smaller than "home").
      const hs = (c.home_states || ["home"]).map((x) => String(x).trim().toLowerCase());
      const home = this.st(p.entity) && hs.includes(String(this.st(p.entity).state).trim().toLowerCase());
      return `<span class="member click ${this.esc(home ? "" : "away")}" data-e="${this.esc(p.entity)}"><span class="av" style="background:${this.esc(p.color || SF_C.cyan)};box-shadow:0 0 8px ${this.esc(p.color || SF_C.cyan)}">${this.esc(String(p.name || "?")[0])}</span>${this.esc(p.name)} · ${home ? this.t("common.home") : this.t("common.away")}</span>`;
    }).join("");

    return `<div class="hud fill bridge"><div class="floor"></div><div class="horizon"></div>
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      <div class="top">
        <div><div class="clock">${hh}:${mm}<span class="s">${String(now.getSeconds()).padStart(2, "0")}</span></div>
          <div class="date">${this.esc(date)}</div></div>
        <div class="status">${status}</div>
        <div class="meta">
          <div class="click" data-e="${this.esc(c.weather)}"><div class="lbl">${this.t("bridge.outside")}</div><div class="v">${this.icon(wIco, 18, SF_C.cyan)}${out === null ? "—" : this.nf(out, 1) + "°"}</div><div class="lbl" style="margin-top:2px">${wTxt}</div></div>
          ${c.price || hc !== null ? `<div class="click" data-e="${this.esc(c.price || "")}"><div class="lbl">${this.t("bridge.tariff")}</div><div class="v" style="color:${this.esc(hc === null ? SF_C.text : hc ? SF_C.green : SF_C.amber)}">${hc === null ? "" : this.t(hc ? "HC" : "HP") + " "}<span style="font-size:11px;color:${SF_C.text}">${price === null ? "" : this.nf(price, 3) + " €"}</span></div>${left === null ? "" : `<div class="lbl" style="margin-top:2px">${this.t("bridge.x_in_hhm", { x: this.t(hc ? "HP" : "HC"), h: Math.floor(left / 60), m: String(left % 60).padStart(2, "0") })}</div>`}</div>` : ""}
          ${c.mode ? `<div class="click" data-e="${this.esc(c.mode)}"><div class="lbl">${this.t("common.house_mode")}</div><div class="v">${modeTxt}</div></div>` : ""}
          ${c.solar_left ? `<div class="click" data-e="${this.esc(c.solar_left)}"><div class="lbl">${this.t("bridge.solar_remaining")}</div><div class="v">${this.icon("mdi:solar-power-variant", 16, SF_C.amber)}${sol === null ? "—" : this.nf(sol, 1) + " kWh"}</div></div>` : ""}
        </div>
      </div>
      ${c.people.length ? `<div class="crew"><span class="lbl">${this.t("bridge.presence")}</span>${crew}<span class="right">${this.esc(c.footer || "")}</span></div>` : ""}</div>`;
  }
  _short(id) {
    const s = this.st(id), n = String((s && s.attributes.friendly_name) || id).slice(0, 120);
    return this.esc(n.replace(/^(Fuite|Ouverture)\s*/i, "").replace(/\s*(Humidité|Contact|Porte|Water leak)$/i, ""));
  }
  getCardSize() { return 4; }
}

