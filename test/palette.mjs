// The palette computed from two colours (src/05a-palette.js): readable whatever the user picks, warning colours that keep their meaning, no unsafe value.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src"), read = (f) => fs.readFileSync(path.join(src, f), "utf8");
const { sfGlassVars, sfGlassOver, SF_GLASS_LEVELS, sfHex, sfContrast, sfPalette, SF_VARS_DARK, SF_VARS_LIGHT } = vm.runInNewContext(read("05-styles.js") + "\n" + read("05a-palette.js") + "\n" + read("05ab-glass.js") + "\n;({ sfGlassVars, sfGlassOver, SF_GLASS_LEVELS, sfHex, sfContrast, sfPalette, SF_VARS_DARK, SF_VARS_LIGHT })");
const fails = [], need = (c, m) => { if (!c && fails.length < 40) fails.push(m); };
const names = (s) => [...s.matchAll(/(--sf-[a-z0-9-]+)\s*:/g)].map((m) => m[1]).sort().join();
const ch = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const tint = (f, b) => hex(ch(f).map((x, i) => x * 0.12 + ch(b)[i] * 0.88));
const hue = (h) => { const [r, g, b] = ch(h), M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (!d) return null; return (60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360; };
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
// a repeatable set: every hue and grey level, then the awkward ones
const bgs = ["#000000", "#ffffff", "#808080", "#0d2440", "#ffff00", "#ff0000", "#0000ff", "#1b1030", "#1a0308", "#4a0714", "#640a1c", "#ffd0d9", "#ffe1e7", "#ff9db0"];
for (let i = 0; i < 192; i++) bgs.push(hex([(i * 67) % 256, (i * 149 + 40) % 256, (i * 211 + 90) % 256]));
const accents = ["", "cyan", "amber", "green", "pink", "red", "#000000", "#ffffff", "#808080", "#ffff00", "#0000ff", "#ff8a3d", "#0d2440"];
const TEXT = ["text", "dim", "strong", "cyan", "amber", "red", "green", "grey-text", "orange", "heat", "cool", "dry", "fan", "auto", "pink", "yellow"];
for (const bg of bgs) for (const ac of [...accents, bg]) {
  const P = sfPalette(bg, ac), v = P.vars, on = ["bg0", "bg1", "bg2", "sheet0"].map((k) => v["--sf-" + k]), id = `${bg} + ${ac || "default"}`;
  need(names(Object.keys(v).map((k) => k + ":").join(";")) === names(SF_VARS_DARK), `${id}: not the same names as the built-in palette`);
  for (const k of TEXT) { const c = Math.min(...on.map((b) => sfContrast(v["--sf-" + k], b))); need(c >= 4.5, `${id}: ${k} ${v["--sf-" + k]} has contrast ${c.toFixed(2)}`); }
  const al = [0, 1, 2].map((i) => v["--sf-alert" + i]);   // the alert card and the message box
  for (const k of ["strong", "text", "dim", "red", "amber"]) { const c = Math.min(...al.map((b) => sfContrast(v["--sf-" + k], b))); need(c >= 4.5, `${id}: ${k} on an alert has contrast ${c.toFixed(2)}`); }
  const gap = Math.min(...al.slice(0, 2).map((x) => Math.hypot(...ch(x).map((y, i) => y - ch(P.bg)[i])))); need(gap >= 40, `${id}: an alert (${al[0]}, ${al[1]}) looks like the background ${P.bg} (gap ${gap.toFixed(0)})`);
  for (const k of ["cyan", "red", "amber", "green"]) { const x = v["--sf-" + k], c = Math.min(...on.map((b) => sfContrast(x, tint(x, b)))); need(c >= 4.5, `${id}: ${k} on its own tint has contrast ${c.toFixed(2)}`); }
  for (const k of ["cyan", "amber", "green", "red"]) need(sfContrast(v["--sf-on-accent"], v["--sf-" + k]) >= 4.5, `${id}: text on ${k} is not readable`);
  const base = P.theme === "dark" ? { red: "#ff4d6a", amber: "#ffb300", green: "#2bff88" } : { red: "#c8173d", amber: "#9a5700", green: "#08783f" };
  for (const [k, b] of Object.entries(base)) need(apart(hue(v["--sf-" + k]), hue(b)) <= 3, `${id}: ${k} became ${v["--sf-" + k]} (another hue)`);
  for (const k of ["cyan", "amber", "red", "green", "pink"]) need(v[`--sf-${k}-rgb`] === ch(v["--sf-" + k]).join(" "), `${id}: --sf-${k}-rgb does not match`);
}
need(sfPalette("#808080", "").bgMoved === true, "a middle grey must be moved");
need(sfPalette("#808080", "").bg !== "#808080", "a middle grey must be reported with its new value");
for (const [b, th] of [["#0d2440", "dark"], ["#1b1030", "dark"], ["#ffffff", "light"], ["#f6efe2", "light"]]) { const P = sfPalette(b, ""); need(P.theme === th && !P.bgMoved, `${b}: expected ${th}, not moved`); need(P.bg === b && Object.values(P.vars).includes(b), `${b}: the colour picked is not on the card`); }
need(sfPalette("#1b1030", "#ff8a3d").vars["--sf-cyan"] === "#ff8a3d" && !sfPalette("#1b1030", "#ff8a3d").accentMoved, "a readable main colour must be kept as is");
need(sfPalette("#ffffff", "#ffff00").accentMoved, "yellow on white must be moved");
for (const [i, o] of [["#ABC", "#aabbcc"], [" #A1b2C3 ", "#a1b2c3"], ["red;}", ""], ["#12", ""], ["#12345678", ""], [null, ""], [["#fff"], ""], [{}, ""], [123456, ""]]) need(sfHex(i) === o, `sfHex(${JSON.stringify(i)}) gave ${JSON.stringify(sfHex(i))}`);
need(names(SF_VARS_DARK) === names(SF_VARS_LIGHT), "the two built-in palettes do not have the same names");
// Glass: over black, white, every grey, the pure colours and a set of vivid ones, the texts keep 4.5:1 and the coloured values 3:1; the warning colours stay red, amber and green.
let nGlass = 0; const PICS = []; for (const r of [0, 85, 170, 255]) for (const g of [0, 85, 170, 255]) for (const b of [0, 85, 170, 255]) PICS.push([r, g, b]);
const tint12 = tint, glass = (look, tint, what) => { for (const lv of SF_GLASS_LEVELS) { const V = sfGlassVars(look, lv); nGlass++;
  for (const p of PICS) { const on = sfGlassOver(tint, look.theme, lv, p);
    for (const k of ["strong", "text", "dim", "grey-text"]) need(sfContrast(V["--sf-" + k], on) >= 4.5, `glass ${what} ${lv} over ${p}: ${k} ${sfContrast(V["--sf-" + k], on).toFixed(2)}`);
    for (const k of ["red", "amber", "green", "cyan", "orange"]) need(sfContrast(V["--sf-" + k], on) >= 3 && (k === "orange" || sfContrast(V["--sf-" + k], tint12(V["--sf-" + k], on)) >= 2.95), `glass ${what} ${lv} over ${p}: ${k} ${sfContrast(V["--sf-" + k], on).toFixed(2)}`); }
  const [r, a, g] = ["red", "amber", "green"].map((k) => hue(V["--sf-" + k])); need(r !== null && a !== null && g !== null && apart(r, a) >= 25 && apart(a, g) >= 40, `glass ${what} ${lv}: warning colours too close (${r}, ${a}, ${g})`); } };
for (const th of ["dark", "light"]) for (const ac of ["", "amber", "pink"]) glass({ theme: th, palette: null, hex: "", accent: ac }, new RegExp(`--sf-${th === "dark" ? "bg1" : "bg0"}:(#[0-9a-f]{6})`).exec(th === "dark" ? SF_VARS_DARK : SF_VARS_LIGHT)[1], th + ac);
for (const bg of bgs) for (const ac of ["", "#ff8a3d", "#0000ff"]) { const P = sfPalette(bg, ac); glass({ theme: P.theme, palette: P, hex: "", accent: ac }, P.bg, `${bg}/${ac}`); }
if (fails.length) { console.log(`FAIL palette: ${fails.length} problem(s)`); fails.forEach((f) => console.log(" - " + f)); process.exit(1); }
console.log(`OK: the colours stay readable (${bgs.length} backgrounds x ${accents.length + 1} main colours, ${nGlass} glass cards)`);
