class SfEditorBase extends HTMLElement {
  setConfig(config) {
    const j = JSON.stringify(config);
    // Echo of our own modification: we keep the current config (the forms are bound to it)
    // and we do not rebuild, to keep the focus.
    if (j === this._emitted) return;
    this._config = JSON.parse(j);
    sfNoteEmpty(this._config);
    // a list written as a single object (`cars: { name: … }`), which the cards accept: shown as a list of one, not lost
    for (const l of (this.spec && this.spec.lists) || []) { const v = this._config[l.key]; if (!l.keep && sfOneItem(v)) this._config[l.key] = [v]; }
    if (this.spec && this.spec.norm) this.spec.norm(this._config);   // e.g. entities given as text -> objects (the editor list expects objects)
    this._emitted = null;   // an accepted config resets the echo (otherwise going back to an already emitted value would be ignored)
    this._build();
  }
  set hass(h) {
    const first = !this._hass, was = sfThemeKey(this._hass);
    this._hass = h; if (this.isConnected) sfShared.hass(h);
    if (this._colorsDraw && this.shadowRoot && (first || was !== sfThemeKey(h))) this._colorsDraw();
    if (first && this.shadowRoot && this._config) { try { this._banner(); } catch (e) { /* informative only */ } }   // the "does not exist" check needs the states
    if (this.shadowRoot) {
      this.shadowRoot.querySelectorAll("ha-form").forEach((f) => { f.hass = h; });
      // editors of nested cards (a panel's content): they must also follow `hass`, otherwise their selectors keep the original state
      this.shadowRoot.querySelectorAll("*").forEach((e) => { if (e !== this && e.localName.endsWith("-editor")) e.hass = h; });
    }
  }
  _t(key) { const l = sfLang(this._hass); sfI18nNeed(l, this); return sfTr(l, key); }
  // Translates the labels of the drop-down lists of an ha-form schema.
  _trSchema(schema) {
    return (schema || []).map((f) => {
      const o = f.selector && f.selector.select && f.selector.select.options;
      const g = f.schema ? { ...f, schema: this._trSchema(f.schema) } : f;
      return o ? { ...g, selector: { select: { ...f.selector.select, options: o.map((x) => ({ ...x, label: this._t(x.label) })) } } } : g;
    });
  }
  connectedCallback() { sfLoadHaForm(); if (!this._shCard) this._shCard = { _sfShared: () => { if (this._colorsDraw) this._colorsDraw(); } }; sfShared.join(this._shCard); sfShared.hass(this._hass); this._build(); }
  disconnectedCallback() { if (this._shCard) sfShared.leave(this._shCard); }
  // "Missing required fields" banner: updated on every change.
  _banner() {
    const root = this.shadowRoot; if (!root) return;
    const rq = SF_REQ[sfCanon(this.localName.replace(/-editor$/, ""))], miss = rq ? sfReqTexts(this._hass, rq(sfNormConfig(sfCanon(this.localName.replace(/-editor$/, "")), this._config || {}))) : [];   // read as the card reads it: a list written as one object is a list
    let b = root.querySelector(".req");
    if (!b) { b = document.createElement("div"); b.className = "req"; const w = root.querySelector("div"); if (w) w.prepend(b); }
    b.hidden = !miss.length;
    const soft = miss.length === 1 && miss[0] === "robots.need";   // the robots card asks gently: no scary prefix
    b.textContent = !miss.length ? "" : (soft ? "" : this._t("editor.missing_required_fields") + " : ") + miss.map((m) => this._t(m)).join(" · ");
    if (miss.includes("common.hint_nopower")) {   // no power sensor in this house: where to read what a card needs
      const a = document.createElement("a"); a.href = SF_DOCS_SENSORS; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = this._t("common.sensors_doc"); b.append(" ", a);
    }
    // probable mistakes (typos, wrong types / ranges): informative only, never blocks saving
    const warns = sfValidate(sfCanon(this.localName.replace(/-editor$/, "")), this._config || {}, this._hass && this._hass.states, this._hass && this._hass.entities);
    let w = root.querySelector(".warnings");
    if (!w) { w = document.createElement("div"); w.className = "warnings"; const wr = root.querySelector("div"); if (wr) wr.prepend(w); }
    const dep = sfDeprecation(this.localName.replace(/-editor$/, ""));
    const lines = (dep ? [dep] : []).concat(warns.slice(0, 6).map((x) => `${x.path}: ${sfFill(this._t(x.k), x.a)}`));
    w.hidden = !lines.length;
    w.textContent = lines.join(" · ");
  }
  _emit() {
    this._banner();
    this._emitted = JSON.stringify(sfClean(this._config));
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: JSON.parse(this._emitted) }, bubbles: true, composed: true }));
  }
  _build() {
    if (!this._config) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._open = this._open || new Set();
    const spec = this.spec, labels = { ...SF_LABELS, ...(spec.labels || {}) };
    this._lang = sfLang(this._hass);
    const root = this.shadowRoot;
    root.innerHTML = `<style>${SF_ED_CSS}${SF_ED_COLORS_CSS}</style>`;
    const wrap = document.createElement("div");
    root.appendChild(wrap);
    this._banner();
    const htag = sfCanon(this.localName.replace(/-editor$/, ""));
    if (sfHelpHas(htag)) {   // "? Help": the help page of this card, in the user's language, in the browser (only the card name and the language are sent)
      const a = document.createElement("a"); a.className = "helplink"; a.href = sfHelpUrl(htag, this._lang); a.target = "_blank"; a.rel = "noopener noreferrer";
      a.title = this._t("help.open_tip"); a.textContent = (this._lang === "ar" ? "؟ " : "? ") + this._t("help.open"); wrap.prepend(a);
    }
    wrap.appendChild(sfColorBlock(this));
    const emit = () => this._emit(), rebuild = () => this._build();
    // Style and animations (see SfBase._applyLook); the colours have their own section (src/42a-editor-colors.js).
    const lookField = sfS("look", [["neon", "Néon (lueur, coins, balayage)"], ["calm", "Calme (sans lueur)"]]);
    const motionField = sfS("motion", [["on", "editor.motion_on"], ["off", "editor.motion_off"]]);
    const more = [sfG(lookField, motionField)];
    // `phone: tile` (src/22a-phone-tile.js): one configuration, the full card on a wide screen and a tile that opens it on a phone
    const tag = sfCanon(this.localName.replace(/-editor$/, ""));
    const phoneFields = (d) => SF_PHONE_NO.has(tag) ? [] : [sfS("phone", [["card", "Carte complète partout"], ["tile", "Tuile qui ouvre la carte (écran de moins de 768 px)"]]), ...(d.phone === "tile" ? [sfG(sfT("phone_name"), sfI("phone_icon"))] : [])];
    const listsAll = () => { for (const l of spec.lists || []) wrap.appendChild(this._list(this._config, l, labels, emit, rebuild, l.key)); };
    if (spec.listsFirst) listsAll();   // the main content first (e.g. the robots and "Detect my robots")
    if (spec.advanced) {   // main fields, then the rarely changed settings folded away
      wrap.appendChild(this._form(this._config, (d) => (spec.fields ? spec.fields(d) : []), labels, emit));
      const adv = document.createElement("details"); adv.open = this._open.has("_adv");
      adv.addEventListener("toggle", () => { if (adv.open) this._open.add("_adv"); else this._open.delete("_adv"); });
      const sm = document.createElement("summary"); sm.textContent = this._t("robots.ed_advanced"); adv.appendChild(sm);
      const body = document.createElement("div"); body.className = "body";
      body.appendChild(this._form(this._config, (d) => [...spec.advanced(d), ...more, ...phoneFields(d)], labels, emit)); adv.appendChild(body); wrap.appendChild(adv);
    } else wrap.appendChild(this._form(this._config, (d) => [...(spec.fields ? spec.fields(d) : []), ...more, ...phoneFields(d)], labels, emit));
    if (tag === "sf-room-card") this._tempAsk(wrap);
    for (const o of spec.objects || []) {
      const h = document.createElement("h3"); h.textContent = this._t(o.title); wrap.appendChild(h);
      if (!this._config[o.key] || typeof this._config[o.key] !== "object") this._config[o.key] = {};
      wrap.appendChild(this._form(this._config[o.key], o.schema, labels, emit));
    }
    if (!spec.listsFirst) listsAll();
  }
  // Room card: several real thermometers in the area and none chosen = we do not guess silently, we ask (the dew point and the like are left out).
  _tempAsk(wrap) {
    const c = this._config, h = this._hass;
    if (!h || typeof c.area !== "string" || !c.area || c.temperature) return;
    const amb = sfTempRank(sfAreaTemps(h, c.area), h.states || {}, h).ambiguous;
    if (amb.length < 2) return;
    const box = document.createElement("div"); box.className = "pick"; box.setAttribute("role", "group");
    const hd = document.createElement("div"); hd.textContent = this._t("room_ed.temp_many"); box.appendChild(hd);
    for (const id of amb.slice(0, 8)) {
      const st = h.states[id], fn = sfEntityName(h, id, ""), b = document.createElement("button"); b.className = "add";
      b.textContent = (fn ? String(fn) + " (" + id + ")" : id) + (st && st.state !== undefined ? " · " + String(st.state) : "");
      b.addEventListener("click", () => { c.temperature = id; this._emit(); this._build(); });
      box.appendChild(b);
    }
    wrap.appendChild(box);
  }
  _form(data, schemaFn, labels, onChange, item) {   // `item`: the form of one list entry (for the help texts)
    const f = document.createElement("ha-form");
    f.hass = this._hass;
    // tap_action / hold_action written in YAML as objects: the drop-down shows "set in YAML" and the object is given back untouched unless the user picks another choice.
    // The original objects are kept for good: "__yaml" is only ever what the drop-down shows, it is never written into the configuration (choosing it again after another
    // choice gives the object back).
    const orig = {}; for (const k of ["tap_action", "hold_action"]) if (data[k] && typeof data[k] === "object" && !Array.isArray(data[k])) orig[k] = data[k];
    // Leak and door sensors written as `{ entity, name }`: the picker shows the entities, and each object is given back with its name as long as its entity is in the list.
    const named = (x) => !!x && typeof x === "object" && typeof x.entity === "string", withNames = ["leaks", "doors"].filter((k) => Array.isArray(data[k]) && data[k].some(named)), kept = {}; for (const k of withNames) kept[k] = data[k].filter(named);
    const shown = () => { const o = { ...data }; for (const k of Object.keys(orig)) if (data[k] && typeof data[k] === "object") o[k] = "__yaml"; return Object.keys(orig).length || withNames.length ? (withNames.forEach((k) => { if (Array.isArray(o[k])) o[k] = o[k].map((x) => (named(x) ? x.entity : x)); }), o) : data; };
    f.data = shown();
    f.schema = this._trSchema(schemaFn(data));
    f.computeLabel = (s) => this._t(labels[s.name] ?? s.name);
    const tag = sfCanon(this.localName.replace(/-editor$/, ""));
    f.computeHelper = (s) => { const id = sfHelpId(tag, s && s.name, item) || sfFieldHelpId(tag, s && s.name); return id ? this._t(id) : ""; };   // one short sentence under the option (cards that have help), and the example of an "advanced" field
    sfRedReq(f);
    f.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const v = { ...(ev.detail.value || {}) };
      if (data === this._config) for (const k of sfColorKeys(tag)) if (k in data) v[k] = data[k]; else delete v[k];   // written by the "Colours" section only: the form may still hold older ones
      for (const k of ["tap_action", "hold_action"]) if (v[k] === "__yaml") { if (orig[k]) v[k] = orig[k]; else delete v[k]; }
      for (const k of withNames) if (Array.isArray(v[k])) v[k] = v[k].map((x) => kept[k].find((y) => y.entity === x) || x);
      for (const k of Object.keys(data)) if (!(k in v)) delete data[k];
      Object.assign(data, v);
      if (data._device) {   // "Fill from a device" field: we fill the empty fields, then forget the choice
        const dv = data._device, fld = (schemaFn(data) || []).find((x) => x && x.sfFill);
        delete data._device;
        if (fld) {
          const had = Object.keys(data).length, hasInv = !!(this._hass && this._hass.entities);
          sfAutofill(this._hass, data, dv, fld.sfFill); f.data = { ...shown() };
          const n = Object.keys(data).length - had;
          const msg = !hasInv ? this._t("editor.fill_unavailable_entity_registry_missing")
            : n > 0 ? this._t("editor.filled_n_field_s_please_check").replace("{n}", n) : this._t("editor.no_entity_recognised_or_fields_already_f");
          this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: msg }, bubbles: true, composed: true }));
        }
      }
      const ns = this._trSchema(schemaFn(data));
      if (JSON.stringify(ns) !== JSON.stringify(f.schema)) f.schema = ns;   // e.g. the item type changes the fields
      onChange();
    });
    return f;
  }
  // Nested card (e.g. a panel's content): choice of the type then the editor of that card.
  _embed(item, key, onChange) {
    const box = document.createElement("div");
    const h = document.createElement("h3"); h.textContent = this._t("editor.panel_content"); box.appendChild(h);
    const tag = sfCardTag(item[key]);
    const sel = document.createElement("ha-form");
    // "Other card" is only offered if the panel is not already an SF card: choosing it would erase its content.
    const opts = [...(tag ? [] : [["", this._t("editor.other_card_yaml_above")]]), ...Object.entries(SF_CARD_NAMES).map(([k, v]) => [k, this._t(v)])];
    const schema = [{ name: "type", selector: { select: { mode: "dropdown", options: opts.map(([value, label]) => ({ value, label })) } } }];
    sel.hass = this._hass; sel.schema = schema; sel.data = { type: tag };
    sel.computeLabel = () => this._t("editor.panel_card_type");
    sel.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const nt = ev.detail.value && ev.detail.value.type;
      if (nt === tag) return;
      if (nt && SF_SPECS[nt]) item[key] = { ...JSON.parse(JSON.stringify(SF_SPECS[nt].stub)), type: `custom:${nt}` };
      onChange(); this._build();
    });
    box.appendChild(sel);
    if (tag) {
      const sub = document.createElement(`${tag}-editor`); sub._nested = true;
      sub.hass = this._hass;
      sub.setConfig(item[key]);
      sub.addEventListener("config-changed", (ev) => {   // do not let it bubble up: HA would see the config of the whole card
        ev.stopPropagation();
        item[key] = ev.detail.config;
        onChange();
      });
      box.appendChild(sub);
    }
    return box;
  }
  _list(parent, ls, labels, onChange, rebuild, path) {
    const val = parent[ls.key], blank = (x) => x === null || x === undefined || x === "";
    // `keep` (the banner's checks): what the editor cannot display is neither lost nor altered, it is shown as a raw row that can be deleted. A single
    // object with an entity is wrapped into a list; any other value that is not a list stays as written until the user adds or deletes something.
    const raw = (x) => !!ls.keep && (!x || typeof x !== "object" || Array.isArray(x));
    if (ls.keep && sfEmpty(val) && SF_KEPT.has(parent)) SF_KEPT.get(parent).delete(ls.key);   // the banner: an empty `checks` is the same as none
    if (ls.keep && !blank(val)) {
      if (Array.isArray(val)) { if (val.some(blank)) parent[ls.key] = val.filter((x) => !blank(x)); }
      else if (typeof val === "object" && val.entity) parent[ls.key] = [val];
    } else if (!Array.isArray(val)) parent[ls.key] = sfOneItem(val) ? [val] : [];
    else if (val.some((x) => !x || typeof x !== "object")) parent[ls.key] = val.map((x) => (typeof x === "string" && SF_EID.test(x) ? { entity: x } : x)).filter((x) => x && typeof x === "object");   // an entity written as plain text is kept; a YAML typo (null, number) must not blank the editor
    const arr = Array.isArray(parent[ls.key]) ? parent[ls.key] : [parent[ls.key]], box = document.createElement("div");
    const changed = () => { parent[ls.key] = arr; onChange(); };
    const h = document.createElement("h3"); h.textContent = this._t(ls.title); box.appendChild(h);
    arr.forEach((item, i) => {
      const p = `${path}.${i}`, d = document.createElement("details");
      d.open = this._open.has(p);
      d.addEventListener("toggle", () => { if (d.open) this._open.add(p); else this._open.delete(p); });
      const sm = document.createElement("summary");
      const t = document.createElement("span"); t.className = "t";
      const upd = () => { t.textContent = raw(item) ? JSON.stringify(item).slice(0, 120) : (ls.itemTitle && ls.itemTitle(item, this._hass)) || `${this._t(ls.item)} ${i + 1}`; };
      upd(); sm.appendChild(t);
      const btn = (txt, cls, fn, title) => {
        const b = document.createElement("button"); b.textContent = txt; b.className = cls || ""; if (title) b.title = title;
        b.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); fn(b); });
        sm.appendChild(b); return b;
      };
      const move = (to) => () => { const [x] = arr.splice(i, 1); arr.splice(to, 0, x); this._open.clear(); changed(); rebuild(); };
      if (i > 0) btn("↑", "", move(i - 1), this._t("editor.move_up"));
      if (i < arr.length - 1) btn("↓", "", move(i + 1), this._t("editor.move_down"));
      btn(this._t("editor.delete"), "del", (b) => {
        if (!b.classList.contains("armed")) {   // two presses: avoids deleting by mistake
          b.classList.add("armed"); b.textContent = this._t("editor.confirm");
          setTimeout(() => { if (b.isConnected) { b.classList.remove("armed"); b.textContent = this._t("editor.delete"); } }, 3000);
          return;
        }
        arr.splice(i, 1); this._open.clear(); changed(); rebuild();
      });
      d.appendChild(sm);
      if (raw(item)) { box.appendChild(d); return; }   // nothing to edit in a form: the raw text and the delete button
      const body = document.createElement("div"); body.className = "body";
      const form = this._form(item, ls.schema, labels, () => { upd(); changed(); }, true);
      body.appendChild(form);
      for (const nl of ls.lists || []) {
        const sub = this._list(item, nl, labels, onChange, rebuild, `${p}.${nl.key}`);
        sub.className = "sub"; body.appendChild(sub);
      }
      if (ls.embed) body.appendChild(this._embed(item, ls.embed, onChange));
      d.appendChild(body);
      box.appendChild(d);
    });
    if (!ls.max || arr.length < ls.max) {
      const add = document.createElement("button"); add.className = "add"; add.textContent = `+ ${this._t(ls.add)}`;
      add.addEventListener("click", () => { arr.push(ls.new ? ls.new() : {}); this._open.add(`${path}.${arr.length - 1}`); changed(); rebuild(); });
      box.appendChild(add);
    }
    if (ls.detect) {   // "Detect": proposes what Home Assistant knows, one checkbox per robot; nothing is added until the user confirms
      const det = document.createElement("button"); det.className = "add prim"; det.textContent = this._t("robots.ed_detect");
      const panel = document.createElement("div"); panel.className = "pick"; panel.hidden = true;
      det.addEventListener("click", () => {
        const found = ls.detect(this._hass, arr), room = ls.max ? Math.max(0, ls.max - arr.length) : found.length;
        panel.textContent = ""; panel.hidden = false;
        const msg = (k, n) => this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: this._t(k).replace("{n}", n) }, bubbles: true, composed: true }));
        if (!found.length) { panel.textContent = this._t("robots.ed_none"); return; }
        const hd = document.createElement("div"); hd.textContent = this._t("robots.ed_pick"); panel.appendChild(hd);
        const boxes = found.map((f, k) => { const l = document.createElement("label"); l.className = "pk"; const c = document.createElement("input"); c.type = "checkbox"; c.checked = k < room; l.append(c, " " + f.label + (f.label === f.entity ? "" : " (" + f.entity + ")")); panel.appendChild(l); return c; });
        const ok = document.createElement("button"); ok.className = "add prim"; ok.textContent = this._t("robots.ed_add_sel");
        ok.addEventListener("click", () => {
          const have = new Set(arr.map((x) => x && x.entity)), left = ls.max ? Math.max(0, ls.max - arr.length) : room;   // evaluated at click time: a second click can never exceed the cap or duplicate
          const pick = found.filter((f, k) => boxes[k].checked && !have.has(f.entity)).slice(0, left).map((f) => (f.map ? { entity: f.entity, map: f.map } : { entity: f.entity }));
          if (pick.length) { arr.push(...pick); this._detMsg = this._t("robots.ed_found").replace("{n}", pick.length) + (pick.some((p) => p.map) ? " " + this._t("robots.ed_map_auto") : ""); changed(); rebuild(); msg("robots.ed_found", pick.length); } else panel.hidden = true;
        });
        panel.appendChild(ok);
      });
      box.insertBefore(det, h.nextSibling); box.insertBefore(panel, det.nextSibling);
      if (this._detMsg) { const nt = document.createElement("div"); nt.className = "detmsg"; nt.setAttribute("role", "status"); nt.textContent = this._detMsg; box.insertBefore(nt, panel.nextSibling); this._detMsg = ""; }   // visible, not only a toast
    }
    return box;
  }
}

