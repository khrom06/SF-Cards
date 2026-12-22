/* =============================================================== CONSIGNES */
/*
 * Setpoint matrix: one row per room, one column per program.
 *
 * type: custom:sf-setpoints-card
 * columns: [{ label, color }]
 * rows: [{ name, icon, entities: [input_number.x, ...] }]   # in column order
 * Touching a value opens an editor (slider, − / +, bounds and step of the input_number) with a scope: this value, the whole program (column) or the whole room (row).
 * times: [{ label, entity: input_datetime.x }]   # optional, under the matrix: the time of day each program starts (time picker)
 */
class SfSetpointsCard extends SfBase {
  defaults() { return { columns: [], rows: [] }; }
  css() {
    return `
      table { width:100%; border-collapse:separate; border-spacing:0 6px; }
      th { font-family:Orbitron,sans-serif; font-weight:500; font-size:12px; letter-spacing:.096em; text-align:center; padding:4px; }
      td { padding:6px 4px; background:rgb(var(--sf-cyan-rgb) / .03); border-top:1px solid rgb(var(--sf-cyan-rgb) / .1); border-bottom:1px solid rgb(var(--sf-cyan-rgb) / .1); }
      td:first-child { border-left:1px solid rgb(var(--sf-cyan-rgb) / .1); border-radius:8px 0 0 8px; padding-left:10px; white-space:nowrap; }
      td:last-child { border-right:1px solid rgb(var(--sf-cyan-rgb) / .1); border-radius:0 8px 8px 0; }
      .st { display:flex; align-items:center; justify-content:center; gap:4px; }
      .st .btn { padding:6px 10px; min-height:32px; min-width:32px; }   /* was 22 px high */
      @media (pointer: coarse) { .st .btn { min-height:44px; min-width:44px; } }   /* a finger needs 44 px */
      .st b { font-family:Orbitron,sans-serif; font-size:14px; min-width:44px; text-align:center; color:var(--sf-strong); }
      .st b.edit { cursor:pointer; padding:6px 4px; border-radius:6px; }
      .st b.edit:hover, .st b.edit:focus-visible { background:rgb(var(--sf-cyan-rgb) / .12); outline:none; }
      .tw { container-type:inline-size; overflow-x:auto; overscroll-behavior-x:contain; }
      .tw.more { -webkit-mask-image:linear-gradient(to right, #000 calc(100% - 28px), transparent); mask-image:linear-gradient(to right, #000 calc(100% - 28px), transparent); }
      @media (max-width: 640px) { .st .btn { display:none; } .st b { min-width:56px; padding:10px 6px; } }
      /* Narrow card (phone, or a narrow column): every program stays on screen, so the last one (e.g. night heating) can be reached. Icon off, name wraps, no − / +, tighter numbers. */
      @container (max-width: 640px) {
        .st .btn { display:none; }
        th { font-size:12px; letter-spacing:.024em; padding:4px 1px; }
        td { padding:4px 2px; }
        td:first-child { white-space:normal; padding-left:8px; max-width:74px; font-size:12px; line-height:1.15; overflow-wrap:anywhere; }
        td:first-child svg, td:first-child ha-icon { display:none; }
        .st b.edit, .st b { font-size:13px; min-width:44px; padding:13px 2px; }
      }
      .ed { display:flex; flex-direction:column; align-items:center; gap:14px; padding:6px 0 2px; }
      .ed .who { font-size:13px; color:${SF_C.dim}; text-align:center; }
      .ed .who b { font-weight:600; }
      .ed .big { display:flex; align-items:center; justify-content:center; gap:18px; }
      .ed .big output { font-family:Orbitron,sans-serif; font-size:38px; color:var(--sf-strong); min-width:130px; text-align:center; }
      .ed .big button.btn { font-size:26px; line-height:1; min-width:56px; min-height:56px; padding:0; }
      .ed input[type=range] { width:100%; max-width:420px; height:36px; accent-color:var(--ed-col, ${SF_C.cyan}); }
      .ed .seg { flex-wrap:wrap; justify-content:center; }
      .ed .acts { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
      .ed button.btn { font:inherit; cursor:pointer; }
      .ed .acts button.btn { min-height:44px; padding:0 18px; }
      .ed .err { color:${SF_C.red}; font-size:12px; min-height:1em; }
      .tms { display:flex; flex-wrap:wrap; gap:8px 18px; margin-top:8px; padding-top:12px; border-top:1px solid rgb(var(--sf-cyan-rgb) / .1); }
      .tm { display:flex; align-items:center; gap:8px; font-size:12px; color:${SF_C.dim}; }
      .tm input { font:600 14px Orbitron,sans-serif; color:var(--sf-strong); background:transparent; border:1px solid rgb(var(--sf-cyan-rgb) / .25); border-radius:8px; min-height:40px; padding:0 8px; }
      .tm input:disabled { opacity:.45; }`;
  }
  _lim(id) {
    const a = (this.st(id) || {}).attributes || {}, mn = parseFloat(a.min), mx = parseFloat(a.max), sp = parseFloat(a.step);
    return { min: isFinite(mn) ? mn : 5, max: isFinite(mx) && mx > (isFinite(mn) ? mn : 5) ? mx : 30, step: isFinite(sp) && sp > 0 ? sp : 0.5 };
  }
  _fit(id, v) {   // value brought back within the bounds and onto the entity's step
    const l = this._lim(id), dec = (String(l.step).split(".")[1] || "").length;
    return Math.min(l.max, Math.max(l.min, parseFloat((Math.round((v - l.min) / l.step) * l.step + l.min).toFixed(dec))));
  }
  _targets(scope) {
    const c = this._config, e = this._ed, row = c.rows[e.r];
    if (scope === "col") return c.rows.map((r) => r.entities[e.i]).filter((id) => id && this.ok(id));
    if (scope === "row") return row.entities.filter((id) => id && this.ok(id));
    return [row.entities[e.i]];
  }
  _editor() {
    const c = this._config, e = this._ed, row = c.rows[e.r], col = c.columns[e.i] || {}, id = row.entities[e.i], l = this._lim(id);
    const colr = col.color || SF_C.cyan, scopes = [["cell", "Cette valeur"]];
    if (c.rows.length > 1) scopes.push(["col", "Tout le programme"]);
    if (row.entities.length > 1) scopes.push(["row", "Toute la pièce"]);
    return this.frame(this.esc(c.title || this.t("setpoints.setpoints")), "", `<div class="ed" style="--ed-col:${this.esc(colr)}">
      <div class="who">${this.icon(row.icon || "mdi:home", 16, SF_C.dim)} ${this.esc(row.name)} · <b style="color:${this.esc(colr)}">${this.esc(col.label || "")}</b></div>
      <div class="big"><button type="button" class="btn" data-ed="dec" aria-label="${this.esc(`${this.t("a11y.less")}: ${row.name} ${col.label || ""}`)}">−</button><output data-ed-out aria-live="polite" style="text-shadow:0 0 10px ${this.esc(colr)}"></output><button type="button" class="btn" data-ed="inc" aria-label="${this.esc(`${this.t("a11y.more")}: ${row.name} ${col.label || ""}`)}">+</button></div>
      <input type="range" data-ed-range min="${this.esc(l.min)}" max="${this.esc(l.max)}" step="${this.esc(l.step)}" aria-label="${this.esc(row.name)}">
      ${scopes.length > 1 ? `<div class="seg" role="group">${scopes.map(([k, lab]) => `<button type="button" class="btn" data-ed-scope="${k}">${this.esc(this.t(lab))}</button>`).join("")}</div>` : ""}
      <div class="err" data-ed-err role="alert"></div>
      <div class="acts"><button type="button" class="btn on" data-ed="ok">${this.esc(this.t("setpoints.apply"))}</button><button type="button" class="btn" data-ed="cancel">${this.esc(this.t("setpoints.cancel"))}</button><button type="button" class="btn" data-ed="info">${this.esc(this.t("setpoints.details"))}</button></div>
    </div>`);
  }
  render() {
    const c = this._config;
    if (this._ed && !(c.rows[this._ed.r] && c.rows[this._ed.r].entities[this._ed.i])) this._ed = null;
    if (this._ed) return this._editor();
    const tw0 = this.shadowRoot && this.shadowRoot.querySelector(".tw"); if (tw0) this._sl = tw0.scrollLeft;   // keep the scroll position across re-renders (narrow cards)
    const head = `<tr><th></th>${c.columns.map((k) => `<th style="color:${this.esc(k.color || SF_C.cyan)}">${this.esc(k.label)}</th>`).join("")}</tr>`;
    const rows = c.rows.map((r, ri) => `<tr><td>${this.icon(r.icon || "mdi:home", 15, SF_C.dim)} ${this.esc(r.name)}</td>${r.entities.map((id, i) => {
      const v = this.num(id), col = (c.columns[i] || {}).color || SF_C.cyan, sh = `text-shadow:0 0 8px ${this.esc(col)}`;
      return `<td data-nm="${this.esc(`${r.name} ${(c.columns[i] || {}).label || ""}`.trim())}"><div class="st"><span class="btn" ${this.call("input_number.decrement", { entity_id: id })}>−</span>
        ${v === null ? `<b style="${sh}">—</b>` : `<b class="edit" role="button" tabindex="0" data-ed-open="${ri},${i}" aria-label="${this.esc(r.name)} ${this.esc((c.columns[i] || {}).label || "")} ${this.esc(this.nf(v, 1))}°" style="${sh}">${this.nf(v, 1)}°</b>`}
        <span class="btn" ${this.call("input_number.increment", { entity_id: id })}>+</span></div></td>`;
    }).join("")}</tr>`).join("");
    const times = (c.times || []).map((x, i) => {
      const id = x && typeof x.entity === "string" ? x.entity : "", s = id ? this.st(id) : null, m = s && /^(\d{2}:\d{2})/.exec(String(s.state));
      if (!id) return "";
      const name = x.label || this.entityName(id), off = !m || (s.attributes && s.attributes.has_time === false);
      return `<label class="tm">${x.icon ? this.icon(x.icon, 15, SF_C.dim) : ""}<span>${this.esc(name)}</span><input type="time" data-time="${i}" value="${this.esc(m ? m[1] : "")}" aria-label="${this.esc(name)}"${off ? " disabled" : ""}></label>`;
    }).join("");
    return this.frame(this.esc(c.title || this.t("setpoints.setpoints")), this.esc(c.subtitle || ""), `<div class="tw"><table>${head}${rows}</table></div>${times ? `<div class="tms">${times}</div>` : ""}`);
  }
  afterRender() {
    const root = this.shadowRoot;
    const tw = root.querySelector(".tw");
    if (tw) {   // narrow card: hint that there is more on the right while it can still be scrolled
      const hint = () => tw.classList.toggle("more", tw.scrollWidth > tw.clientWidth + 1 && tw.scrollLeft + tw.clientWidth < tw.scrollWidth - 1);
      if (this._sl) tw.scrollLeft = this._sl;
      hint(); tw.addEventListener("scroll", hint, { passive: true });
    }
    root.querySelectorAll("[data-ed-open]").forEach((el) => {
      const open = (ev) => {
        ev.stopPropagation();
        const [r, i] = el.dataset.edOpen.split(",").map(Number), id = this._config.rows[r].entities[i], v = this.num(id);
        if (v === null) return;
        this._ed = { r, i, v: this._fit(id, v), scope: "cell" }; this._go = "[data-ed-range]"; this._lastHtml = null; this._schedule();
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(ev); } });
    });
    root.querySelectorAll("[data-time]").forEach((inp) => inp.addEventListener("change", () => {
      const x = (this._config.times || [])[Number(inp.dataset.time)], v = inp.value;
      if (!x || !/^\d{2}:\d{2}$/.test(v)) return;
      Promise.resolve().then(() => this._hass.callService("input_datetime", "set_datetime", { entity_id: x.entity, time: v + ":00" }))
        .catch((err) => { this._lastHtml = null; this._schedule(); sfToast(this, this.t("common.call_failed"), String((err && err.message) || (typeof err === "string" ? err : ""))); });
    }));
    if (this._go) { const to = root.querySelector(this._go); this._go = ""; if (to) to.focus({ preventScroll: true }); }   // into the editor, then back to the value
    const e = this._ed; if (!e) return;
    const out = root.querySelector("[data-ed-out]"), rng = root.querySelector("[data-ed-range]"), id = this._config.rows[e.r].entities[e.i];
    const show = () => { out.textContent = `${this.nf(e.v, 1)}°`; rng.value = e.v; };
    const scopes = () => root.querySelectorAll("[data-ed-scope]").forEach((b) => { const on = b.dataset.edScope === e.scope; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    const set = (v) => { e.v = this._fit(id, v); show(); };
    show(); scopes();
    rng.addEventListener("input", () => set(parseFloat(rng.value)));
    root.querySelectorAll("[data-ed-scope]").forEach((b) => b.addEventListener("click", () => { e.scope = b.dataset.edScope; scopes(); }));
    const close = () => { this._ed = null; this._go = `[data-ed-open="${e.r},${e.i}"]`; this._lastHtml = null; this._schedule(); };
    root.querySelectorAll("[data-ed]").forEach((b) => b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const act = b.dataset.ed, st = this._lim(id).step;
      if (act === "dec") set(e.v - st);
      else if (act === "inc") set(e.v + st);
      else if (act === "cancel") close();
      else if (act === "info") { const keep = id; close(); this._moreInfo(keep); }
      else if (act === "ok") {
        const err = root.querySelector("[data-ed-err]"); b.disabled = true;
        Promise.all(this._targets(e.scope).map((t) => this._hass.callService("input_number", "set_value", { entity_id: t, value: this._fit(t, e.v) })))
          .then(close, (x) => { b.disabled = false; err.textContent = String((x && x.message) || x); });
      }
    }));
  }
  getCardSize() { return 6; }
}

