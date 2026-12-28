// Reliability rules on the readable src/*.js concatenation (patterns that have already frozen a browser or leaked in production). Scans src/, not
// dist/sf-cards.js: since dist/ is minified (scripts/build.mjs), line numbers and identifier names there no longer mean anything for these checks.
// Non-zero exit code if a rule fails.
const fs = require("fs");
const path = require("path");
const srcDir = path.join(__dirname, "..", "src");
const srcFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith(".js")).sort();
// lines[] / fileOfLine[] / lineOfLine[]: built file by file (not by splitting a joined string) so the file:line of each concatenation line is exact,
// with one blank separator line kept between files (its position is never matched by the rules below, which all look for real code).
const lines = [], fileOfLine = [], lineOfLine = [];
srcFiles.forEach((f, fi) => {
  const fileLines = fs.readFileSync(path.join(srcDir, f), "utf8").split("\n");
  fileLines.forEach((l, j) => { lines.push(l); fileOfLine.push(f); lineOfLine.push(j + 1); });
  if (fi < srcFiles.length - 1) { lines.push(""); fileOfLine.push(f); lineOfLine.push(fileLines.length + 1); }
});
const src = lines.join("\n"), bad = [];
const at = (i) => `src/${fileOfLine[i] || "?"}:${lineOfLine[i] ?? i + 1}`;
// 1. `:scope` matches nothing in a ShadowRoot (Chrome / WebKit): an existence test that uses it always answers "absent" (endless loop observed on 2026-11-03).
lines.forEach((l, i) => { if (/(shadowRoot|\broot|\bsr)\.querySelector(All)?\(\s*["'`]:scope/.test(l)) bad.push(`${at(i)} : ":scope" on a shadow root (never matches)`); });
// 2. Every setInterval stored in this.X must have its clearInterval(this.X).
for (const m of src.matchAll(/this\.(_\w+)\s*=\s*setInterval\(/g)) if (!new RegExp(`clearInterval\\(this\\.${m[1]}\\b`).test(src)) bad.push(`setInterval stored in this.${m[1]} without a matching clearInterval`);
for (const m of src.matchAll(/(^|[^.\w=])setInterval\(/gm)) { const i = src.slice(0, m.index).split("\n").length - 1; if (!/=\s*setInterval\(/.test(lines[i])) bad.push(`${at(i)} : setInterval whose id is not kept (cannot be stopped)`); }
// 3. Global listeners (window / document): each one must be removed somewhere with the same event name.
for (const m of src.matchAll(/(window|document)\.addEventListener\(\s*"([\w-]+)"/g)) if (!new RegExp(`${m[1]}\\.removeEventListener\\(\\s*"${m[2]}"`).test(src)) bad.push(`${m[1]}.addEventListener("${m[2]}") never removed`);
// 4. MutationObserver: a single known use (sfRedReq). Any new observer must be reviewed (risk of looping on its own mutation) then added here.
const mo = (src.match(/new MutationObserver\(/g) || []).length;
if (mo !== 1) bad.push(`${mo} MutationObserver (1 expected: sfRedReq) — review the new one, then update this rule`);
// 5. HA bus subscriptions: every subscribeMessage / subscribeEvents must be called behind a failure guard (no reconnection on every hass update).
lines.forEach((l, i) => { if (/subscribe(Message|Events)\(/.test(l) && !/_fcFail|await this\._hass/.test(lines.slice(Math.max(0, i - 12), i + 1).join("\n"))) bad.push(`${at(i)} : subscription without a visible failure guard`); });
// 6. Colours go through the theme tokens (var(--sf-*)): a hard-coded colour in a card module would stay dark-themed in the light theme.
// Allowed: the token definitions (05-styles), the dark-only wall-panel card, editor chrome, i18n/fonts, black used for masks / image overlays / shadows,
// colour examples in comments, and the few values listed below.
{
  const fs2 = require("fs"), path2 = require("path"), dir = path2.join(__dirname, "..", "src");
  const skip = /^(05-styles|05a-palette|25-wallpanel|40-editor-helpers|44-editor-required|45-editor-register|46-validate|02-fonts|03-i18n-data|06-config-normalise)\.js$/;
  const allowed = new Set(["#000", "rgba(0,0,0,.18)", "rgba(0,0,0,.55)", "rgba(0,0,0,.0)", "#03080f", "#e07a4f"]);
  for (const f of fs2.readdirSync(dir).filter((x) => x.endsWith(".js") && !skip.test(x))) {
    fs2.readFileSync(path2.join(dir, f), "utf8").split("\n").forEach((l, i) => {
      const t = l.trim(); if (t.startsWith("*") || t.startsWith("//") || t.startsWith("/*")) return;
      for (const m of l.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d[^)]*\)/g)) if (!allowed.has(m[0].replace(/\s/g, ""))) bad.push(`src/${f}:${i + 1}: hard-coded colour ${m[0]} (use a var(--sf-*) token)`);
    });
  }
}
// 7. Contrast (WCAG 2.2 AA, 4.5:1 for text): every palette colour that is used for text must reach it on the three backgrounds of the card gradient,
// in both themes. `grey` (decorative strokes, dots and dimmed icons, dark palette) is a known, documented exception: see docs/audit/07-accessibility-and-ux.md.
// Text in the "inactive" look uses `grey-text` instead, which must reach 4.5:1 in both themes.
{
  const fs3 = require("fs"), path3 = require("path"), css = fs3.readFileSync(path3.join(__dirname, "..", "src", "05-styles.js"), "utf8");
  const pal = (name) => { const m = css.match(new RegExp("const " + name + " = `([^`]*)`")); const o = {}; if (m) for (const [, k, v] of m[1].matchAll(/--sf-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) o[k] = v; return o; };
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const text = ["text", "dim", "strong", "cyan", "amber", "red", "green", "grey", "grey-text", "orange", "heat", "cool", "dry", "fan", "auto", "pink", "yellow"];
  for (const [theme, name, skip] of [["dark", "SF_VARS_DARK", ["grey"]], ["light", "SF_VARS_LIGHT", []]]) {
    const P = pal(name); if (!P.bg0) { bad.push(`05-styles: palette ${name} not found (contrast rule cannot run)`); continue; }
    for (const k of text) if (P[k] && !skip.includes(k)) { const worst = Math.min(...["bg0", "bg1", "bg2", "sheet0"].map((b) => cr(P[k], P[b]))); if (worst < 4.5) bad.push(`05-styles: --sf-${k} (${P[k]}) has contrast ${worst.toFixed(2)}:1 in the ${theme} theme (< 4.5:1 for text)`); }
    // An accent word on its own 12 % tint (a chip, a banner: `rgb(var(--sf-x-rgb) / .12)` over the card background) is the hardest case. Measured 2026-12-21: with the
    // canonical tokens every accent reaches 4.5:1 there, except the red of the dark theme (4.34:1 on bg0, 5.3 on bg1 / bg2); its floor is 4.3 so that it cannot get worse.
    const mix = (fg, bg, a) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * a + parseInt(bg.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, "0")).join("");
    for (const k of ["cyan", "amber", "red", "green"]) if (P[k]) { const floor = theme === "dark" && k === "red" ? 4.3 : 4.5, worst = cr(P[k], mix(P[k], P.bg0, 0.12)); if (worst < floor) bad.push(`05-styles: --sf-${k} (${P[k]}) on its own 12 % tint has contrast ${worst.toFixed(2)}:1 in the ${theme} theme (< ${floor}:1)`); }
    // The canonical palette of the SF family (kept identical in every SF repository): the tokens that had to move to pass the measure above.
    const canon = theme === "dark" ? { red: "#ff4d6a" } : { cyan: "#006f84", amber: "#9a5700" };
    for (const [k, v] of Object.entries(canon)) if (P[k] !== v) bad.push(`05-styles: --sf-${k} is ${P[k]} in the ${theme} theme, the canonical token of the SF family is ${v}`);
  }
}
// 8. Versions: the version announced by the code (bootstrap, console banner) is the one at the top of the changelog (the release script tags the same one).
{
  const fs4 = require("fs"), path4 = require("path"), root = path4.join(__dirname, "..");
  const top = (fs4.readFileSync(path4.join(root, "CHANGELOG.md"), "utf8").match(/^## \[(\d+\.\d+\.\d+)\]/m) || [])[1];
  if (!top) bad.push("CHANGELOG.md: no `## [x.y.z]` heading found");
  else {
    const seen = [];
    for (const f of ["01-bootstrap.js", "45-editor-register.js"]) for (const m of fs4.readFileSync(path4.join(root, "src", f), "utf8").matchAll(/SF_CARDS_VERSION = "(\d+\.\d+\.\d+)"|\(v(\d+\.\d+\.\d+)\)|%c v(\d+\.\d+\.\d+) /g)) seen.push([f, m[1] || m[2] || m[3]]);
    if (seen.length < 3) bad.push(`version strings: expected at least 3 in 01-bootstrap / 45-editor-register, found ${seen.length}`);
    for (const [f, v] of seen) if (v !== top) bad.push(`src/${f}: version ${v} differs from the top of CHANGELOG.md (${top})`);
  }
}
// 9. The card contract: a card is not finished until it has what every other card has. The registry (src/30-registry.js) is the list of cards; for each one:
// a full fixture (test/fixtures.js `FULL`, which puts it in every generic test: render, security, editors, lifecycle, robustness, accessibility, taint),
// an editor specification, a "required configuration" rule (or an entry in the list of cards that work with no configuration below), and a mention in the
// README and in the live demo (under its themed name when it has one). Adding a card without one of these fails here, not in review.
{
  const fs5 = require("fs"), path5 = require("path"), rd = (f) => fs5.readFileSync(path5.join(__dirname, "..", f), "utf8");
  const reg = rd("src/30-registry.js"), rules = rd("src/04-config-rules.js"), fx = rd("test/fixtures.js"), specs = rd("src/41-editor-specs.js"), readme = rd("README.md"), demo = rd("docs/index.html");
  const tags = [...reg.matchAll(/\["(sf-[a-z0-9-]+-card)", Sf/g)].map((m) => m[1]);
  const alias = {}; for (const m of (rules.match(/const SF_ALIAS = \{([^}]*)\}/) || ["", ""])[1].matchAll(/"([a-z0-9-]+)": "([a-z0-9-]+)"/g)) alias[m[2]] = m[1];
  const noConfigNeeded = ["sf-bridge-card", "sf-cells-card", "sf-automations-card"];   // they show something useful with an empty configuration
  if (tags.length < 29) bad.push(`registry: expected at least 29 cards, found ${tags.length}`);
  for (const t of tags) {
    const names = [t, alias[t]].filter(Boolean);
    if (!new RegExp(`"${t}"\\s*:`).test(fx)) bad.push(`${t}: no full fixture in test/fixtures.js (FULL)`);
    if (!new RegExp(`"${t}"\\s*:\\s*\\{`).test(specs)) bad.push(`${t}: no editor specification in src/41-editor-specs.js`);
    if (!noConfigNeeded.includes(t) && !new RegExp(`"${t}"\\s*:\\s*\\(`).test(rules)) bad.push(`${t}: no required-configuration rule in src/04-config-rules.js (or add it to the no-configuration list in test/lint.js, with a reason)`);
    if (!names.some((n) => readme.includes(n))) bad.push(`${t}: not mentioned in README.md`);
    if (!names.some((n) => demo.includes(n))) bad.push(`${t}: not shown in the live demo docs/index.html`);
  }
}
// 10. The health-check engine is shared: sfChecks / sfCheckEval are plain top-level functions of src/14-bridge.js (the bridge, the launcher and the
// health card all call them), and the launcher no longer builds a throw-away sf-health-card just to borrow its verdict.
{ const br = fs.readFileSync(path.join(srcDir, "14-bridge.js"), "utf8"), la = fs.readFileSync(path.join(srcDir, "22-launcher.js"), "utf8");
  for (const fn of ["sfChecks", "sfCheckEval"]) if (!new RegExp(`^function ${fn}\\(`, "m").test(br)) bad.push(`src/14-bridge.js: top-level function ${fn} missing (shared health-check engine)`);
  if (/createElement\(\s*["'`]sf-health-card/.test(la)) bad.push("src/22-launcher.js: creates an sf-health-card element (use sfChecks / sfCheckEval)");
}
// 11. Help (src/47-help.js): every card that has help is a real card with an editor, every text it names exists in the 11 languages (none empty, none
// copied unchanged from another language, none too long to sit under an option), and every option it explains is a field of that card's editor.
{ const help = fs.readFileSync(path.join(srcDir, "47-help.js"), "utf8"), i18n = fs.readFileSync(path.join(srcDir, "03-i18n-data.js"), "utf8"), specs = fs.readFileSync(path.join(srcDir, "41-editor-specs.js"), "utf8");
  const hm = /const SF_HELP = (\{[\s\S]*?\n\});/.exec(help), tm = /const SF_T = (\{[\s\S]*?\n\});/.exec(i18n);
  if (!hm || !tm) bad.push("src/47-help.js or src/03-i18n-data.js: SF_HELP / SF_T not found");
  else {
    const H = new Function(`return ${hm[1]}`)(), T = new Function(`return ${tm[1]}`)(), ids = (o) => (typeof o === "string" ? [o] : Array.isArray(o) ? o.flatMap(ids) : o && typeof o === "object" ? Object.values(o).flatMap(ids) : []);
    for (const [tag, h] of Object.entries(H)) {
      if (!new RegExp(`^  "${tag}": \\{`, "m").test(specs)) bad.push(`src/47-help.js: ${tag} has no editor specification`);
      for (const k of ["title", "intro", "opts", "example"]) if (!h[k]) bad.push(`src/47-help.js: ${tag} has no "${k}"`);
      const spec = (new RegExp(`^  "${tag}": \\{[\\s\\S]*?\\n  \\},`, "m").exec(specs) || [""])[0];
      for (const [name, id] of h.opts || []) if (!new RegExp(`sf[A-Za-z]+\\("${name}"|"${name}"\\s*:`).test(spec)) bad.push(`src/47-help.js: ${tag}: option "${name}" is not a field of its editor`);
      for (const id of ids([h.title, h.intro, h.notes, h.itemLabel, (h.opts || []).map((o) => o[1])])) {
        const v = T[id]; if (!v) { bad.push(`src/47-help.js: ${tag}: text id "${id}" is not in the text table`); continue; }
        if (v.length !== 11 || v.some((x) => typeof x !== "string" || !x.trim())) bad.push(`${id}: needs the 11 languages, none empty`);
        else { if (id.startsWith("help.") && (v.slice(1).some((x) => x === v[0]) || v.slice(2).some((x) => x === v[1])) && !/^help\.ui\.(page|language)$|^help\.open$/.test(id)) bad.push(`${id}: a language repeats the French or English text (untranslated?)`); if (v.some((x) => x.length > 260)) bad.push(`${id}: a text is longer than 260 characters (it sits under one option)`); }
      }
    }
    for (const id of Object.keys(T)) if (id.startsWith("help.") && !new RegExp(`"${id.replace(/\./g, "\\.")}"`).test(help) && !/^help\.(open|open_tip|ui\.)/.test(id)) bad.push(`${id}: a help text that nothing uses`);
  }
}
// 12. An <img> whose address comes from an entity (camera snapshots, album art, a robot's map) must not send the dashboard's address as a referrer to the
// server that serves it: every <img> of the cards says referrerpolicy="no-referrer".
lines.forEach((l, i) => { if (/<img[\s>]/.test(l) && !/^\s*(\/\/|\*)/.test(l) && !/referrerpolicy="no-referrer"/.test(l)) bad.push(`${at(i)} : <img> without referrerpolicy="no-referrer"`); });
// 13. Text in the "inactive" look uses --sf-grey-text (4.5:1, rule 7), not --sf-grey (decorative: 2.9 to 3.7:1 on the dark theme). A `color:` that takes SF_C.grey
// is flagged (a comparison with SF_C.grey is not a use); the only decorative exception is the charger plug icon of the hangar card.
lines.forEach((l, i) => {
  if (/\.(muted|nofeed)\s*\{[^}]*color:\s*\$\{SF_C\.grey\}/.test(l)) bad.push(`${at(i)} : text colour uses SF_C.grey (use SF_C.greyText)`);
  else if (!/class="plug/.test(l) && /(^|[^-\w])color:\s*\$\{[^}]*SF_C\.grey(?!Text)/.test(l.replace(/[=!]==?\s*SF_C\.grey(?!Text)/g, ""))) bad.push(`${at(i)} : a text colour takes SF_C.grey (use SF_C.greyText; SF_C.grey is for strokes and icons)`);
});
// 14. Text is at least 12 px: a card read on a phone or a wall tablet must not carry 8 to 11 px content (labels, sub-lines, chips, axis labels). The wall-panel card,
// which is a fixed 480 x 480 screen with its own scale, and drawings (SVG attributes) are not CSS text of the cards and are not concerned.
lines.forEach((l, i) => { if (/^\s*(\/\/|\*)/.test(l)) return; const m = l.match(/font-size:\s*((?:[0-9]|1[01])(?:\.[0-9]+)?)px/); if (m && !/25-wallpanel/.test(at(i))) bad.push(`${at(i)} : font-size ${m[1]}px (12px is the minimum for text)`); });
// 15. The link of the "no power sensor" tip points at a heading that exists in docs/cards.md (GitHub makes the anchor from the heading: lower case, spaces to hyphens,
// punctuation dropped), and the documentation says what the "N entities not found" line means.
{
  const rd = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), url = (rd("src/07-base.js").match(/const SF_DOCS_SENSORS = "([^"]+)"/) || [])[1], docs = rd("docs/cards.md");
  if (!url) bad.push("SF_DOCS_SENSORS (the link of the no-power-sensor tip) not found in src/07-base.js");
  else {
    const [page, anchor] = url.split("#"), slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");
    if (!/\/docs\/cards\.md$/.test(page) || !docs.split("\n").some((l) => /^#{1,6} /.test(l) && slug(l.replace(/^#+ /, "")) === anchor)) bad.push(`SF_DOCS_SENSORS ${url}: no heading of docs/cards.md makes the anchor #${anchor}`);
  }
  if (!/(entity|entities) not found/.test(docs) || !/(entity|entities) not found/.test(rd("README.md"))) bad.push("README.md and docs/cards.md must explain the \"N entities not found\" line");
}
if (bad.length) { console.log("FAIL lint: " + bad.length + " problem(s)"); bad.forEach((b) => console.log(" - " + b)); process.exit(1); }
console.log("OK: reliability rules respected");
