// The "Colours" section of every visual editor: the colours of this card, and the button that gives them to all the SF cards (src/05b-shared-theme.js).
// Always the first section, folded, with the current colours in its title. These options are written here only: the forms of the editor leave them alone (sfColorKeys).
const SF_ED_COLORS_CSS = `
  .colors summary i { width:16px; height:16px; }
  .colors i { display:inline-block; width:22px; height:22px; border-radius:50%; border:1px solid var(--divider-color); flex:none; box-sizing:border-box; }
  .colors label.opt { display:flex; align-items:center; gap:8px; min-height:32px; cursor:pointer; }
  .colors input[type="radio"] { margin:0 4px; width:18px; height:18px; accent-color:var(--primary-color); flex:none; }
  .colors .row { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:4px 0 8px; }
  .colors .row.in { margin-inline-start:26px; }
  .colors input[type="color"] { width:44px; height:32px; padding:0; border:1px solid var(--divider-color); border-radius:8px; background:none; cursor:pointer; }
  .colors .dotb { padding:4px; border-radius:50%; line-height:0; border:2px solid transparent; }
  .colors .dotb[aria-pressed="true"], .colors .none[aria-pressed="true"] { border-color:var(--primary-color); }
  .colors .cap { font-weight:600; margin:10px 0 2px; }
  .colors .note { font-size:12px; line-height:1.45; color:var(--secondary-text-color); margin:0 0 6px; }
  .colors .say:not(:empty) { margin:8px 0; padding:8px 10px; border-radius:10px; border:1px solid var(--primary-color); line-height:1.45; }
  .colors .wide { display:block; width:100%; margin:6px 0 0; padding:10px; text-align:center; }
  .colors .wide.armed { background:var(--primary-color); color:var(--text-primary-color, white); }
  .colors :focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  @media (pointer: coarse) { .colors label.opt, .colors .wide, .colors input[type="color"] { min-height:44px; } .colors .dotb { padding:9px; } }
`;
// The options this section owns on a card. The radiators card has its own `accent` (colour of the radiators), edited in its form.
const sfColorKeys = (tag) => ["theme", "background", tag === "sf-radiators-card" ? "theme_accent" : "accent", "look", "glass"];
function sfColorBlock(ed) {
  const tag = sfCanon(ed.localName.replace(/-editor$/, "")), [, , AC] = sfColorKeys(tag), wall = tag === "sf-ns-card", c = () => ed._config, t = (k) => ed._t(k);
  const mk = (n, cls, txt) => { const e = document.createElement(n); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const dot = (color, title) => { const i = mk("i"); i.style.background = color; if (title) i.title = title; return i; };
  const own = () => { const o = {}; for (const k of sfColorKeys(tag)) if (c()[k]) o[k === AC ? "accent" : k] = c()[k]; return o; };
  // What the card shows now, worked out as the card does it (a card that is never put on the page).
  const look = () => { const p = document.createElement("sf-ledger-card"); p._config = { ...(c().theme ? { theme: c().theme, background: c().background } : {}), ...(c()[AC] ? { accent: c()[AC] } : {}) }; p._hass = ed._hass; p._cssOpt = (n) => { try { return getComputedStyle(ed).getPropertyValue(n).trim().replace(/['"]/g, "").toLowerCase(); } catch (e) { return ""; } }; return p._look(); };
  const style = () => { const p = document.createElement("sf-ledger-card"); p._config = { look: c().look, glass: c().glass }; p._hass = ed._hass; p._cssOpt = (n) => { try { return getComputedStyle(ed).getPropertyValue(n).trim().replace(/['"]/g, "").toLowerCase(); } catch (e) { return ""; } }; return p._style(); };
  const shown = (L) => { const V = L.palette ? L.palette.vars : null, css = L.theme === "light" ? SF_VARS_LIGHT : SF_VARS_DARK, get = (k) => (V ? V["--sf-" + k] : (css.match(new RegExp(`--sf-${k}:([^;]+);`)) || [])[1]);
    return { bg: get(L.theme === "light" ? "bg0" : "bg1"), main: L.hex || (!V && SF_ACCENTS.includes(L.accent) ? get(L.accent) : get("cyan")), get }; };
  const box = mk("details", "colors"), sum = mk("summary"), body = mk("div", "body"), foot = mk("div"), say = mk("div", "say"), tail = mk("div"); say.setAttribute("role", "status"); box.append(sum, body, foot, say, tail); box.open = ed._open.has("_colors");
  box.addEventListener("toggle", () => { if (box.open) ed._open.add("_colors"); else ed._open.delete("_colors"); });
  const name = "sfcol" + (sfColorBlock.n = (sfColorBlock.n || 0) + 1);
  let armed = "", armT = null, raf = null; const st = ed._colors || (ed._colors = { say: "", undo: null });
  // Writes in the configuration; `soft`: a colour being dragged, at most one update per frame and nothing rebuilt, so that the picker stays open.
  const write = (o, soft) => {
    for (const [k, v] of Object.entries(o)) if (v) c()[k] = v; else delete c()[k];
    st.say = ""; if (!soft) { cancelAnimationFrame(raf); raf = null; ed._emit(); draw(); return; }
    if (!raf) raf = requestAnimationFrame(() => { raf = null; ed._emit(); live(); });
  };
  let live = () => {};
  const picker = (value, label, put) => { const i = mk("input"); i.type = "color"; i.value = value; i.setAttribute("aria-label", label); i.title = label; i.addEventListener("input", () => put(i.value, true)); i.addEventListener("change", () => put(i.value, true)); return i; };
  // "Your choice → shown", only when they differ.
  const movedRow = () => { const r = mk("div", "row in"); r.setAttribute("role", "status"); return [r, (from, to) => { r.textContent = ""; if (!from || !to || from === to) { r.hidden = true; return; } r.hidden = false; r.append(dot(from, t("colors.picked")), "→", dot(to, t("colors.shown")), mk("span", "note", t("colors.moved"))); }]; };
  const press = async (what, act) => {
    if (armed !== what) { armed = what; clearTimeout(armT); armT = setTimeout(() => { armed = ""; if (box.isConnected) draw(); }, 8000); draw(what); return; }
    armed = ""; clearTimeout(armT);
    try { await act(); } catch (e) { st.say = e && e.code === "unauthorized" ? "colors.admin" : e && e.code === "unknown_command" ? "colors.old" : "colors.failed"; }
    draw(what);
  };
  const swap = async (next) => {   // gives `next` to all the cards; this card then follows them. Everything can be undone.
    const mine = {}, prev = sfShared.prev; for (const k of sfColorKeys(tag)) mine[k] = c()[k];
    const before = await sfShared.save(ed._hass, next); st.undo = { before, prev, mine, after: JSON.stringify(sfShared.value) };
    if (Object.keys(own()).length) { for (const k of sfColorKeys(tag)) delete c()[k]; ed._emit(); }
  };
  // Below the choices: the buttons for all the cards, what just happened, the way back.
  const ends = () => {
    foot.textContent = tail.textContent = ""; if (ed._nested || wall) return;
    const wide = (k, what, fn) => { const b = mk("button", "wide" + (armed === what ? " armed" : ""), armed === what ? t("colors.confirm") : t(k)); b.type = "button"; b.dataset.k = what; b.addEventListener("click", fn); return b; };
    const all = (k, what, next) => foot.append(wide(k, what, () => press(what, async () => { await swap(next()); st.say = "colors.all_done"; })));
    const now = JSON.stringify(sfShared.value), undo = st.undo && st.undo.after === now ? st.undo : null, admin = !(ed._hass && ed._hass.user && ed._hass.user.is_admin === false);   // someone else changed the colours since: nothing to undo here any more
    if (sfShared.status === "old") foot.append(mk("div", "note", t("colors.old")));
    else if (!admin) foot.append(mk("div", "note", t("colors.admin")));
    else {
      // What this card does not choose stays as it is on all the cards.
      if (Object.keys(own()).length) all("colors.all", "all", () => { const n = { ...sfShared.value, ...own() }; if (n.theme !== "custom") delete n.background; if (n.look !== "glass") delete n.glass; return n; });
      else if (!st.say) foot.append(mk("div", "note", t("colors.hint")));
      if (!undo && sfShared.prev && JSON.stringify(sfShared.prev) !== now) all("colors.back", "back", () => sfShared.prev);
      if (sfShared.value && !undo) all("colors.reset", "reset", () => null);
    }
    const txt = armed ? t("colors.all_ask") : st.say ? t(st.say) : ""; if (say.textContent !== txt) say.textContent = txt;
    if (undo && !armed) tail.append(wide("colors.undo", "undo", async () => { try { await sfShared.save(ed._hass, undo.before, undo.prev); st.undo = null; for (const [k, v] of Object.entries(undo.mine)) if (v) c()[k] = v; else delete c()[k]; ed._emit(); st.say = "colors.undone"; } catch (e) { st.say = "colors.failed"; } draw("m"); }));
  };
  const draw = (focus) => {
    const L = look(), S = shown(L), hadFocus = ed.shadowRoot && ed.shadowRoot.activeElement, key = focus || (hadFocus && box.contains(hadFocus) && hadFocus.dataset.k) || "";
    sum.textContent = ""; sum.append(mk("span", "t", t("colors.title")), dot(S.bg), dot(S.main)); body.textContent = ""; let moved = () => {};
    if (wall) body.append(mk("div", "note", t("colors.wall")));
    else {
      const g = mk("div"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", t("colors.title")); body.append(g);
      const cur = c().theme ? (SF_MODES.includes(c().theme) ? c().theme : "dark") : "";
      for (const [v, k] of [["", "colors.same"], ["dark", "common.dark"], ["light", "common.light"], ["auto", "colors.auto"], ["ha", "colors.ha"], ["custom", "colors.custom"]]) {
        const l = mk("label", "opt"), r = mk("input"); r.type = "radio"; r.name = name; r.checked = v === cur && (v !== "" || !c()[AC]); r.dataset.k = "m" + v;
        r.addEventListener("change", () => write(v === "custom" ? { theme: v, background: S.bg } : v ? { theme: v, background: "" } : { theme: "", background: "", [AC]: "" })); l.append(r, mk("span", "", t(k))); g.append(l);
        if (v === "ha" && cur === "ha") { const n = mk("div", "note", t("colors.ha_note")); n.style.marginInlineStart = "26px"; g.append(n); }
        if (v === "custom" && cur === "custom") {
          const row = mk("div", "row in"), bg = sfHex(c().background) || S.bg, [mr, mv] = movedRow(), p = picker(bg, t("colors.background"), (x, soft) => write({ background: x }, soft)); p.dataset.k = "bg";
          row.append(mk("span", "", t("colors.background")), p); g.append(row, mr); mv(bg, L.palette && L.palette.bg); moved = (N) => mv(sfHex(c().background), N.palette && N.palette.bg);
        }
      }
    }
    body.append(mk("div", "cap", t("colors.main")));
    const row = mk("div", "row"), cur = String(c()[AC] || "").toLowerCase(), hexNow = sfHex(cur), [mr2, mv2] = movedRow(); body.append(row, mr2);
    const no = mk("button", "none", t("colors.follow")); no.type = "button"; no.dataset.k = "a"; no.setAttribute("aria-pressed", String(!cur)); no.addEventListener("click", () => write({ [AC]: "" })); row.append(no);
    for (const a of SF_ACCENTS) { const b = mk("button", "dotb"), n = t("colors." + a); b.type = "button"; b.dataset.k = "a" + a; b.title = n; b.setAttribute("aria-label", n); b.setAttribute("aria-pressed", String(cur === a)); b.append(dot(L.palette && a === "cyan" ? sfPalette(L.palette.bg, "cyan").accent : S.get(a) && a !== "cyan" ? S.get(a) : (( L.theme === "light" ? SF_VARS_LIGHT : SF_VARS_DARK).match(/--sf-cyan:([^;]+);/) || [])[1])); b.addEventListener("click", () => write({ [AC]: a })); row.append(b); }
    const lab = mk("label", "opt"), pk = picker(hexNow || sfHex(S.main) || sfHex(cur) || S.main, t("colors.other"), (x, soft) => write({ [AC]: x }, soft)); pk.dataset.k = "other"; lab.append(pk, mk("span", "", t("colors.other"))); row.append(lab);
    const main = (N) => { const h = sfHex(c()[AC]); mv2(h, h && N.palette ? N.palette.accent : h); sum.replaceChildren(sum.firstChild, dot(shown(N).bg), dot(shown(N).main)); };
    { const h = hexNow; mv2(h, h && L.palette ? L.palette.accent : h); }
    // A colour being dragged: the picker stays, everything that depends on it follows.
    live = () => { const N = look(), a = String(c()[AC] || "").toLowerCase(); moved(N); main(N); no.setAttribute("aria-pressed", String(!a)); row.querySelectorAll(".dotb").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === "a" + a))); const same = body.querySelector('[data-k="m"]'); if (same) same.checked = !c().theme && !a; ends(); };
    body.append(mk("div", "note", t("colors.alerts")));
    if (!wall) {
      const pills = (cap, list, cur, put) => { const r = mk("div", "row"); r.setAttribute("role", "group"); r.setAttribute("aria-label", t(cap)); for (const [v, k, id] of list) { const b = mk("button", "none", t(k)); b.type = "button"; b.dataset.k = id; b.setAttribute("aria-pressed", String(v === cur)); b.addEventListener("click", () => write(put(v))); r.append(b); } body.append(mk("div", "cap", t(cap)), r); };
      const S2 = style(), lk = String(c().look || "").toLowerCase();
      pills("look.style", [["", "style.same", "s"], ["neon", "style.neon", "sneon"], ["calm", "style.calm", "scalm"], ["glass", "style.glass", "sglass"]], lk, (v) => ({ look: v, glass: "" }));
      if (S2.look === "glass") { pills("style.level", SF_GLASS_LEVELS.map((l) => [l, "style." + l, "g" + l]), S2.glass, (v) => ({ look: "glass", glass: v })); if (S2.glass === "clear") body.append(mk("div", "note", t("style.clear_note"))); body.append(mk("div", "note", t("style.note"))); }
    }
    ends();
    if (key) { const f = box.querySelector(`[data-k="${key}"]`) || (focus && box.querySelector('[data-k="undo"], [data-k="m"], button')); if (f) f.focus({ preventScroll: true }); }
  };
  draw(); ed._colorsDraw = () => { if (!raf) draw(); };
  return box;
}
