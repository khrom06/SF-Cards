/* ================================================================== CLIMAT */
/*
 * Controlled rooms: the target is an input_number (or a number entity); without `target`, the thermostat's own setpoint,
 * the room switch calls `switch_script` if defined (regulation + A/C), otherwise climate.turn_on / turn_off.
 *
 * type: custom:sf-climate-card
 * mode: input_select.house_mode
 * min: 15   max: 30                      # dial range, in the unit of the house (default 60-86 in °F)
 * switch_script: script.my_room_toggle   # optional; without it, the on/off button calls climate.turn_on / turn_off
 * rooms: [{ name, icon, climate, temp, hum, target, regul, window }]
 * extras: [{ label, entity, icon, timer?, stop? }]   # switches/scripts under the rooms; timer = displayed timer, stop = entities turned off by a press
 */
const SF_HVAC = Object.assign(Object.create(null), {
  heat: ["Chauffe", "var(--sf-heat)", "mdi:fire"], cool: ["Refroidit", "var(--sf-cool)", "mdi:snowflake"],
  dry: ["Déshumidifie", "var(--sf-dry)", "mdi:water-percent"], fan_only: ["Ventile", "var(--sf-fan)", "mdi:fan"],
  heat_cool: ["Auto", "var(--sf-auto)", "mdi:autorenew"], off: ["Éteint", SF_C.grey, "mdi:power"],
});
class SfClimateCard extends SfBase {
  defaults() { return { rooms: [], extras: [], switch_script: "", min: 15, max: 30 }; }
  css() {
    return `
      /* House modes: equal columns, the count chosen from the real width (see _geo) so the rows are even, never "5 + 1". */
      .modes { display:grid; grid-template-columns:repeat(var(--mc, 6), minmax(0, 1fr)); gap:6px; margin-bottom:14px; }
      .modes .ml { grid-column:1 / -1; }
      .modes .btn { min-width:0; white-space:nowrap; }
      .modes .tx { overflow:hidden; text-overflow:ellipsis; }
      .modes.io .tx { display:none; }
      /* Rooms: balanced columns (5 rooms = 3 + 2), equal row heights, and they share any extra height the cell gives the card. */
      .rooms { display:grid; grid-template-columns:repeat(var(--rc, 1), minmax(0, 1fr)); grid-auto-rows:minmax(min-content, 1fr); gap:12px; }
      .room { position:relative; padding:12px 12px 10px; border-radius:12px; overflow:hidden; display:flex; flex-direction:column;
        background: linear-gradient(165deg, color-mix(in srgb, var(--hc) 16%, transparent), rgb(var(--sf-bg-rgb) / .6));
        border:1px solid color-mix(in srgb, var(--hc) 45%, transparent); }
      .room.active { animation: glow 2.4s ease-in-out infinite; }
      @keyframes glow { 50% { box-shadow: 0 0 22px -4px var(--hc), inset 0 0 18px -8px var(--hc); } }
      .rh { display:flex; align-items:center; gap:6px; min-height:28px; font-family:Orbitron,sans-serif; font-size:12px; letter-spacing:.072em; text-transform:uppercase; }
      .rh .fl { margin-left:auto; display:flex; gap:6px; align-items:center; }
      .rh .pw { padding:4px 6px; border-radius:50%; }
      .rh ha-icon, .rh .fl { flex-shrink:0; }
      .dial { position:relative; width:100%; max-width:190px; margin:auto; padding-top:4px; }
      .dial svg { width:100%; display:block; }
      .dial .t { position:absolute; left:0; right:0; top:38%; text-align:center; }
      .dial .t b { font-family:Orbitron,sans-serif; font-size:30px; color:var(--sf-strong); text-shadow:0 0 10px var(--hc); }
      .dial .t small { display:block; font-size:12px; color:${SF_C.dim}; margin-top:2px; letter-spacing:.048em; }
      .ctl { flex:none; display:grid; grid-template-columns: 40px 1fr 40px; gap:6px; margin-top:4px; align-items:center; }
      .ctl .btn { padding:4px 0; min-height:30px; }
      .ctl .btn.dis { opacity:.35; cursor:not-allowed; pointer-events:none; }   /* the number it changes does not exist: nothing to press */
      @media (pointer: coarse) { .ctl { grid-template-columns: 44px 1fr 44px; } .ctl .btn { min-height:44px; }
        .rh .tp { display:inline-grid; place-items:center; box-sizing:content-box; padding:16px; margin:-16px; } }   /* the small icons of the room header: a 44 px target, the same room on the screen */
      .ctl .tg { text-align:center; font-family:Orbitron,sans-serif; font-size:15px; color:var(--sf-strong); }
      .ctl .tg small { display:block; font-family:'B612 Mono',monospace; font-size:12px; letter-spacing:.12em; color:${SF_C.dim}; }
      .pw.on { color:var(--hc); border-color:var(--hc); box-shadow:0 0 10px -2px var(--hc); }
      .extras { flex:none; display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; padding-top:12px; border-top:1px dashed rgb(var(--sf-cyan-rgb) / .18); }`;
  }
  // Layout that follows the width the card is given: columns for the house modes and for the rooms (balanced rows), icon-only modes when
  // very narrow. Depends on the width and the configuration only, so it can never feed back into the size it reads.
  _geo(w) {
    const c = this._config, m = this.st(c.mode), opts = m ? this.arr(m.attributes.options) : [];
    const inner = (w || this.width) - 38;   // minus the frame padding and border
    const longest = opts.reduce((a, o) => Math.max(a, String(o).replace(/^[^\p{L}]+/u, "").length), 0);
    const io = inner > 0 && inner < 240 && opts.length > 0;
    // Width one mode button really needs (icon + text + padding); columns are chosen so that it fits, evened out. When even two columns
    // would not fit (long labels on a phone) two columns still win over a tall single column: the longest label is shortened with "…".
    const need = Math.round(Math.min(220, Math.max(84, longest * 7.4 + 50)));
    let mc = this.balance(opts.length, io ? 44 : need, 6, inner);
    if (!io && mc === 1 && opts.length > 1 && inner >= 200) mc = 2;
    return { io, mc, rc: this.balance(c.rooms.length, 150, 12, inner) };
  }
  layoutKey(w) { const g = this._geo(w); return `${g.mc}|${g.rc}|${g.io}`; }
  _arc(cx, cy, r, a0, a1) {
    const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }
  // The dial's range: `min` / `max` as written; otherwise 15-30 °C, or 60-86 °F in a house in °F.
  _range() {
    const c = this._config, raw = this._sfRaw || {}, set = (k) => raw[k] !== undefined && raw[k] !== null && raw[k] !== "";
    if (!this.homeF) return [c.min, c.max];
    const lo = set("min") && isFinite(Number(raw.min)) ? Number(raw.min) : 60, hi = set("max") && Number(raw.max) > lo ? Number(raw.max) : Math.max(86, lo + 10);
    return set("min") && set("max") ? [c.min, c.max] : [lo, hi];
  }
  // The setpoint of a room: { v, txt, id, dec, inc }. `target` (an input_number, or a number entity) when there is one; otherwise the thermostat's own temperature.
  _setpoint(r, cl, dead) {
    const txt = (v) => (v === null ? "—" : `${this.nf(v, 1)}°`), out = (v, id, dec, inc, t) => ({ v, id, dec, inc, txt: t || txt(v) });
    if (r.target) {
      const s = this.st(r.target), n = this.num(r.target), dom = String(r.target).split(".")[0], a = (s && s.attributes) || {};
      if (dom !== "number") return s ? out(n, r.target, this.call("input_number.decrement", { entity_id: r.target }), this.call("input_number.increment", { entity_id: r.target })) : out(null, r.target, "", "");
      const v = n === null ? null : this.pending(r.target, n), step = this.numAttr(a.step) || 1, go = (d) => (v === null ? "" : this.nudge("number.set_value", r.target, "value", v, d, a.min, a.max));
      return out(v, r.target, go(-step), go(step));
    }
    const a = (cl && cl.attributes) || {}, n = dead ? null : this.numAttr(a.temperature), lo = dead ? null : this.numAttr(a.target_temp_low), hi = dead ? null : this.numAttr(a.target_temp_high);
    if (n === null) return out(null, r.climate, "", "", lo !== null && hi !== null ? `${txt(lo)}–${txt(hi)}` : "");   // heat / cool with two setpoints: shown, set in Home Assistant's dialog
    const v = this.pending(r.climate, n), step = this.numAttr(a.target_temp_step) || (this.homeF ? 1 : 0.5), go = (d) => this.nudge("climate.set_temperature", r.climate, "temperature", v, d, a.min_temp, a.max_temp);
    return out(v, r.climate, go(-step), go(step));
  }
  _room(r) {
    const c = this._config, cl = this.st(r.climate), dead = !this.ok(r.climate), [mn, mx] = this._range();
    const mode = cl ? cl.state : "off";
    const [mTxt0, hc, mIco] = SF_HVAC[mode] || [this.esc(cl && dead ? this.t("common.no_data") : mode), SF_C.cyan, "mdi:thermostat"];   // "unavailable" / "unknown" are not shown as a mode
    const mTxt = SF_HVAC[mode] ? this.t(mTxt0) : mTxt0;
    const action = cl && cl.attributes.hvac_action;
    const active = ["heating", "cooling", "drying", "fan"].includes(action);
    const t = this.num(r.temp) ?? (cl ? this.numAttr(cl.attributes.current_temperature) : null);
    const S = this._setpoint(r, cl, dead), tgt = S.v;
    const hum = this.num(r.hum);
    const A0 = 135, A1 = 405, span = A1 - A0;
    const ang = (v) => A0 + (Math.max(mn, Math.min(mx, v)) - mn) / (mx - mn) * span;
    const p = (a, rad) => [60 + rad * Math.cos((a * Math.PI) / 180), 60 + rad * Math.sin((a * Math.PI) / 180)];
    let marks = "";
    for (let v = mn; v <= mx; v += 1) {
      const a = ang(v), [x0, y0] = p(a, 47), [x1, y1] = p(a, v % 5 === 0 ? 41 : 44);
      marks += `<line x1="${this.esc(x0)}" y1="${this.esc(y0)}" x2="${this.esc(x1)}" y2="${this.esc(y1)}" stroke="rgb(var(--sf-fg-rgb) / ${this.esc(v % 5 === 0 ? .35 : .12)})" stroke-width="1"/>`;
    }
    let tg = "";
    if (tgt !== null) { const a = ang(tgt), [x, y] = p(a, 53); tg = `<circle cx="${this.esc(x)}" cy="${this.esc(y)}" r="3.2" fill="${SF_C.cyan}" style="filter:drop-shadow(0 0 3px ${SF_C.cyan})"/>`; }
    const win = r.window && this.st(r.window) && this.st(r.window).state === "on";
    const auto = r.regul && this.isOn(r.regul);
    const on = mode !== "off" && !dead;
    return `<div class="room ${this.esc(active ? "active" : "")}" style="--hc:${this.esc(hc)}">
      <div class="rh">${this.icon(r.icon || "mdi:home", 16, hc)}<span>${this.esc(r.name)}</span>
        <span class="fl">${win ? `<span class="click tp" data-e="${this.esc(r.window)}" title="${this.esc(this.t("climate.window_open"))}">${this.icon("mdi:window-open-variant", 16, SF_C.amber)}</span>` : ""}
        ${r.regul ? `<span class="click tp" data-e="${this.esc(r.regul)}" title="${this.esc(this.t("climate.auto_regulation"))}">${this.icon(auto ? "mdi:robot" : "mdi:robot-off", 16, auto ? SF_C.green : SF_C.grey)}</span>` : ""}
        <span class="btn pw ${this.esc(on ? "on" : "")}" title="${this.esc(this.t("climate.turn_the_room_on_off"))}" ${dead && cl ? 'aria-disabled="true"' : c.switch_script ? this.call(c.switch_script, { regulation: r.regul, climat: r.climate }) : this.call(on ? "climate.turn_off" : "climate.turn_on", { entity_id: r.climate })}>${this.icon("mdi:power", 15)}</span></span></div>
      <div class="dial click" data-e="${this.esc(r.climate)}">
        <svg viewBox="0 0 120 112">${marks}
          <path d="${this.esc(this._arc(60, 60, 50, A0, A1))}" fill="none" stroke="rgb(var(--sf-fg-rgb) / .07)" stroke-width="6" stroke-linecap="round"/>
          ${t !== null ? `<path d="${this.esc(this._arc(60, 60, 50, A0, Math.max(A0 + 1, ang(t))))}" fill="none" stroke="${this.esc(hc)}" stroke-width="6" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${this.esc(hc)})"/>` : ""}
          ${tg}</svg>
        <div class="t"><b>${t === null ? "—" : this.nf(Number(t), 1)}°</b>
          <small>${this.icon(mIco, 11, hc)} ${dead || mode === "off" || active ? mTxt : this.t("common.idle_2")}${hum !== null ? ` · ${Math.round(hum)} %` : ""}</small></div>
      </div>
      <div class="ctl">
        <span class="btn${S.dec ? "" : " dis"}" ${S.dec || 'aria-disabled="true"'}>−</span>
        <div class="tg click" data-e="${this.esc(S.id)}"><small>${this.t("common.target")}</small>${S.txt}</div>
        <span class="btn${S.inc ? "" : " dis"}" ${S.inc || 'aria-disabled="true"'}>+</span>
      </div></div>`;
  }
  render() {
    const c = this._config, m = this.st(c.mode);
    const ICO = [[/^(clim|cool|fr[ií]o|k[üu]hl)/i, "mdi:snowflake"], [/^(d[ée]shu|dehum|dry|des|entf)/i, "mdi:water-percent"], [/^(ventil|fan|l[üu]ft)/i, "mdi:fan"], [/^(chauff|heat|calef|calor|heiz)/i, "mdi:fire"], [/^(libre|free|manual|frei)/i, "mdi:hand-back-right"], [/^(absent|away|ausente|abwesend)/i, "mdi:home-export-outline"]];
    const modes = m ? this.arr(m.attributes.options).map((o) => {
      const txt = o.replace(/^[^\p{L}]+/u, "");
      const ic = (ICO.find(([k]) => k.test(txt)) || [0, "mdi:circle-small"])[1];
      return `<span class="btn ${this.esc(m.state === o ? "on" : "")}" title="${this.esc(txt)}" ${this.call("input_select.select_option", { entity_id: c.mode, option: o })}>${this.icon(ic, 15)}<span class="tx">${this.esc(txt)}</span></span>`;
    }).join("") : "";
    const geo = this._geo();
    const temps = c.rooms.map((r) => this.num(r.temp)).filter((x) => x !== null);
    const avg = temps.length ? this.nf(temps.reduce((a, b) => a + b, 0) / temps.length, 1) : null;
    const extras = c.extras.map((x) => {
      const tm = this.timerInfo(x.timer), act = tm.actif && x.stop ? this.call("homeassistant.turn_off", { entity_id: x.stop }, this.t("common.stop")) : this.toggleCall(x.entity);
      return `<span class="btn ${this.esc(tm.actif || this.isOn(x.entity) ? "on" : "")}" ${act}>${this.icon(x.icon || "mdi:toggle-switch", 15)}${this.esc(x.label)}${tm.actif && tm.reste ? ` · ${tm.reste} min` : ""}</span>`;
    }).join("");
    return this.frame(this.t("climate.climate"), avg === null ? "" : this.t("climate.t_average", { t: avg }), `
      ${modes ? `<div class="seg modes ${this.esc(geo.io ? "io" : "")}" style="--mc:${this.esc(geo.mc)}"><span class="lbl ml">${this.t("common.house_mode")}</span>${modes}</div>` : ""}
      <div class="rooms grow" style="--rc:${this.esc(geo.rc)}">${c.rooms.map((r) => this._room(r)).join("")}</div>
      ${extras ? `<div class="extras">${extras}</div>` : ""}`);
  }
  getCardSize() { return 8; }
  // Sections view: this card may take half a section or more, and fills the height of its cell.
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 5 }; }
}

