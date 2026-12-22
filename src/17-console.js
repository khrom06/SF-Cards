/* ================================================================= CONSOLE */
/*
 * Generic command console, by groups.
 *
 * type: custom:sf-console-card
 * title: "Console"
 * groups:
 *   - title: Lights
 *     items:
 *       - { kind: toggle, entity: light.x, label: "Living room", icon: mdi:lightbulb, hold_action: more-info }   # hold_action: more-info (entity's page) or navigate (+ navigation_path: /lovelace/0); tap_action: more-info | navigate, or Home Assistant's object format ({ action: more-info | navigate | toggle | perform-action | none }); an unsupported action does nothing (never toggles) and warns in the console; dimmer: hold_action only
 *       #   off_if_unavailable: true   (toggle, christmas, dimmer) shows "off" instead of "no data" when the entity is unavailable, e.g. a bulb cut at the wall switch
 *       - { kind: christmas, entity: switch.tree, label: Lights }       # a toggle whose tile blinks like a string of fairy lights while it is on (visual only)
 *       - { kind: action, label: Dimmed, icon: mdi:..., service: scene.turn_on, data: {...}, confirm: "Sure?" }
 *       - { kind: cover, entity: cover.x, label: Volets }
 *       - { kind: vacuum, entity: vacuum.x, battery: sensor.x, label: Robot }
 *       - { kind: select, entity: input_select.x, label: ... }
 *       - { kind: dimmer, entity: light.x, label: Living room }     # toggle + brightness ±10 %
 *       - { kind: sensor, entity: sensor.x, label: ..., icon: ..., digits: 0 }
 */
class SfConsoleCard extends SfBase {
  defaults() { return { groups: [] }; }
  css() {
    return `
      .groups { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:14px; }
      .grp h4 { margin:0 0 8px; font-family:Orbitron,sans-serif; font-weight:500; font-size:12px; letter-spacing:.12em;
        color:${SF_C.cyan}; display:flex; align-items:center; gap:6px; }
      .grp h4::after { content:""; flex:1; height:1px; background:linear-gradient(90deg, rgb(var(--sf-cyan-rgb) / .35), transparent); }
      .items { display:grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap:8px; }
      .it { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:10px;
        border-radius:10px; border:1px solid rgb(var(--sf-cyan-rgb) / .16); background:rgb(var(--sf-cyan-rgb) / .035); min-height:62px; }
      .it[data-hold], .it [data-hold], .it[data-hold-nav], .it [data-hold-nav] { -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; }   /* a long press must not start a text selection */
      .it .nm { font-size:12px; color:${SF_C.text}; line-height:1.2; }
      .it .sv { font-size:12px; color:${SF_C.dim}; }
      .it.on { border-color:var(--ac, ${SF_C.amber}); background: linear-gradient(160deg, color-mix(in srgb, var(--ac, ${SF_C.amber}) 22%, transparent), transparent);
        box-shadow: 0 0 14px -4px var(--ac, ${SF_C.amber}); }
      .it.on ha-icon { color:var(--ac, ${SF_C.amber}); filter: drop-shadow(0 0 4px var(--ac, ${SF_C.amber})); }
      .it.xmas { overflow:hidden; animation: xmasGlow 4.8s linear infinite; }
      .it.xmas::before, .it.xmas::after { content:""; position:absolute; left:0; right:0; height:8px; pointer-events:none; background-repeat:repeat-x; background-size:48px 8px; }
      .it.xmas::before { top:1px; animation: xmasA 1.6s ease-in-out infinite;
        background-image: radial-gradient(circle at 6px 4px, var(--sf-red) 0 2.5px, transparent 3.5px), radial-gradient(circle at 30px 4px, var(--sf-cyan) 0 2.5px, transparent 3.5px); }
      .it.xmas::after { bottom:1px; animation: xmasB 1.6s ease-in-out infinite;
        background-image: radial-gradient(circle at 18px 4px, var(--sf-green) 0 2.5px, transparent 3.5px), radial-gradient(circle at 42px 4px, var(--sf-amber) 0 2.5px, transparent 3.5px); }
      @keyframes xmasA { 0%,100% { opacity:1; } 50% { opacity:.2; } }
      @keyframes xmasB { 0%,100% { opacity:.2; } 50% { opacity:1; } }
      @keyframes xmasGlow { 0%,100% { box-shadow:0 0 14px -2px var(--sf-red); } 25% { box-shadow:0 0 14px -2px var(--sf-amber); } 50% { box-shadow:0 0 14px -2px var(--sf-green); } 75% { box-shadow:0 0 14px -2px var(--sf-cyan); } }
      .it.dead { opacity:.72; border-style:dashed; }   /* no data is an information: it stays readable */
      :host([theme="light"]) .it.dead { opacity:.8; }
      .wide { grid-column: 1 / -1; min-height:0; }
      .row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
      .row .grow { flex:1; min-width:64px; }
      .big { font-family:Orbitron,sans-serif; font-size:18px; color:var(--sf-strong); }`;
  }
  _item(x) {
    const s = this.st(x.entity);
    // off_if_unavailable (toggle / christmas / dimmer): an entity with no state counts as switched off (mains-cut Zigbee bulb) instead of showing dimmed "no data".
    const dead = x.entity && !this.ok(x.entity) && !(x.off_if_unavailable === true && ["toggle", "christmas", "dimmer"].includes(x.kind));
    const ic = (n) => this.icon(x.icon || n, 20);
    switch (x.kind) {
      case "toggle": case "christmas": {
        const on = this.isOn(x.entity);
        // "christmas": the same toggle, with fairy lights blinking around the tile while it is on (visual only, nothing extra is sent to the device).
        const xmas = x.kind === "christmas" && on && !dead;
        return `<div class="it ${this.esc((on ? "on" : "") + (xmas ? " xmas" : ""))} ${this.esc(dead ? "dead" : "")}" style="${this.esc(x.color ? `--ac:${x.color}` : "")}" ${this.tapAttr(x, this.toggleCall(x.entity))} ${this.holdAttr(x)}>
          ${ic(x.kind === "christmas" ? "mdi:string-lights" : "mdi:toggle-switch")}<span class="nm">${this.esc(x.label)}</span><span class="sv">${dead ? this.t("common.no_data") : /^(lock|cover|valve)\./.test(x.entity) ? this.esc(this.stateText(x.entity, { locked: "common.locked", unlocked: "common.unlocked", open: "common.open_2", closed: "common.closed_2" })) : on ? this.t("console.on") : this.t("console.off")}</span></div>`;
      }
      case "action":
        return `<div class="it ${this.esc(dead ? "dead" : "")}" style="${this.esc(x.color ? `--ac:${x.color}` : "")}" ${this.call(x.service, x.data, this._ask(x.service, x.data, x.confirm))}>
          ${ic("mdi:play")}<span class="nm">${this.esc(x.label)}</span>${x.sub ? `<span class="sv">${this.esc(x.sub)}</span>` : ""}</div>`;
      case "sensor": {
        const v = this.num(x.entity);
        return `<div class="it click ${this.esc(dead ? "dead" : "")}" data-e="${this.esc(x.entity)}">${ic("mdi:gauge")}<span class="nm">${this.esc(x.label)}</span>
          <span class="big" style="font-size:14px">${v === null ? (s && this.ok(x.entity) ? this.esc(s.state) : "—") : this.nf(v, x.digits ?? 0)}<span class="sv"> ${this.esc(x.unit ?? this.unit(x.entity))}</span></span></div>`;
      }
      case "cover": {
        const pos = s ? this.numAttr(s.attributes.current_position) : null;   // an attribute is whatever the integration publishes: only a finite number is shown
        const txt = !s ? "—" : Object.assign(Object.create(null), { open: this.t("common.open"), closed: this.t("common.closed"), opening: this.t("console.opening"), closing: this.t("console.closing") })[s.state] || this.esc(s.state);
        const cf = this._riskyCover(x.entity) ? this.t("editor.confirm") : "";   // a garage door / gate / door: open and close ask for a second press
        return `<div class="it wide"><div class="row"><span class="click" data-e="${this.esc(x.entity)}">${ic("mdi:window-shutter")}</span>
          <div class="grow"><div class="nm">${this.esc(x.label)}</div><div class="sv">${txt}${pos !== null ? ` · ${this.nf(pos)} %` : ""}</div></div>
          <span class="btn" title="${this.esc(this.t("room.cover_open"))}" ${this.call("cover.open_cover", { entity_id: x.entity }, cf)}>${this.icon("mdi:arrow-up", 16)}</span>
          <span class="btn" title="${this.esc(this.t("room.cover_stop"))}" ${this.call("cover.stop_cover", { entity_id: x.entity })}>${this.icon("mdi:stop", 16)}</span>
          <span class="btn" title="${this.esc(this.t("room.cover_close"))}" ${this.call("cover.close_cover", { entity_id: x.entity }, cf)}>${this.icon("mdi:arrow-down", 16)}</span></div></div>`;
      }
      case "vacuum": {
        const st = s ? s.state : "unavailable";
        const txt = this.esc(s ? this.stateText(x.entity, { docked: "console.docked", cleaning: "console.cleaning", returning: "console.returning", paused: "console.paused", idle: "common.waiting", error: "console.error" }) : this.t("common.unavailable"));
        const bat = this.num(x.battery);
        return `<div class="it wide ${this.esc(st === "cleaning" ? "on" : "")}" style="--ac:${SF_C.green}"><div class="row">
          <span class="click" data-e="${this.esc(x.entity)}">${ic("mdi:robot-vacuum")}</span>
          <div class="grow"><div class="nm">${this.esc(x.label || this.entityName(x.entity))}</div><div class="sv" style="${this.esc(st === "error" ? `color:${SF_C.red}` : "")}">${txt}${bat !== null ? ` · ${Math.round(bat)} %` : ""}</div></div>
          ${st === "cleaning" ? `<span class="btn" title="${this.esc(this.t("robots.pause"))}" ${this.call("vacuum.pause", { entity_id: x.entity })}>${this.icon("mdi:pause", 16)}</span>`
            : `<span class="btn" title="${this.esc(this.t("robots.start"))}" ${this.call("vacuum.start", { entity_id: x.entity })}>${this.icon("mdi:play", 16)}</span>`}
          <span class="btn" title="${this.esc(this.t("robots.return"))}" ${this.call("vacuum.return_to_base", { entity_id: x.entity })}>${this.icon("mdi:home-import-outline", 16)}</span></div>
          ${(x.shortcuts || []).length ? `<div class="row" style="margin-top:6px">${x.shortcuts.filter((b) => this.st(b.entity) && this.st(b.entity).state !== "unavailable").map((b) =>
            `<span class="btn" ${this.call("button.press", { entity_id: b.entity })}>${this.icon(b.icon || "mdi:map-marker-path", 14)}${this.esc(b.label)}</span>`).join("")}</div>` : ""}</div>`;
      }
      case "dimmer": {
        // Bulb: toggle + brightness change in 10 % steps (colour / temperature: the entity's page).
        const on = this.isOn(x.entity), b = s && s.attributes.brightness;
        const pct = on && typeof b === "number" ? Math.round(b / 2.55) : null;
        const step = (d) => this.call("light.turn_on", { entity_id: x.entity, brightness_step_pct: d });
        return `<div class="it wide ${this.esc(on ? "on" : "")} ${this.esc(dead ? "dead" : "")}" style="${this.esc(x.color ? `--ac:${x.color}` : "")}"><div class="row">
          <span ${this.toggleCall(x.entity)} ${this.holdAttr(x)}>${ic("mdi:lightbulb")}</span>
          <div class="grow click" data-e="${this.esc(x.entity)}"><div class="nm">${this.esc(x.label)}</div><div class="sv">${dead ? this.t("common.no_data") : on ? (pct === null ? this.t("console.on") : pct + " %") : this.t("console.off")}</div></div>
          <span class="btn" ${dead ? "" : step(-10)}>−</span><span class="btn" ${dead ? "" : step(10)}>+</span></div></div>`;
      }
      case "stepper": {
        // input_number: increment/decrement; number: set_value bounded to the declared step.
        const n0 = this.num(x.entity), a = (s && s.attributes) || {}, step = Number(a.step) || 1;
        const dom = (x.entity || "").split(".")[0], v = n0 === null ? null : this.pending(x.entity, n0);
        const go = (dir) => dom === "input_number"
          ? this.call(`input_number.${dir > 0 ? "increment" : "decrement"}`, { entity_id: x.entity })
          : this.nudge("number.set_value", x.entity, "value", v ?? 0, dir * step, a.min, a.max);
        return `<div class="it wide ${this.esc(dead ? "dead" : "")}"><div class="row"><span class="click" data-e="${this.esc(x.entity)}">${ic("mdi:tune-vertical")}</span>
          <div class="grow"><div class="nm">${this.esc(x.label)}</div></div>
          <span class="btn" ${v === null ? "" : go(-1)}>−</span>
          <span class="big click" data-e="${this.esc(x.entity)}" style="min-width:52px;text-align:center;font-size:15px">${v === null ? "—" : this.nf(v, x.digits ?? (step < 1 ? Math.min(3, (String(step).split(".")[1] || "0").length) : 0))}<span class="sv"> ${this.esc(x.unit ?? this.unit(x.entity))}</span></span>
          <span class="btn" ${v === null ? "" : go(1)}>+</span></div></div>`;
      }
      case "select": {
        const opts = this.arr(s && s.attributes.options);
        return `<div class="it wide"><div class="nm">${this.esc(x.label)}</div><div class="seg">${opts.map((o) =>
          `<span class="btn ${this.esc(s.state === o ? "on" : "")}" ${this.call(`${x.entity.split(".")[0]}.select_option`, { entity_id: x.entity, option: o })}>${this.esc((x.labels && Object.prototype.hasOwnProperty.call(x.labels, o) && x.labels[o]) || o)}</span>`).join("")}</div></div>`;
      }
      default: return "";
    }
  }
  render() {
    const c = this._config;
    const body = c.groups.map((g) => `<div class="grp" style="${this.esc(g.span ? `grid-column:span ${g.span}` : "")}"><h4>${g.icon ? this.icon(g.icon, 14) : ""}${this.esc(g.title)}</h4>
      <div class="items">${this.arr(g.items).filter((x) => x && typeof x === "object").map((x) => this._item(x)).join("")}</div></div>`).join("");
    return this.frame(this.esc(c.title || this.t("console.controls")), c.subtitle ? this.esc(c.subtitle) : "", `<div class="groups">${body}</div>`);
  }
  getCardSize() { return 6; }
}

