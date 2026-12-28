#!/usr/bin/env node
// Writes src/01-look.js of the other SF card repositories (Controls, Heartbeat, Horizon, Trace, Copilot): the colours, the Glass style, the setting shared by all the SF cards and
// the "Colours and style" section of the editor, taken from this repository so that there is one source. Never edit the generated file: change src/ here and run this again.
//   node scripts/family-look.mjs ../SF-Horizon/src/01-look.js [more files]      --check: fail when a file is not up to date
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), src = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");
const must = (v, what) => { if (!v) { console.error("family-look: not found in src/: " + what); process.exit(1); } return v; };
const grab = (text, re, what) => must(text.match(re), what)[0];
const swap = (text, a, b) => { must(text.includes(a), a.slice(0, 80)); return text.split(a).join(b); };
const styles = src("05-styles.js"), base = src("07-base.js"), section = src("42a-editor-colors.js"), help = src("40-editor-helpers.js");
const vars = ["SF_VARS_DARK", "SF_VARS_LIGHT"].map((n) => grab(styles, new RegExp("const " + n + " = `[^`]*`;"), n)).join("\n");
const method = (name) => grab(base, new RegExp("^  " + name + "\\([^)]*\\) \\{(?:.*\\}$|[\\s\\S]*?^  \\}$)", "m"), name);
let block = section.slice(section.indexOf("const SF_ED_COLORS_CSS"));
block = swap(block, 'document.createElement("sf-ledger-card")', "new SfEye(null)");
block = swap(block, "getComputedStyle(ed)", "getComputedStyle(ed.host)");
block = swap(block, 'p._cssOpt = (n) => { try { return getComputedStyle(ed.host).getPropertyValue(n).trim().replace(/[\'"]/g, "").toLowerCase(); } catch (e) { return ""; } };', "p._host = ed.host;");
const edCss = help.slice(help.indexOf("const SF_ED_CSS = `"), help.indexOf("`;", help.indexOf("const SF_ED_CSS = `"))).split("\n").filter((l) => /^  (:host \{|details|summary|\.body|button(:hover)? \{|  color:var\(--primary)/.test(l)).join("\n");
const T = {}; for (const m of src("03-i18n-data.js").matchAll(/^  "((?:colors|style)\.\w+|look\.style|common\.(?:dark|light))": (\[.*\]),$/gm)) if (m[1] !== "colors.wall") T[m[1]] = JSON.parse(m[2]);
must(Object.keys(T).length > 40, "texts");
const out = `// GENERATED from https://github.com/khrom06/SF-Cards by scripts/family-look.mjs. Do not edit here: every SF card repository has the same file.
// Colours, Glass style, the setting shared by all the SF cards (one value kept by Home Assistant) and the "Colours and style" section of the editors.
const SFLook = (() => {
${vars}
${src("05a-palette.js")}${src("05ab-glass.js")}${src("05b-shared-theme.js")}
const sfCanon = (t) => t;
// Which look a card has, and where it comes from. \`host\`: the card (or the editor); its configuration and Home Assistant are given at each reading.
class SfEye {
  constructor(host) { this._host = host; this.localName = "sf-card"; this._config = {}; this._hass = null; this._k = undefined; this._o = {}; }
${["_look", "_style", "_haColor"].map(method).join("\n")}
  // A variable of the Home Assistant theme, read once per theme. These cards follow the day and night of Home Assistant when nothing is chosen.
  _cssOpt(name) {
    const h = this._host, none = name === "--sf-theme" ? "auto" : "", key = sfThemeKey(this._hass);
    if (!h || !h.isConnected) return none;
    if (this._k !== key) {   // Home Assistant writes the variables a moment after it announces the theme: read once more, a little later
      const first = this._k === undefined; this._k = key; this._o = {}; if (!first) setTimeout(() => { this._o = {}; if (h.isConnected && h._sfShared) h._sfShared(); }, 300);
    }
    if (!(name in this._o)) { try { this._o[name] = getComputedStyle(h).getPropertyValue(name).trim().replace(/['"]/g, "").toLowerCase(); } catch (e) { return none; } }
    return this._o[name] || none;
  }
}
// One per card. The card calls join() and leave() when it enters and leaves the page, hass() at each update (gives a text that changes with the look), paint() before drawing,
// and has a method _sfShared(), called when the look of all the cards has changed.
function card(host) {
  const eye = new SfEye(host); let had = {}; const read = (c, h) => { eye._config = c || {}; eye._hass = h; return [eye._look(), eye._style()]; };
  const set = (k, v) => { if ((host.getAttribute(k) || "") !== v) { if (v) host.setAttribute(k, v); else host.removeAttribute(k); } }, flag = (k, on) => { if (on !== host.hasAttribute(k)) host.toggleAttribute(k, on); };
  return {
    join() { eye._k = undefined; sfShared.join(host); }, leave() { sfShared.leave(host); },
    hass(c, h) { if (host.isConnected) sfShared.hass(h); const [L, S] = read(c, h); return [L.theme, L.palette ? L.palette.bg + L.palette.accent : "", L.accent, L.hex, S.look, S.glass].join(); },
    paint(c, h) {
      const [L, S] = read(c, h), V = S.glass ? sfGlassVars(L, S.glass) : L.palette ? L.palette.vars : null;
      set("theme", L.theme); set("look", S.look === "neon" ? "" : S.look); set("glass", S.glass); set("accent", !L.palette && ["amber", "green", "pink", "red"].includes(L.accent) ? L.accent : ""); flag("colors", !!L.palette);
      flag("in-glass", !!S.glass && getComputedStyle(host).getPropertyValue("--sf-in-glass").trim() === sfGlassKey(V, S.glass));
      had = sfPaint(host, V ? { vars: V["--sf-auto"] ? { ...V, "--sf-violet": V["--sf-auto"], "--sf-violet-rgb": sfRgb(V["--sf-auto"]).join(" ") } : V } : L, had);
      return { theme: L.theme, look: S.look, glass: S.glass };
    },
  };
}
const css = \`
  :host([look="glass"]) { --sf-white-rgb:255 255 255; --sf-shade-rgb:0 0 0; } :host([look="glass"][theme="light"]) { --sf-shade-rgb:40 90 125; }
\${SF_GLASS_CSS}\`;
const TEXTS = ${JSON.stringify(T).replace(/\],"/g, '],\n  "')};
const LANGS = ["fr", "en", "es", "de", "nl", "it", "pt", "pl", "ru", "zh", "ar"];
${edCss.replace(/^/, "const SF_ED_BASE_CSS = `\n")}
\`;
${block}
// The section, for an editor made with <ha-form>. \`change(options)\` receives the five options of the look ("" = to be removed).
function section(tag, change) {
  const host = document.createElement("div"), root = host.attachShadow({ mode: "open" }), keys = sfColorKeys(tag); let lang = "en", box = null, sent = "";
  root.innerHTML = \`<style>\${SF_ED_BASE_CSS}\${SF_ED_COLORS_CSS}</style>\`;
  const pick = (c) => { const o = {}; for (const k of keys) o[k] = c && c[k] ? c[k] : ""; return o; };
  const ed = { localName: tag + "-editor", _config: {}, _hass: null, _open: new Set(), shadowRoot: root, host, _t: (k) => { const r = TEXTS[k], i = LANGS.indexOf(lang); return r ? r[i < 0 ? 1 : i] || r[1] : k; },
    _emit() { const o = pick(ed._config); sent = JSON.stringify(o); change(o); } };
  const draw = () => { if (box) ed._colorsDraw(); else { box = sfColorBlock(ed); root.append(box); } }, me = { _sfShared: () => { if (box) ed._colorsDraw(); } };
  return {
    el: host, keys, join() { sfShared.join(me); sfShared.hass(ed._hass); }, leave() { sfShared.leave(me); },
    set(c, h, l) {
      const was = sfThemeKey(ed._hass), admin = ed._hass && ed._hass.user && ed._hass.user.is_admin, o = pick(c), js = JSON.stringify(o), other = lang !== l; ed._hass = h; lang = l; if (host.isConnected) sfShared.hass(h);
      const moved = js !== JSON.stringify(pick(ed._config)) && js !== sent; if (moved) for (const k of keys) if (o[k]) ed._config[k] = o[k]; else delete ed._config[k];
      host.dir = l === "ar" ? "rtl" : "ltr"; if (!box || moved || other || was !== sfThemeKey(h) || admin !== (h && h.user && h.user.is_admin)) draw();
    },
  };
}
return { card, css, section, shared: sfShared };
})();
`;
const args = process.argv.slice(2), check = args.includes("--check"), files = args.filter((a) => a !== "--check"); if (!files.length) { process.stdout.write(out); process.exit(0); }
let stale = 0; for (const f of files) { if (check) { if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== out) { console.error("not up to date: " + f); stale = 1; } } else { fs.writeFileSync(f, out); console.log(`${f}: ${out.length} characters`); } }
process.exit(stale);
