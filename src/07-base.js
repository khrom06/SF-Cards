// A state read as a number, strictly: the whole text must be a number, optionally followed by a short unit ("21.5 °C", "21.5°C", "12 ℃", "23.5C", "62 %", "12 kWh", "3 mm/h"). A price with its currency sign ("5 €", "5€") is read only when that sign is the entity's own unit.
// parseFloat() read the beginning of anything ("2026-12-20T10:00" gave 2026, "12:30" gave 12, "3 days" gave 3). Refused: times, dates, a word of time ("3 days"),
// "1 234", "0x10", "1.5.2", Infinity. A decimal comma ("1,5") is not guessed: it is ambiguous with a thousands separator, and Home Assistant publishes numeric states with a point.
const SF_UNIT_WORD = /^(?:days?|hours?|minutes?|seconds?|weeks?|months?|years?|jours?|heures?|tage?|stunden?|dias?|d[ií]as?)$/i;
function sfParseNum(raw, unit) {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  let t = raw.trim();
  if (!t) return null;
  const u = typeof unit === "string" ? unit.trim() : "";
  if (u && t.length > u.length && t.endsWith(u)) t = t.slice(0, -u.length).trim();   // the entity's own unit, whatever it looks like
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(?:(\s*)([\p{L}°℃℉%µ²³/·\x27\x22]{1,8}))?$/u.exec(t);
  if (!m || /^[+-]?0[xXbBoO]/.test(t)) return null;   // not Infinity, 0x10, "1 2", a date or a time
  if (m[3] !== undefined) {
    const sp = m[2].length > 0, suf = m[3];
    if (SF_UNIT_WORD.test(suf)) return null;                                  // "3 days"
    if (sp && /^\p{Ll}{4,}$/u.test(suf)) return null;                           // "3 apples": after a space, a plain lowercase word of 4+ letters is not a unit (mmHg, kWh, °C are)
  }
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

// The name of an entity as a person reads it: its `friendly_name` attribute first (what the cards have always shown); when there is none, the name Home Assistant
// 2026.11 computes through `hass.formatEntityName(stateObj, [{type:"device"},{type:"entity"}])`; then `fallback`; then the entity id. The list is explicit on purpose:
// called with the state object alone, the helper follows its own context and OMITS the device name when the entity has a name of its own ("Temperature" instead of
// "Living room thermostat Temperature"), which says nothing in a list of entities. A name written in a card's configuration always wins: callers test it first.
function sfEntityName(hass, id, fallback) {
  const own = Object.prototype.hasOwnProperty, sts = hass && hass.states && typeof hass.states === "object" ? hass.states : null;
  const s = sts && typeof id === "string" && own.call(sts, id) ? sts[id] : null;
  const f = s && s.attributes && typeof s.attributes === "object" ? s.attributes.friendly_name : "";
  if (typeof f === "string" && f.trim()) return f.trim();
  if (s && hass && typeof hass.formatEntityName === "function") {
    try { const n = hass.formatEntityName(s, [{ type: "device" }, { type: "entity" }]); if (typeof n === "string" && n.trim()) return n.trim(); } catch (e) { /* a failing helper: use the id */ }
  }
  return fallback !== undefined && fallback !== null ? String(fallback) : String(id === undefined || id === null ? "" : id);
}
// The words that say what a cover is, for the garage door / gate / door rule (sfHomeCoverList): its name, and the name of its device (the name Home Assistant gives
// an entity may now be the entity part only, "Position", while the device is the "Garage door"). The id and the device class stay the first evidence.
function sfCoverWords(hass, id) {
  const reg = hass && hass.entities && typeof hass.entities === "object" && Object.prototype.hasOwnProperty.call(hass.entities, id) ? hass.entities[id] : null;
  const dv = reg && reg.device_id && hass.devices && typeof hass.devices === "object" && Object.prototype.hasOwnProperty.call(hass.devices, reg.device_id) ? hass.devices[reg.device_id] : null;
  const f = hass && hass.states && hass.states[id] && hass.states[id].attributes && typeof hass.states[id].attributes.friendly_name === "string" ? hass.states[id].attributes.friendly_name : "";
  return [sfEntityName(hass, id, ""), f, dv && typeof dv.name_by_user === "string" && dv.name_by_user ? dv.name_by_user : dv && typeof dv.name === "string" ? dv.name : ""].filter(Boolean).join(" ");
}

// A house with no power sensor at all (no entity of device class `power`) cannot follow the tip "pick a power sensor": the card says what is missing instead, and links to the
// page that lists what each card needs. Nothing is claimed while Home Assistant has not loaded its entities yet.
const SF_DOCS_SENSORS = "https://github.com/khrom06/SF-Cards/blob/main/docs/cards.md#which-sensors-does-a-card-need";
function sfNoPower(hass) {
  const st = hass && hass.states && typeof hass.states === "object" ? hass.states : null; if (!st) return false;
  let n = 0;
  for (const id in st) { n++; const a = st[id] && st[id].attributes; if (a && typeof a === "object" && a.device_class === "power") return false; }
  return n > 0;
}
const sfReqTexts = (hass, miss) => (miss.includes("common.hint_power") && sfNoPower(hass) ? miss.map((m) => (m === "common.hint_power" ? "common.hint_nopower" : m)) : miss);

/* ---- units: a card shows and compares what was measured, whatever unit the integration publishes */
const SF_UNIT_KWH = { wh: 0.001, kwh: 1, mwh: 1000, gwh: 1e6, mj: 1 / 3.6, gj: 1000 / 3.6 };
const SF_UNIT_HOURS = { ms: 1 / 3.6e6, s: 1 / 3600, sec: 1 / 3600, second: 1 / 3600, seconds: 1 / 3600, min: 1 / 60, minute: 1 / 60, minutes: 1 / 60, h: 1, hr: 1, hour: 1, hours: 1, d: 24, day: 24, days: 24, w: 168, week: 168, weeks: 168 };
const SF_UNIT_GB = { b: 1 / 1073741824, kb: 1 / 1048576, kib: 1 / 1048576, mb: 1 / 1024, mib: 1 / 1024, gb: 1, gib: 1, tb: 1024, tib: 1024 };
const sfOwn = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
// Currencies: the sign to show for an ISO code, and the units that are a hundredth of a currency ("ct/kWh", "p/kWh", "öre/kWh").
const SF_CURRENCY = { EUR: "€", USD: "$", GBP: "£", JPY: "¥", CNY: "¥", CHF: "CHF", PLN: "zł", RUB: "₽", UAH: "₴", INR: "₹", KRW: "₩", CZK: "Kč", SEK: "kr", NOK: "kr", DKK: "kr", BRL: "R$", AUD: "$", CAD: "$", NZD: "$", TRY: "₺", ILS: "₪" };
const SF_CENTS = { ct: "", cts: "", c: "", cent: "", cents: "", "¢": "", "c€": "€", p: "£", pence: "£", öre: "kr", øre: "kr", ore: "kr", gr: "zł", grosz: "zł" };
// A unit of money ("€", "EUR", "ct/kWh", "USD/MWh") as { k: factor to the main currency per kWh, cur: its sign, "" when the unit does not say }.
function sfMoneyUnit(unit) {
  const [num, per] = String(unit || "").split("/").map((x) => x.trim()), low = (num || "").toLowerCase(), cents = sfOwn(SF_CENTS, low), kwh = per ? sfOwn(SF_UNIT_KWH, per.toLowerCase()) : 1;
  return { k: (cents === undefined ? 1 : 0.01) / (kwh || 1), cur: cents !== undefined ? cents : sfOwn(SF_CURRENCY, (num || "").toUpperCase()) || (num && num.length <= 4 && !sfOwn(SF_UNIT_KWH, low) ? num : "") };
}
// Below this voltage the mains are considered cut. 200 V where the grid is at 220-240 V; 90 V in the countries at 100-127 V.
const SF_LOW_MAINS = ["US", "CA", "MX", "JP", "TW", "CO", "VE", "EC", "CU", "DO", "HT", "JM", "PR", "GT", "HN", "NI", "CR", "PA", "SV", "BZ", "BS"];
const sfMainsLow = (hass) => (SF_LOW_MAINS.includes(String((hass && hass.config && hass.config.country) || "").toUpperCase()) ? 90 : 200);
// A calendar date without a time ("2026-12-20") is a day of this house: Date.parse() would read it as midnight in London.
function sfParseDate(v) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v).trim()); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : Date.parse(v); }
// One recorded value: a number, or null when the entity had none (unavailable, unknown, a text): a hole, never the previous value.
function sfHistPoint(x) {
  const t = typeof x.lu === "number" ? x.lu * 1000 : typeof x.lc === "number" ? x.lc * 1000 : Date.parse(x.last_updated || x.last_changed || ""), v = parseFloat(x.s ?? x.state);
  return [t, isFinite(v) ? v : null];
}

// Units of a duration in the language of the user: second, minute, hour, day.
const SF_DUR_UNITS = { fr: "s min h j", de: "s min h T", nl: "s min u d", it: "s min h g", ru: "с мин ч д", zh: "秒 分 时 天", ar: "ث د س ي" };
const sfDurUnits = (lang) => (sfOwn(SF_DUR_UNITS, lang) || "s min h d").split(" ");
// Keyboard focus across a re-render (the HTML is rewritten as a whole). An element is recognised by its tag and what it opens or does, without its numbers (the next
// setpoint) nor the on / off of its service, and by its rank among those that do the same ("−" then "+"). When it is gone, a button with the same look at the same place
// takes over if the card still has as many controls; otherwise nothing is focused: Enter must never act on another control than the one that was reached.
const SF_FOCUS_SEL = 'button, a[href], input, select, textarea, [tabindex="0"]';
const sfFocusKey = (el) => { const d = el.dataset; return [el.localName, d.e, d.info, d.act, d.i, d.nav, d.r, d.ed, d.edOpen, d.edScope, d.edRange, d.time, d.tg, d.rg, el.id, (d.call || "").replace(/\.(turn_on|turn_off|toggle|lock|unlock)$/, ".toggle"), (d.d || "").replace(/:-?\d+(\.\d+)?/g, ":0")].join("|"); };
const sfFocusLook = (el) => `${el.localName}.${el.classList[0] || ""}.${el.classList.contains("pw")}`;
function sfFocusMark(root) {
  const a = root && root.activeElement; if (!a || !a.matches(SF_FOCUS_SEL)) return null;
  const all = [...root.querySelectorAll(SF_FOCUS_SEL)], key = sfFocusKey(a), same = all.filter((e) => sfFocusKey(e) === key);
  return { key, rank: same.indexOf(a), twins: same.length, place: all.indexOf(a), total: all.length, look: sfFocusLook(a) };
}
function sfFocusBack(root, m) {
  if (!m) return;
  const all = [...root.querySelectorAll(SF_FOCUS_SEL)], same = all.filter((e) => sfFocusKey(e) === m.key), at = all[m.place];
  const el = same.length === m.twins ? same[m.rank] : !same.length && all.length === m.total && sfFocusLook(at) === m.look ? at : null;
  if (el) el.focus({ preventScroll: true });
}

class SfBase extends HTMLElement {
  setConfig(config) {
    if (!config) throw new Error(`${this.localName} : config required`);
    this._sfRaw = config;   // as written by the user (src/22a-phone-tile.js gives it to the popup)
    this._config = sfNormConfig(sfCanon(this.localName), this.defaults ? { ...this.defaults(), ...config } : { ...config });
    // The visual editor and the dashboard re-apply the configuration on every change, often unchanged: `_cfgSame` lets the cards that load data from
    // Home Assistant keep what they already fetched instead of asking again.
    let js = ""; try { js = JSON.stringify(this._config); } catch (e) { js = ""; }
    this._cfgSame = !!js && js === this._cfgJson; this._cfgJson = js;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._dirty = true;
    this._schedule();
    sfWarnDeprecated(this.localName);
    sfWarnConfig(this.localName, config);   // non-blocking: console warning about probable typos / wrong types
  }
  set hass(hass) {
    this._hass = hass;
    this._schedule();
  }
  _schedule() {
    if (!this._hass || !this._config) return;
    if (this.isConnected) sfShared.hass(this._hass);
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      // `phone: tile` on a narrow screen: a launcher tile that opens this card (src/22a-phone-tile.js). Without that option: unchanged.
      if (this._config.phone === "tile") {
        if (sfPhoneOn(this)) { sfPhoneRender(this); return; }
        if (this._sfPhoneEl) { try { this._sfPhoneEl.remove(); } catch (e) { /* already gone */ } this._sfPhoneEl = null; this._lastHtml = null; }
      }
      // HA calls `hass` on every state change of the whole house: the DOM is only
      // rewritten if the render really changed, otherwise the animations
      // (3D rotations, flows) would restart from zero several times per second.
      const rq = SF_REQ[sfCanon(this.localName)], miss = rq ? sfReqTexts(this._hass, rq(this._config)) : [];
      const body = miss.length ? this.frame(this.esc(this.t("common.card_to_complete")), "", `<div style="color:${SF_C.amber};line-height:1.6">${miss.map((m) => `• ${this.esc(this.t(m))}`).join("<br>")}</div>${miss.includes("common.hint_nopower") ? `<div style="margin-top:8px"><a href="${this.esc(SF_DOCS_SENSORS)}" target="_blank" rel="noopener noreferrer" style="color:${SF_C.cyan}">${this.esc(this.t("common.sensors_doc"))}</a></div>` : ""}`) : this.render();
      const html = `<style>${SF_CSS}${this._style().look === "glass" ? SF_GLASS_CSS : ""}${this.css ? this.css() : ""}</style>${body}${miss.length ? "" : this._missNote()}`;
      this.dir = this.lang === "ar" ? "rtl" : "ltr";
      const th = this._theme(); if (this.getAttribute("theme") !== th) this.setAttribute("theme", th);
      this._applyLook();
      if (html === this._lastHtml) return;
      this._lastHtml = html;
      const mark = sfFocusMark(this.shadowRoot);
      this.shadowRoot.innerHTML = html; if (this._liveEl) this.shadowRoot.appendChild(this._liveEl);   // the same live region: what was said is not said again
      this.shadowRoot.querySelectorAll("[data-e]").forEach((el) =>
        el.addEventListener("click", (ev) => { ev.stopPropagation(); this._moreInfo(el.dataset.e); }));
      this.shadowRoot.querySelectorAll("[data-call]").forEach((el) =>
        el.addEventListener("click", (ev) => { ev.stopPropagation(); this._onCall(el); }));
      this.shadowRoot.querySelectorAll("[data-nav]").forEach((el) =>
        el.addEventListener("click", (ev) => { ev.stopPropagation(); this._navigate(el.dataset.nav); }));
      this.shadowRoot.querySelectorAll("[data-hold], [data-hold-nav]").forEach((el) => this._wireHold(el));
      if (this.afterRender) this.afterRender();
      this._a11y(this.shadowRoot); sfSvgVars(this.shadowRoot);
      if (this._armed && Date.now() < this._armed.until) {   // the HTML was rewritten: re-arm the same button
        const el = [...this.shadowRoot.querySelectorAll("[data-confirm]")].find((e) => this._armKey(e) === this._armed.key);
        if (el && !el.classList.contains("armed")) this._arm(el, this._armed.until - Date.now(), true);
      }
      sfFocusBack(this.shadowRoot, mark);
    });
  }
  // A discreet line under the card when an entity it is configured with does not exist in Home Assistant (renamed, removed, disabled): always when every one of its entities
  // is missing (otherwise the card only shows dashes), and while the dashboard is being edited when only some are. Nothing on a healthy card. Looked up at most every 4 s.
  _missNote() {
    const h = this._hass, now = Date.now();
    if (!this._missAt || this._missCfg !== this._cfgJson || now - this._missAt > 4000) {
      this._missAt = now; this._missCfg = this._cfgJson;
      const r = sfEntityRefs(this.localName, this._sfRaw, h && h.states, h && h.entities);
      this._missList = r.missing; this._missAll = r.seen.length > 0 && r.missing.length === r.seen.length;
    }
    const l = this._missList || [];
    if (!l.length || !(this._missAll || sfEditMode())) return "";
    const e = l.slice(0, 3).map((x) => String(x).slice(0, 60)).join(", ") + (l.length > 3 ? "…" : "");
    return `<div class="sf-miss" role="note">${this.esc(this.t(l.length === 1 ? "common.miss_one" : "common.miss_many", { n: l.length, e }))}<br>${this.esc(this.t("common.miss_action"))}</div>`;
  }
  // On or off, for a button that is a switch or one choice among several; null for the others (an action, a door, something unavailable).
  _pressed(el) {
    if (el.matches(".seg .btn, .presets .btn, .btn.pw")) return el.classList.contains("on");
    if (!/\.toggle$/.test(el.dataset.call || "")) return null;
    let id = ""; try { id = JSON.parse(el.dataset.d || "{}").entity_id; } catch (e) { return null; }
    return typeof id === "string" && /^(light|switch|fan|input_boolean|automation|humidifier|siren|climate|group)\./.test(id) && this.ok(id) ? this.isOn(id) : null;
  }
  // Every clickable element becomes a real button for the keyboard and screen readers: role, focus, accessible name, Enter / Space.
  _a11y(root) {
    root.querySelectorAll("[data-call], [data-e], [data-nav], .tile").forEach((el) => {
      if (el.matches("a, input")) return;
      const native = el.matches("button");   // already a keyboard button: only its name is completed
      const de = el.getAttribute("data-e");
      if (!el.hasAttribute("data-call") && !el.hasAttribute("data-i") && !el.hasAttribute("data-nav") && (!de || de === "undefined" || de === "null")) return;   // nothing to open: not a button
      if (!native) { el.setAttribute("role", "button"); el.setAttribute("tabindex", "0"); }
      if (!el.getAttribute("aria-label")) {
        // Block text separated by spaces (otherwise "Alarmdisarmed", "62%LEVEL" in a screen reader).
        const parts = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let tn;
        while ((tn = w.nextNode())) { const v = tn.nodeValue.trim(); if (v) parts.push(v); }
        let lab = (el.getAttribute("title") || parts.join(" ")).replace(/\s+/g, " ").trim().slice(0, 90);
        // A button inside a row says which row: "Increase: Living room", not "+". An icon alone takes the name of its row (the icon's own name is English: last resort).
        const row = el.closest("[data-nm], .it, .rad, .room, .borne, .cv"), nm0 = row && (row.dataset.nm || ((row.querySelector(".nm, .name, .lbl, .rh > span") || {}).textContent)), nm = String(nm0 || "").trim();
        if (/^[−–-]$/.test(lab)) lab = this.t("a11y.less"); else if (lab === "+") lab = this.t("a11y.more");
        if (nm && !lab.includes(nm)) lab = [lab, nm].filter(Boolean).join(": ").slice(0, 90);   // an attribute, never HTML
        if (!lab) { const ic = el.querySelector("ha-icon[icon]"); lab = ic ? ic.getAttribute("icon").replace(/^[a-z]+:/, "").replace(/[-_]+/g, " ") : ""; }
        if (lab) el.setAttribute("aria-label", lab);
      }
      const on = this._pressed(el); if (on !== null) el.setAttribute("aria-pressed", on ? "true" : "false");
      if (!native && !el._kb) { el._kb = true; el.addEventListener("keydown", (ev) => {
        // A held key (repeat) must never get through a confirmation; a nested button does not trigger its parent.
        if (ev.target !== el) return;
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) el.click(); }
      }); }
    });
  }
  /*
   * Control: an element `data-call="domain.service"` + `data-d='{json}'` calls the
   * service on click. With `data-confirm="text"`, two presses within 4 s are required
   * (the first arms the button and shows the text): reserved for heavy actions.
   */
  // "Armed" button (first press of a heavy action): the state survives card refreshes (a moving power value
  // redraws the HTML every few seconds) during the 4 s of the confirmation.
  // What the question is about. The time of a "done today" button changes every minute: it does not make another question.
  _armKey(el) { return `${el.dataset.call}|${(el.dataset.d || "").replace(/(timestamp\W{1,12})\d+/, "$1")}`; }
  _arm(el, ms, again) {
    el.classList.add("armed");
    el.dataset.label = el.innerHTML; el.dataset.aria = el.getAttribute("aria-label") || "";
    // The name stays in the label (a screen reader must not lose what is being confirmed) and the question is announced.
    const name = (el.dataset.aria || el.getAttribute("title") || (el.textContent || "").trim()).trim();
    el.innerHTML = this.esc(el.dataset.confirm); el.setAttribute("aria-label", name ? `${el.dataset.confirm} — ${name}` : el.dataset.confirm);
    if (!again) this._say(name ? `${el.dataset.confirm} — ${name}` : el.dataset.confirm);
    clearTimeout(el._armT);   // re-arming the same button: a stale timer must not disarm it early
    el._armT = setTimeout(() => {
      if (el.isConnected && el.classList.contains("armed")) { el.classList.remove("armed"); el.innerHTML = el.dataset.label; el.setAttribute("aria-label", el.dataset.aria); }
      if (this._armed && this._armed.until <= Date.now()) this._armed = null;
    }, ms);
  }
  // A message for screen readers only (a visually hidden live region, made when first needed: it is not part of the card's markup).
  // `urgent`: read at once, whatever the screen reader is saying (an alert).
  _say(text, urgent) {
    const r = this.shadowRoot; if (!r) return;
    let l = this._liveEl;
    if (!l) { l = this._liveEl = document.createElement("div"); l.setAttribute("data-live", ""); l.setAttribute("role", "status"); l.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"; }
    l.setAttribute("aria-live", urgent ? "assertive" : "polite"); if (l.parentNode !== r) r.appendChild(l);
    l.textContent = ""; clearTimeout(this._sayT); this._sayT = setTimeout(() => { l.textContent = text; }, 30);
  }
  _onCall(el) {
    if (el.dataset.confirm && !el.classList.contains("armed")) {
      this.shadowRoot.querySelectorAll("[data-confirm].armed").forEach((o) => { o.classList.remove("armed"); o.innerHTML = o.dataset.label; o.setAttribute("aria-label", o.dataset.aria || ""); });
      this._armed = { key: this._armKey(el), until: Date.now() + 4000 };
      this._arm(el, 4000);
      return;
    }
    this._armed = null;
    if (el.classList.contains("armed")) { el.classList.remove("armed"); el.innerHTML = el.dataset.label; el.setAttribute("aria-label", el.dataset.aria || ""); }
    const [domain, service] = el.dataset.call.split(".");
    let data = {};
    try { data = el.dataset.d ? JSON.parse(el.dataset.d) : {}; } catch (e) { return; }
    const nudged = this._nudge(el, data);
    el.classList.add("sent");
    setTimeout(() => el.classList.remove("sent"), 600);
    // A press that never reaches Home Assistant (a phone whose connection fell asleep, a refused call) must not fail silently: the button
    // flashes red AND a message says so. A call that is merely slow (a cloud cover, an automation with a delay) is not a failure: after
    // SF_CALL_TIMEOUT the connection itself is probed (a ping answers at once even while a service is still running) and the message only
    // appears when the probe fails too. A direct `script.<name>` call only answers when the script ends, so it is never timed out.
    let toast = null, answered = false;
    const hass = this._hass;
    const slow = domain === "script" ? null : setTimeout(async () => {
      if (answered || !this.isConnected) return;
      const ping = typeof hass.callWS === "function" ? () => hass.callWS({ type: "ping" }) : null;
      if (ping) { const alive = await Promise.race([Promise.resolve().then(ping).then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), SF_PING_TIMEOUT))]); if (alive) return; }
      if (!answered) toast = sfToast(this, this.t("common.call_timeout"));
    }, SF_CALL_TIMEOUT);
    let sent; try { sent = Promise.resolve(hass.callService(domain, service, data)); } catch (e) { sent = Promise.reject(e); }
    sent.then(() => { answered = true; clearTimeout(slow); if (toast) toast.remove(); }, (err) => {
      answered = true; clearTimeout(slow);
      if (nudged && this._pend) { delete this._pend[nudged]; this._schedule(); }   // refused: back to the real value
      el.classList.add("fail");
      // the WebSocket library rejects an in-flight command with a bare number when the connection drops (3 = connection lost): say so, no detail
      const msg = err && typeof err.message === "string" ? err.message : typeof err === "string" ? err : "";
      el.title = msg || this.t("common.call_timeout");
      setTimeout(() => el.classList.remove("fail"), 2500);
      if (toast) toast.remove();
      if (msg) sfToast(this, this.t("common.call_failed"), msg); else sfToast(this, this.t("common.call_timeout"));
    });
  }
  // Attributes of a control button, to insert in a tag.
  call(service, data, confirm) {
    if (!/^[a-z0-9_]+\.[a-z0-9_]+$/i.test(String(service))) return "";   // malformed service (config): no active button
    let json; try { json = JSON.stringify(data || {}); } catch (e) { return ""; }   // circular or otherwise unserialisable data: no active button
    return `data-call="${this.esc(service)}" data-d="${this.esc(json)}"${confirm ? ` data-confirm="${this.esc(confirm)}"` : ""}`;
  }
  // − / + on a value: several quick presses add up. Home Assistant (or a cloud thermostat) publishes the new value a moment later, so a second press computed from
  // the published one would send the same number twice. The value asked for is kept, and shown, until it is reached (6 s at most, or until the call fails).
  // `v`: the value to start from (see pending), `d`: the signed step, `key`: the field of the service that carries the value.
  nudge(service, id, key, v, d, lo, hi) {
    const L = isFinite(Number(lo ?? NaN)) ? Number(lo) : null, H = isFinite(Number(hi ?? NaN)) ? Number(hi) : null;
    return `${this.call(service, { entity_id: id, [key]: this._step(v, d, L, H) })} data-nudge="${this.esc(JSON.stringify({ k: key, d, lo: L, hi: H }))}"`;
  }
  _step(v, d, lo, hi) {
    const dec = (x) => { const s = String(x); return /e/i.test(s) ? 6 : (s.split(".")[1] || "").length; };
    return Number(Math.max(lo ?? -Infinity, Math.min(hi ?? Infinity, v + d)).toFixed(Math.min(6, Math.max(dec(v), dec(d)))));   // 0.25 + 0.05 is 0.3, not 0.30000000000000004
  }
  pending(id, real) {
    const p = this._pend && this._pend[id];
    if (!p) return real;
    if (real === p.v || Date.now() > p.until) { delete this._pend[id]; return real; }
    return p.v;
  }
  _nudge(el, data) {
    if (!el.dataset.nudge || typeof data.entity_id !== "string") return "";
    const id = data.entity_id, N = JSON.parse(el.dataset.nudge), P = this._pend || (this._pend = {}), p = P[id];
    if (p && Date.now() < p.until) data[N.k] = this._step(p.v, N.d, N.lo, N.hi);
    P[id] = { v: data[N.k], until: Date.now() + 6000 };
    clearTimeout(this._pendT); this._pendT = setTimeout(() => this._schedule(), 6100);
    this._schedule(); return id;
  }
  // Toggle an entity according to its domain (script: run).
  toggleCall(id) {
    const svc = this._toggleSvc(id);
    if (!svc) return `data-e="${this.esc(id)}"`;   // nothing to toggle blindly: Home Assistant's own dialog
    // A lock, a valve, a garage door / gate / door (or a group holding one) are security matters: toggling them asks for a second press.
    return this.call(svc, { entity_id: id }, this._risky(id) ? this.t("editor.confirm") : "");
  }
  // The service that toggles an entity. Home Assistant has no `toggle` for a lock nor an alarm panel (homeassistant.toggle ignores them): a lock is locked or unlocked
  // according to its state; an alarm panel, or a lock that wants a code, has no safe one-tap action: "" = open its dialog.
  _toggleSvc(id) {
    const d = String(id || "").split(".")[0], s = this.st(id);
    if (d === "alarm_control_panel" || (d === "lock" && s && s.attributes && s.attributes.code_format)) return "";
    if (d === "lock") return s && s.state === "locked" ? "lock.unlock" : "lock.lock";
    if (d === "script" || d === "scene") return `${d}.turn_on`;
    if (d === "button" || d === "input_button") return `${d}.press`;
    return ["light", "switch", "fan", "input_boolean", "automation"].includes(d) ? `${d}.toggle` : "homeassistant.toggle";
  }
  // Does switching this entity open or close something that matters for security? A group (`entity_id` attribute) is as risky as its members.
  _risky(id, depth = 0) {
    const d = String(id || "").split(".")[0], s = this.st(id), m = s && s.attributes && s.attributes.entity_id;
    if (["lock", "alarm_control_panel", "valve"].includes(d) || (d === "cover" && this._riskyCover(id))) return true;
    return depth < 3 && Array.isArray(m) && m.slice(0, 200).some((x) => typeof x === "string" && x !== id && this._risky(x, depth + 1));
  }
  // Does this service call open or close something that matters for security? The target may be a list, a text with commas, "all", an area, a device or a label: when it
  // cannot be told which covers it moves, it is treated as risky. Stopping a cover never waits.
  _riskyCall(svc, data) {
    const [d, name = ""] = String(svc || "").toLowerCase().split("."), o = data && typeof data === "object" ? data : {};
    if (name === "stop_cover" || name === "stop_cover_tilt" || name === "stop_valve") return false;
    const ids = [o.entity_id].flat().flatMap((x) => (typeof x === "string" ? x.split(",") : [])).concat(o.entities && typeof o.entities === "object" ? Object.keys(o.entities) : []).map((x) => x.trim().toLowerCase()).filter(Boolean);   // `entities`: scene.apply
    if (["lock", "valve", "alarm_control_panel"].includes(d) || ids.some((i) => this._risky(i))) return true;
    const vague = !ids.length || ids.some((i) => !SF_EID.test(i)) || ["device_id", "area_id", "floor_id", "label_id"].some((k) => o[k] !== undefined && o[k] !== null && o[k] !== "" && !(Array.isArray(o[k]) && !o[k].length));
    return vague && (d === "cover" || (d === "homeassistant" && ["toggle", "turn_on", "turn_off"].includes(name)));
  }
  // The question to ask before a configured service call: the user's own text, ours when the call is risky, none otherwise.
  _ask(svc, data, own) { return own ? String(own) : this._riskyCall(svc, data) ? this.t("editor.confirm") : ""; }
  // A cover that is not a shutter, a blind, a curtain…: a garage door, a gate, a door (same rule as the automatic dashboard, src/31-strategy.js).
  _riskyCover(id) { const s = this.st(id); return !!s && !sfHomeCoverList(id, s.attributes && s.attributes.device_class, sfCoverWords(this._hass, id)); }
  // The name to show for an entity: see sfEntityName.
  entityName(id, fallback) { return sfEntityName(this._hass, id, fallback); }
  isOn(id) { const s = this.st(id); if (s && String(id).startsWith("climate.")) return !["off", "unavailable", "unknown"].includes(s.state); return !!s && ["on", "open", "home", "playing", "cleaning", "heat", "cool", "dry", "fan_only", "heat_cool"].includes(s.state); }
  // Power in W whatever the declared unit (some meters publish in kW).
  watts(id) {
    const n = this.num(id); if (n === null) return null;
    const raw = this.unit(id), u = raw.toLowerCase();
    if (raw === "mW") return n / 1000;   // milliwatt
    return u === "kw" ? n * 1000 : u === "mw" ? n * 1e6 : n;
  }
  // Energy in kWh, a duration in hours, an amount of memory or disk in GB: whatever the declared unit (an unknown one is taken as is).
  _in(id, table) { const n = this.num(id); if (n === null) return null; const f = sfOwn(table, this.unit(id).trim().toLowerCase()); return f === undefined ? n : n * f; }
  kwh(id) { const v = this._in(id, SF_UNIT_KWH); return v !== null && this.unit(id).trim() === "mWh" ? v / 1e9 : v; }
  // Temperature in °C, for the comparisons and the physics; the cards show the value in the unit of the house.
  toC(v, unit) { return v === null || v === undefined || !isFinite(v) ? null : /F/.test(unit) ? (v - 32) / 1.8 : /^K$/.test(String(unit).trim()) ? v - 273.15 : v; }
  tempC(id) { return this.toC(this.num(id), this.unit(id)); }
  // Is the house in °F? (Home Assistant's unit system)
  get homeF() { const u = this._hass && this._hass.config && this._hass.config.unit_system; return /F/.test(String((u && u.temperature) || "")); }
  // The currency sign when an entity does not say: the card's option, the one set in Home Assistant, the euro.
  money0() { const h = this._hass && this._hass.config, k = String((h && h.currency) || ""); return String(this._config.currency || sfOwn(SF_CURRENCY, k.toUpperCase()) || k || "€"); }
  // An amount or a price per kWh, in the main currency (25 ct/kWh = 0.25): { v, cur }. null: no usable value.
  money(id) { const n = this.num(id); if (n === null) return null; const u = sfMoneyUnit(this.unit(id)); return { v: n * u.k, cur: String(this._config.currency || u.cur || this.money0()) }; }
  // A price option: a number, a numeric text or an entity.
  priceOf(p) {
    if (typeof p === "number" || (typeof p === "string" && /^\d+([.,]\d+)?$/.test(p))) { const v = parseFloat(String(p).replace(",", ".")); return isFinite(v) ? { v, cur: this.money0() } : null; }
    return typeof p === "string" ? this.money(p) : null;
  }
  kw(w) { return w === null || w === undefined || !isFinite(w) ? "—" : Math.abs(w) >= 999.5 ? `${this.nf(w / 1000, 2)} kW` : `${Math.round(w)} W`; }
  icon(name, size = 20, color) { return `<ha-icon icon="${this.esc(name)}" style="--mdc-icon-size:${this.esc(size)}px${this.esc(color ? `;color:${color}` : "")}"></ha-icon>`; }
  // A dashboard path that is safe to open: same site only ("/lovelace/0"), never "//host", a scheme, a backslash or a space.
  navPath(x) {
    const p = x && x.navigation_path;
    return typeof p === "string" && p.length <= 200 && /^\/(?!\/)[A-Za-z0-9\-._~\/?=&%#:+@!$,;]*$/.test(p) ? p : "";
  }
  // `tap_action` / `hold_action` as Home Assistant writes them, `{ action: more-info | navigate | none | toggle | perform-action | call-service, … }`, or
  // as the short string of the first versions ("more-info", "navigate"). null: not set, the card's own default applies. An action this card does not
  // support is never replaced by the default one (a typo or a `url` action must not switch something on or off): it does nothing, and the console says so.
  _act(raw) {
    if (raw === undefined || raw === null || raw === "") return null;
    const o = typeof raw === "string" ? { action: raw } : raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return { name: typeof o.action === "string" ? o.action : "", o };
  }
  _badAction(what, raw) {
    const seen = (SfBase._warned = SfBase._warned || new Set());
    let key = ""; try { key = what + ":" + (typeof raw === "string" ? raw : JSON.stringify(raw)); } catch (e) { key = what; }
    if (seen.has(key) || seen.size > 50) return;
    seen.add(key); console.warn(`SF Cards: ${what} ${key.slice(what.length + 1, 120)} is not supported here (more-info, navigate, toggle, perform-action, none): nothing is done.`);
  }
  // Attribute of an item for a normal tap, when `tap_action` replaces the default one: the entity's page, a dashboard page, a toggle, a service call, or nothing.
  tapAttr(x, dflt) {
    const a = x && this._act(x.tap_action); if (!a) return dflt;
    const o = a.o, ent = typeof o.entity === "string" && SF_EID.test(o.entity) ? o.entity : x.entity;
    switch (a.name) {
      case "none": return "";
      case "more-info": if (ent && SF_EID.test(ent)) return `data-e="${this.esc(ent)}"`; break;
      case "navigate": {
        const p = this.navPath({ navigation_path: o.navigation_path ?? x.navigation_path });
        if (p) return `data-nav="${this.esc(p)}"`;
        // The short string `tap_action: navigate` with no valid `navigation_path` keeps its documented behaviour (the tile behaves as usual, README). The object
        // format is new and gets no fallback: a navigation that cannot happen does nothing, it never switches the entity.
        if (typeof x.tap_action === "string") return dflt;
        break;
      }
      case "toggle": if (x.entity) return this.toggleCall(x.entity); break;
      case "perform-action": case "call-service": {
        const svc = typeof o.perform_action === "string" ? o.perform_action : o.service, plain = (v) => v && typeof v === "object" && !Array.isArray(v);
        if ((o.data !== undefined && o.data !== null && !plain(o.data)) || (o.target !== undefined && o.target !== null && !plain(o.target))) break;   // `data` / `target` must be objects: nothing is sent
        const data = { ...(plain(o.data) ? o.data : {}), ...(plain(o.target) ? o.target : {}) };
        const conf = o.confirmation ? (o.confirmation && typeof o.confirmation === "object" && typeof o.confirmation.text === "string" && o.confirmation.text ? o.confirmation.text : this.t("editor.confirm")) : this._ask(svc, data);
        const c = typeof svc === "string" ? this.call(svc, data, conf) : ""; if (c) return c; break;
      }
    }
    this._badAction("tap_action", x.tap_action); return "";
  }
  // Attribute of an item that reacts to a long press: `more-info` opens the entity's page, `navigate` opens `navigation_path`, `none` does nothing.
  holdAttr(x) {
    const a = x && this._act(x.hold_action); if (!a || a.name === "none") return "";
    const o = a.o, ent = typeof o.entity === "string" && SF_EID.test(o.entity) ? o.entity : x.entity;
    if (a.name === "more-info" && ent && SF_EID.test(ent)) return `data-hold="${this.esc(ent)}"`;
    if (a.name === "navigate") { const p = this.navPath({ navigation_path: o.navigation_path ?? x.navigation_path }); if (p) return `data-hold-nav="${this.esc(p)}"`; }
    this._badAction("hold_action", x.hold_action); return "";
  }
  _navigate(path) {
    try { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); } catch (e) { /* no history: ignore */ }
  }
  // Long press (about half a second without moving), right click or the keyboard's context-menu key: open the entity's page, as Home Assistant's
  // own tiles do. The click that ends a long press must not also trigger the tile's normal action.
  _wireHold(el) {
    // Per-tile state (a re-render or another tile must not touch it); only the timer is card-wide so that disconnectedCallback can cancel it.
    const id = el.dataset.hold, nav = el.dataset.holdNav, stop = () => { clearTimeout(this._holdTimer); this._holdTimer = null; };
    let pressed = false, swallow = 0, held = 0, x0 = 0, y0 = 0;
    const open = () => { if (Date.now() - held < 800) return; held = Date.now(); if (nav) this._navigate(nav); else this._moreInfo(id); };
    el.addEventListener("pointerdown", (ev) => {
      if (ev.button > 0) return;   // primary button, finger or pen only
      stop(); swallow = 0; pressed = false; x0 = ev.clientX; y0 = ev.clientY;
      this._holdTimer = setTimeout(() => { this._holdTimer = null; pressed = true; open(); }, 500);
    });
    el.addEventListener("pointermove", (ev) => { if (this._holdTimer && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) stop(); });
    // The click that ends a long press arrives right after the release, however long the finger stayed down: arm the swallow at the release, not when the press fires.
    el.addEventListener("pointerup", () => { stop(); if (pressed) swallow = Date.now(); pressed = false; });
    el.addEventListener("pointercancel", () => { stop(); pressed = false; });
    el.addEventListener("pointerleave", stop);   // after the page opened (often under the pointer) a leave must not forget the long press
    el.addEventListener("click", (ev) => {   // only the click that ends this long press: a later keyboard Enter / Space must still toggle
      const fresh = swallow && Date.now() - swallow < 700; swallow = 0;
      if (fresh) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);
    el.addEventListener("contextmenu", (ev) => { ev.preventDefault(); open(); });
  }
  _moreInfo(entityId) {
    if (!entityId || entityId === "undefined" || entityId === "null") return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }
  // States sometimes come from external APIs (car manufacturers' clouds, Frigate…): every dynamic text
  // goes through esc() before being injected into the HTML.
  esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  st(id) { return id && this._hass && this._hass.states && Object.prototype.hasOwnProperty.call(this._hass.states, id) ? this._hass.states[id] : undefined; }
  ok(id) { const s = this.st(id); return !!s && !["unknown", "unavailable"].includes(s.state); }
  num(id) { return this.ok(id) ? sfParseNum(this.st(id).state, this.unit(id)) : null; }
  // The state as a person reads it: our own words when we have them (map: state -> text id), then Home Assistant's translation of the
  // state (it knows every integration's own states: "sweeping", "charging_completed"…), and the raw state only as a last resort.
  stateText(id, map) {
    const s = this.st(id); if (!s) return this.t("common.no_data");
    if (s.state === "unavailable") return this.t("common.unavailable");
    if (map && Object.prototype.hasOwnProperty.call(map, s.state)) return this.t(map[s.state]);
    let txt = "";
    try { txt = this._hass && typeof this._hass.formatEntityState === "function" ? String(this._hass.formatEntityState(s) || "") : ""; } catch (e) { txt = ""; }
    return txt || String(s.state);
  }
  unit(id) { const s = this.st(id), u = s && s.attributes.unit_of_measurement; return typeof u === "string" ? u : ""; }   // always a string, whatever an integration publishes
  // A list attribute or option: always an array (an integration may publish a string, a number or nothing).
  arr(v) { return Array.isArray(v) ? v : []; }
  // An attribute that should be a number: a finite number (or a numeric string), otherwise null. Never the raw value: it may be anything an integration publishes.
  numAttr(v) { if (typeof v === "string" && v.trim() === "") return null; const n = typeof v === "number" || typeof v === "string" ? Number(v) : NaN; return Number.isFinite(n) ? n : null; }
  // Number displayed according to the HA profile language (comma or point decimal), Latin digits, no thousands separator.
  nf(v, d = 0) {
    let n = Number(v); if (!isFinite(n)) return this.esc(v);   // not a number: shown as text, escaped (callers put the result straight into the HTML)
    if (Math.abs(n) < 0.5 * Math.pow(10, -(Math.min(20, Math.max(0, d | 0))))) n = 0;   // jamais « -0.00 »
    try {
      const nl = this._numLoc, cache = (SfBase._nf = SfBase._nf || {}), key = `${nl}|${d}`;
      const f = cache[key] || (cache[key] = new Intl.NumberFormat(nl, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }));
      const t = f.format(n).replace(/\u2212/g, "-").replace(/[\u200e\u200f\u061c]/g, "");
      return n < 0 && this.lang === "ar" ? `\u200e${t}` : t;   // in a right-to-left line the sign would go to the other side of the digits
    } catch (e) { return n.toFixed(Math.max(0, Math.min(20, d | 0))); }   // unknown Intl language or invalid decimals: simple fallback
  }
  fmt(id, digits = 0) {
    const n = this.num(id);
    if (n === null) return this.ok(id) ? this.esc(this.st(id).state) : "—";
    return `${this.nf(n, digits)}`;
  }
  // Theme: `theme: dark | light | auto` on the card, otherwise the CSS variable `--sf-theme` of the HA theme (set once for all cards), otherwise dark.
  _theme() { return this._look().theme; }
  // Which colours, and where they come from: 1. the card's own options, 2. the colours chosen for all the SF cards (src/05b-shared-theme.js), 3. the variables of the Home Assistant theme,
  // 4. dark and cyan. `theme` and `background` go together; the main colour is read on its own. Gives { source, mode, theme: "dark" | "light", palette | null, accent, hex }.
  _look() {
    const c = this._config || {}, sh = sfShared.value || {}, tag = sfCanon(this.localName), wall = tag === "sf-ns-card";
    let source = "default", mode = "", bg = "";
    if (c.theme) { source = "card"; mode = String(c.theme); bg = sfHex(c.background); }
    else if (sh.theme) { source = "shared"; mode = sh.theme; bg = sfHex(sh.background); }
    else { mode = this._cssOpt("--sf-theme"); if (mode) { source = "theme"; bg = mode === "custom" ? sfHex(this._cssOpt("--sf-background")) : ""; } }
    const own = String((tag === "sf-radiators-card" ? c.theme_accent : c.accent) || "").trim().toLowerCase(), all = own ? "" : sh.accent || "";   // the radiators card has its own `accent` (colour of the radiators)
    let accent = own || all || this._cssOpt("--sf-accent"), moved = false;
    if (mode === "ha") { bg = this._haColor(["--ha-card-background", "--card-background-color", "--primary-background-color"]); if (!accent) { accent = this._haColor(["--primary-color"]); moved = true; } }
    if (!sfHex(accent) && !SF_ACCENTS.includes(accent)) accent = "";
    if ((mode === "custom" || mode === "ha") && bg && !wall) { const palette = sfPalette(bg, accent); return { source, mode, theme: palette.theme, palette, accent, hex: "", all: !!all }; }
    const night = !(this._hass && this._hass.themes && this._hass.themes.darkMode === false), theme = mode === "light" || ((mode === "auto" || mode === "ha") && !night) ? "light" : "dark";
    // A main colour chosen for all the cards must stay readable on this one, whatever its background. One written on the card itself is used as is.
    let hex = sfHex(accent); if (hex && (all || moved)) hex = sfAccentOn(hex, wall ? "wall" : theme);
    return { source, mode, theme, palette: null, accent, hex, all: !!all };
  }
  // The style, from the same places and in the same order: { look: "neon" | "calm" | "glass", glass: "" | "frosted" | "balanced" | "clear" }. The wall tablet has no glass: nothing is behind it.
  _style() {
    const c = this._config || {}, sh = sfShared.value || {}, low = (v) => String(v || "").trim().toLowerCase();
    let look = low(c.look), glass = low(c.glass);
    if (!look) { if (sh.look) { look = sh.look; glass = glass || sh.glass; } else { look = this._cssOpt("--sf-look"); if (look === "glass") glass = glass || this._cssOpt("--sf-glass"); } }
    if (!SF_LOOKS.includes(look) || (look === "glass" && sfCanon(this.localName) === "sf-ns-card")) look = "neon";
    return { look, glass: look !== "glass" ? "" : SF_GLASS_LEVELS.includes(glass) ? glass : "balanced" };
  }
  // First of these theme variables that is a plain, opaque colour. A glass effect, a gradient or a picture is skipped: its real colour cannot be known.
  _haColor(names) { for (const n of names) { const h = sfCssHex(this._cssOpt(n)); if (h) return h; } return ""; }
  _sfShared() { this._lastHtml = null; this._key = null; this._schedule(); }   // the colours of all the cards have changed
  // A text option read from the HA theme (CSS variable on the card), cached per HA theme like `--sf-theme`.
  _cssOpt(name) {
    const read = () => { try { return getComputedStyle(this).getPropertyValue(name).trim().replace(/['"]/g, "").toLowerCase(); } catch (e) { return ""; } };
    if (!this.isConnected) return read();
    const key = sfThemeKey(this._hass);
    if (this._cssOK !== key) {
      const first = this._cssOK === undefined;
      this._cssOK = key; this._cssO = {};
      // HA applies the theme variables a moment after publishing the change: read once more, a little later.
      if (!first) setTimeout(() => { this._cssO = {}; this._lastHtml = null; this._schedule(); }, 300);
    }
    const o = this._cssO || (this._cssO = {});
    return name in o ? o[name] : (o[name] = read());
  }
  // Look and accent, as attributes / custom properties of the card itself (the markup does not change):
  //   look: calm            (or --sf-look in the HA theme)    no glow, brackets, scan lines
  //   look: glass, glass: frosted | balanced | clear   (or --sf-glass)    see-through card (src/05ab-glass.js)
  //   accent: amber | green | pink | red | #rrggbb   (or --sf-accent)    main colour of the card
  //   motion: off           (or --sf-motion)    no animation at all (the "reduce motion" setting of the device is followed anyway)
  // sf-radiators-card keeps its own historical `accent` option (colour of the radiators): only the theme variable applies to it.
  _applyLook() {
    const c = this._config || {};
    const S = this._style(), lk = S.look === "neon" ? "" : S.look;
    if ((this.getAttribute("look") || "") !== lk) { if (lk) this.setAttribute("look", lk); else this.removeAttribute("look"); }
    if ((this.getAttribute("glass") || "") !== S.glass) { if (S.glass) this.setAttribute("glass", S.glass); else this.removeAttribute("glass"); }
    const mo = c.motion === undefined || c.motion === null || c.motion === "" ? this._cssOpt("--sf-motion") : String(c.motion).toLowerCase(), still = ["off", "false", "none"].includes(String(mo)) ? "off" : "";
    if ((this.getAttribute("motion") || "") !== still) { if (still) this.setAttribute("motion", still); else this.removeAttribute("motion"); }
    const L = this._look(), pre = !L.palette && ["amber", "green", "pink", "red"].includes(L.accent) ? L.accent : "";
    if ((this.getAttribute("accent") || "") !== pre) { if (pre) this.setAttribute("accent", pre); else this.removeAttribute("accent"); }
    if (!!L.palette !== this.hasAttribute("colors")) this.toggleAttribute("colors", !!L.palette);
    const V = S.glass ? sfGlassVars(L, S.glass) : null, inside = !!V && getComputedStyle(this).getPropertyValue("--sf-in-glass").trim() === sfGlassKey(V, S.glass);
    if (inside !== this.hasAttribute("in-glass")) this.toggleAttribute("in-glass", inside);
    this._sfVars = sfPaint(this, V ? { vars: V } : L, this._sfVars);
  }
  // Language for numbers and dates: Latin digits everywhere, even with a language such as ar-SA.
  get locLatn() {
    if (this._ll !== this.loc) { this._ll = this.loc; try { this._llv = new Intl.Locale(this.loc, { numberingSystem: "latn" }).toString(); } catch (e) { this._llv = "en"; } }
    return this._llv;
  }
  // The user's profile in Home Assistant may ask for a number format or a clock that is not the one of the language.
  get _numLoc() { const f = this._hass && this._hass.locale && this._hass.locale.number_format; return sfOwn({ comma_decimal: "en", decimal_comma: "de", space_comma: "de", quote_decimal: "en", none: "en" }, f) || this.locLatn; }
  get h12() { const f = this._hass && this._hass.locale && this._hass.locale.time_format; return f === "12" ? true : f === "24" ? false : null; }   // null: as the language does
  // A date or a time in the user's language; with an hour in it, on the clock chosen in the profile.
  dt(t, o) {
    const x = o.hour && this.h12 !== null ? { ...o, hourCycle: this.h12 ? "h12" : "h23" } : o;
    return new Intl.DateTimeFormat(this.locLatn, x).format(t instanceof Date ? t : new Date(t));
  }
  // The big clocks: always "08:59", unless the profile asks for a 12-hour clock.
  clock(d) { return this.h12 ? this.dt(d, { hour: "numeric", minute: "2-digit" }) : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; }
  // A card rendered before being attached re-reads its theme as soon as it is (CSS variables do not exist outside the DOM).
  connectedCallback() { sfShared.join(this); this._cssOK = undefined; this._lastHtml = null; this._schedule(); this._watchSize(); }
  /*
   * Size awareness (layout that follows the room the user gives the card, not the screen): the card measures its OWN width and a card
   * that declares `layoutKey(width)` is re-rendered only when that key changes (e.g. the number of columns), never on every pixel.
   * Safe by construction: only the width is read (the height changes when the content changes, so it is ignored), and the key is a
   * small value that depends on the width alone, so a re-render cannot trigger another one.
   */
  _watchSize() {
    if (typeof ResizeObserver === "undefined" || this._sfRo) return;
    this._sfRo = new ResizeObserver((entries) => {
      const w = Math.round(entries[entries.length - 1].contentRect.width);
      if (!w || w === this._w) return;   // 0 = not laid out / hidden (a hidden tab): keep the last known width
      this._w = w;
      if (this.layoutKey) { const k = this.layoutKey(w); if (k !== this._lk) { this._lk = k; this._schedule(); } }
    });
    this._sfRo.observe(this);
  }
  // Width of the card in px. Before its first render the element has no shadow styles yet (display:inline, width 0): its parent's width is
  // then the best estimate (a card fills its cell), and the observer corrects it as soon as the real width is known.
  get width() {
    if (this._w) return this._w;
    const own = Math.round(this.getBoundingClientRect().width), par = this.parentElement;
    return own || (par ? Math.round(par.clientWidth) : 0) || 0;
  }
  // Columns for `n` equal items of at least `minW` px: as many as fit, then evened out so that the last row is never nearly empty
  // (5 items in a row of 4 become 3 + 2, not 4 + 1). Without a measured width, everything on one row.
  balance(n, minW, gap, w) {
    if (n <= 1) return 1;
    if (!(w > 0)) return n;
    const fit = Math.max(1, Math.floor((w + gap) / (minW + gap)));
    return fit >= n ? n : Math.ceil(n / Math.ceil(n / fit));
  }
  get lang() { return sfLang(this._hass); }
  // HA profile language, normalised ("en_US" → "en-US") and validated: a value rejected by the Intl APIs falls back to "en", never an exception.
  get loc() {
    const h = this._hass, raw = (h && ((h.locale && h.locale.language) || h.language)) || "en";
    if (this._locRaw !== raw) { this._locRaw = raw; try { this._locVal = Intl.getCanonicalLocales(String(raw).replace(/_/g, "-"))[0] || "en"; } catch (e) { this._locVal = "en"; } }
    return this._locVal;
  }
  t(key, vars) { const l = this.lang; sfI18nNeed(l, this); return sfTr(l, key, vars); }
  ago(id) {
    const s = this.st(id); if (!s) return "";
    const t0 = s.last_changed ? new Date(s.last_changed).getTime() : NaN; if (!Number.isFinite(t0)) return "";   // no usable time: say nothing rather than "NaN d ago"
    const m = Math.round((Date.now() - t0) / 60000);
    if (m < 1) return this.t("common.just_now"); if (m < 60) return this.t("common.n_min_ago", { n: m });
    const h = Math.round(m / 60); return h < 48 ? this.t("common.n_h_ago", { n: h }) : this.t("common.n_d_ago", { n: Math.round(h / 24) });
  }
  frame(title, sub, body, extraClass = "") {
    return `<div class="hud fill ${this.esc(extraClass)}"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      <div class="head"><span class="dot"></span>${title}<span class="sub">${sub || ""}</span></div>${body}</div>`;
  }
  // Timer of a button (e.g. towel dryer): { active, remaining (min) }. A refresh
  // every 20 s while a timer is running, otherwise the countdown would stay frozen between two state changes.
  timerInfo(id) {
    const t = id && this.st(id);
    if (!t || t.state !== "active") return { actif: false, reste: 0 };
    if (!this._ti && this.isConnected) this._ti = setInterval(() => this._schedule(), 20000);   // not for a detached card (nothing would ever clear it); connectedCallback re-renders and starts it
    const fin = Date.parse(t.attributes.finishes_at);
    return { actif: true, reste: isNaN(fin) ? null : Math.max(1, Math.ceil((fin - Date.now()) / 60000)) };
  }
  disconnectedCallback() {
    sfShared.leave(this);
    if (this._sfMq) sfPhoneStop(this);
    if (this._ti) { clearInterval(this._ti); this._ti = null; }
    if (this._sfRo) { this._sfRo.disconnect(); this._sfRo = null; }
    if (this._holdTimer) { clearTimeout(this._holdTimer); this._holdTimer = null; }
    if (this._pendT) { clearTimeout(this._pendT); this._pendT = null; }
  }
  getCardSize() { return 4; }
  // Sections view: HA's own defaults (full width of one section column, height from the content) plus a minimum width so the card cannot
  // be dragged to an unusable size. Cards with their own needs override it.
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 4 }; }
}

