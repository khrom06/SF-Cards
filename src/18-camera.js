/* ================================================================= CAMERAS */
/*
 * Camera mosaic with a reticle. Still image refreshed every `refresh`
 * seconds (light); a press opens the camera's HA page, with the live stream.
 *
 * type: custom:sf-camera-card
 * refresh: 5
 * cameras: [{ entity, name, motion, persons, review }]
 * motion: one binary_sensor, or a list of them (e.g. motion + person detection): any "on" shows MOTION
 */
class SfCameraCard extends SfBase {
  defaults() { return { cameras: [], refresh: 5 }; }
  _every() { const n = Number(this._config && this._config.refresh); return isFinite(n) && n > 0 ? Math.min(3600, Math.max(1, n)) : 5; }
  _restart() { clearInterval(this._timer); this._timer = setInterval(() => this._refresh(), this._every() * 1000); }
  setConfig(config) { super.setConfig(config); if (this.isConnected) this._restart(); }
  connectedCallback() { super.connectedCallback(); this._restart(); }
  disconnectedCallback() { super.disconnectedCallback(); clearInterval(this._timer); this._timer = null; }
  afterRender() { this._refresh(); }
  // One request per camera and per refresh, made by the <img> itself (no second request for the same picture). What happened to each camera's picture
  // is remembered (`_cam`): the time of the last picture that really arrived, and whether the last request failed. A picture that stopped arriving
  // must not stay on screen as if it were live: a failed request says "offline", a picture that has not been renewed for a while says how long it is frozen.
  _info(id) { const m = (this._cam = this._cam || Object.create(null)); return m[id] || (m[id] = { ok: 0, bad: false, at: 0 }); }
  _refresh() {
    if (!this.shadowRoot || document.hidden) return;
    const now = Date.now(), gap = Math.max(500, this._every() * 500);   // renders also call this: never more than one request per half interval for a picture that is already there
    this.shadowRoot.querySelectorAll("img[data-cam]").forEach((img) => {
      const id = img.dataset.cam, c = this._info(id), s = this.st(id);
      const base = s && sfSafeUrl(s.attributes.entity_picture);
      if (!base) { this._paint(img); return; }
      if (img._busy && now - img._busy < 15000) { this._paint(img); return; }   // this picture's previous request has not answered yet (15 s at most)
      if (img.getAttribute("src") && now - c.at < gap) { this._paint(img); return; }
      const url = /^data:/i.test(base) ? base : `${base}${base.includes("?") ? "&" : "?"}_t=${now}`;   // the cache-buster would corrupt an inline image
      c.at = now; img._busy = now;
      // A failure is only believed when it repeats (a one-off hiccup of the camera or the network must not make the card blink "offline"): the first one puts the
      // last picture back (the browser still has it), the second one says offline.
      img.onload = () => { img._busy = 0; if (img._back) { img._back = false; this._paint(img); return; } c.ok = Date.now(); c.bad = false; c.fails = 0; c.last = url; img.classList.add("ok"); this._paint(img); };
      img.onerror = () => {
        img._busy = 0; c.fails = (c.fails || 0) + 1;
        if (c.fails < 2 && c.last && !img._back) { img._back = true; img.src = c.last; return; }
        img._back = false; c.bad = true; img.classList.remove("ok"); this._paint(img);
      };
      img.src = url;
      this._paint(img);
    });
  }
  // Show what is known about one picture: offline (the last request failed) or frozen (the last picture that arrived is old).
  _paint(img) {
    const cam = img.closest(".cam"); if (!cam) return;
    const c = this._info(img.dataset.cam), nf = cam.querySelector(".nofeed"), fz = cam.querySelector(".fz");
    cam.classList.toggle("off", c.bad);
    if (nf) { const want = this.t(c.bad ? "camera.offline" : "camera.loading"); if (nf.textContent !== want) nf.textContent = want; }   // back to "loading…" once the picture is back
    let txt = "";
    if (!c.bad && c.ok) {
      const age = Date.now() - c.ok;
      if (age > Math.max(60000, this._every() * 3000)) {
        const m = Math.round(age / 60000); txt = m < 60 ? this.t("camera.frozen_min", { n: m }) : this.t("camera.frozen_h", { n: Math.round(m / 60) });
      }
    }
    if (fz && fz.textContent !== txt) { fz.textContent = txt; fz.hidden = !txt; }
  }
  css() {
    return `
      .cams { display:grid; grid-template-columns:repeat(var(--c, 1), minmax(0, 1fr)); gap:12px; align-content:start; }
      .cam { position:relative; aspect-ratio:16/9; border-radius:10px; overflow:hidden; background:#000;
        border:1px solid rgb(var(--sf-cyan-rgb) / .25); }
      .cam img { width:100%; height:100%; object-fit:cover; display:block; opacity:0; transition:opacity .4s; filter:saturate(.85) contrast(1.05); }
      .cam img.ok { opacity:1; }
      .cam::before { content:""; position:absolute; inset:0; z-index:1; pointer-events:none;
        background: repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 3px),
                    radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,.55)); }
      .ov { position:absolute; inset:0; z-index:2; pointer-events:none; padding:10px 12px; display:flex; flex-direction:column; justify-content:space-between; }
      .ov .t, .ov .b { display:flex; justify-content:space-between; align-items:center; gap:8px; }
      .tag { font-family:Orbitron,sans-serif; font-size:12px; letter-spacing:.108em; color:var(--sf-strong); text-shadow:0 0 6px var(--sf-halo), 0 0 8px ${SF_C.cyan}; }
      .rec { font-size:12px; color:${SF_C.red}; letter-spacing:.084em; display:flex; align-items:center; gap:5px; text-shadow:0 0 4px var(--sf-halo); }
      .rec::before { content:""; width:8px; height:8px; border-radius:50%; background:${SF_C.red}; box-shadow:0 0 8px ${SF_C.red}; animation: blink 1s infinite; }
      .pill { font-size:12px; padding:3px 8px; border-radius:10px; background:rgba(0,0,0,.55); border:1px solid rgb(var(--sf-cyan-rgb) / .35); color:${SF_C.text}; }
      .pill.hot { border-color:${SF_C.amber}; color:${SF_C.amber}; }
      .pill.red { border-color:${SF_C.red}; color:${SF_C.red}; }
      .ret { position:absolute; left:50%; top:50%; width:46px; height:46px; transform:translate(-50%,-50%); z-index:2; pointer-events:none; opacity:.55; }
      .ret::before, .ret::after { content:""; position:absolute; background:${SF_C.cyan}; }
      .ret::before { left:50%; top:0; bottom:0; width:1px; } .ret::after { top:50%; left:0; right:0; height:1px; }
      .cam .c { z-index:3; }
      .nofeed { position:absolute; inset:0; display:grid; place-items:center; color:${SF_C.greyText}; font-size:12px; letter-spacing:.12em; }
      .cam.off .nofeed { color:${SF_C.amber}; }
      .fz { position:absolute; left:50%; bottom:34px; transform:translateX(-50%); z-index:3; pointer-events:none; font-size:12px; padding:3px 8px; border-radius:10px; background:rgba(0,0,0,.55); border:1px solid ${SF_C.amber}; color:${SF_C.amber}; white-space:nowrap; }
      .fz[hidden] { display:none; }`;
  }
  render() {
    this._n = this._config.cameras.length;
    const cams = this._config.cameras.map((k) => {
      const s = this.st(k.entity);
      const motion = (Array.isArray(k.motion) ? k.motion : [k.motion]).some((m) => typeof m === "string" && m && this.st(m) && this.st(m).state === "on");
      const pc = this.num(k.persons);
      const rv = k.review && this.ok(k.review) ? this.st(k.review).state : null;
      return `<div class="cam click" data-e="${this.esc(k.entity)}">
        <div class="nofeed">${s ? this.t("camera.loading") : this.t("camera.camera_unavailable")}</div>
        ${s ? `<img data-cam="${this.esc(k.entity)}" alt="" referrerpolicy="no-referrer">` : ""}
        <div class="fz" role="status" hidden></div>
        <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="ret"></div>
        <div class="ov"><div class="t"><span class="tag">${this.esc(k.name)}</span>${s && s.state === "recording" ? `<span class="rec">REC</span>` : `<span class="pill">${s ? this.esc(s.state) : "—"}</span>`}</div>
          <div class="b"><span class="pill ${this.esc(motion ? "hot" : "")}">${motion ? this.t("camera.motion") : this.t("camera.calm")}</span>
            ${pc !== null ? `<span class="pill ${this.esc(pc > 0 ? "hot" : "")}">${this.t("camera.n_person_s", { n: pc })}</span>` : ""}
            ${rv && rv !== "NONE" ? `<span class="pill ${this.esc(rv === "ALERT" ? "red" : "hot")}">${rv === "ALERT" ? this.t("camera.frigate_alert") : this.t("camera.detection")}</span>` : ""}</div></div></div>`;
    }).join("");
    return this.frame(this.t("camera.cameras"), this.t("camera.refreshed_every_n_s_tap_live", { n: this._every() }), `<div class="cams grow" style="--c:${this.esc(this._cols())}">${cams}</div>`);
  }
  _cols(w) { return this.balance(this._n || 0, 300, 12, (w || this.width) - 38); }
  layoutKey(w) { return this._cols(w); }
  getCardSize() { return 6; }
}

