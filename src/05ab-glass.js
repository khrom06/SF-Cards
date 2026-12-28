// Loaded before src/05b-shared-theme.js, which reads the saved look as soon as the page opens.
// The "Glass" style: a card one can see through, in three levels. What is behind the card is not known (a photo, a gradient), so the readable colours are worked out for the worst case:
// a white picture behind a dark card, a black one behind a light card. The filter first brings the picture towards the colour of the card, then the card is laid over it.
const SF_LOOKS = ["neon", "calm", "glass"], SF_GLASS_LEVELS = ["frosted", "balanced", "clear"];
// [opacity of the card, blur in px, brightness and contrast given to the picture behind, saturation]
const SF_GLASS = {
  dark: { frosted: [0.76, 26, 0.6, 1, 1.4], balanced: [0.46, 14, 0.52, 1, 1.7], clear: [0.18, 4, 0.42, 1, 2] },
  light: { frosted: [0.8, 26, 1.3, 0.6, 1.4], balanced: [0.5, 14, 1.3, 0.5, 1.9], clear: [0.34, 4, 1.4, 0.42, 2.3] },
};
const SF_GLASS_SHINE = { dark: 0.07, light: 0.16 };   // the white reflection at the top of the card
const sfGlassFilter = (g) => `blur(${g[1]}px) contrast(${g[3]}) brightness(${g[2]}) saturate(${g[4]})`;
// The colour of the glass over a white (255) or black (0) picture.
function sfGlassOver(bg, theme, level, pic) {
  const g = SF_GLASS[theme][level], p = Math.min(255, Math.max(0, ((pic / 255 - 0.5) * g[3] + 0.5) * g[2] * 255)), c = sfRgb(bg).map((x) => x * g[0] + p * (1 - g[0]));
  return sfToHex(c);
}
const sfPalVars = (css) => { const o = {}; for (const [, k, v] of css.matchAll(/--sf-([a-z0-9-]+):\s*([^;]+);/g)) o["--sf-" + k] = sfHex(v) || v; return o; };
// The variables of a card with the glass style: those of its look, with the texts fitted to the glass (4.5:1 for texts, 3:1 for the coloured values, which are large or doubled by an icon).
const sfGlassSeen = new Map();
function sfGlassVars(look, level) {
  const key = [look.theme, level, look.palette ? look.palette.bg + look.palette.accent : "", look.hex, look.accent].join("|"), hit = sfGlassSeen.get(key); if (hit) return hit;
  const dark = look.theme !== "light", base = look.palette ? look.palette.vars : sfPalVars(dark ? SF_VARS_DARK : SF_VARS_LIGHT), V = look.palette ? { ...base } : {}, get = (k) => base["--sf-" + k];
  const tint = get(dark ? "bg1" : "bg0"), th = dark ? "dark" : "light", w = sfGlassOver(tint, th, level, dark ? 255 : 0), on = [w, dark ? sfMix(sfToHex([255, 255, 255]), w, SF_GLASS_SHINE.dark) : w, tint];
  const put = (k, c, min) => { const x = sfFit(c, on, dark, min); V["--sf-" + k] = x; if (get(k + "-rgb")) V["--sf-" + k + "-rgb"] = sfRgb(x).join(" "); };
  put("strong", get("strong"), 4.5); put("text", get("text"), 4.5); put("dim", get("dim"), 4.5); put("grey-text", get("grey-text"), 4.5);
  for (const k of ["amber", "red", "green", "pink", "orange", "heat", "cool", "dry", "fan", "auto", "yellow"]) put(k, get(k), 3);
  put("cyan", look.palette ? look.palette.accent : look.hex || (SF_ACCENTS.includes(look.accent) ? get(look.accent) : get("cyan")), 3);
  V["--sf-glass-rgb"] = sfRgb(tint).join(" ");
  if (sfGlassSeen.size > 60) sfGlassSeen.clear(); sfGlassSeen.set(key, V); return V;
}
// Alerts stay opaque. Without blur (old browser) or when the device asks for less transparency, the card is almost opaque.
const SF_GLASS_ON = [".hud:not(.alert)", ".tiles.pads > .tile"], sfGlassSel = (host) => SF_GLASS_ON.map((s) => `:host(${host}) ${s}`).join(", ");
const SF_GLASS_CSS = `
  ${sfGlassSel('[look="glass"]')} { --gl:.94; border-radius:24px; border:1px solid rgb(var(--sf-white-rgb) / .24); background:linear-gradient(160deg, rgb(var(--sf-white-rgb) / ${SF_GLASS_SHINE.dark}), transparent 45%), rgb(var(--sf-glass-rgb) / var(--gl));
    box-shadow:inset 0 1.5px 0 rgb(var(--sf-white-rgb) / .45), inset 0 -1px 0 rgb(var(--sf-white-rgb) / .14), 0 10px 28px rgb(var(--sf-shade-rgb) / .3); }
  ${sfGlassSel('[look="glass"][theme="light"]')} { border-color:rgb(var(--sf-white-rgb) / .75); background:linear-gradient(160deg, rgb(var(--sf-white-rgb) / ${SF_GLASS_SHINE.light}), transparent 45%), rgb(var(--sf-glass-rgb) / var(--gl)); box-shadow:inset 0 1.5px 0 rgb(var(--sf-white-rgb) / .95), 0 10px 28px rgb(var(--sf-shade-rgb) / .18); }
  :host([look="glass"]) .hud.alert { border-radius:24px; }
  :host([look="glass"]) .hud::after, :host([look="glass"]) .c { display:none; }
  :host([look="glass"]) .head { letter-spacing:.08em; color:var(--sf-text); }
  :host([look="glass"]) .dot { animation:none; box-shadow:none; }
  :host([look="glass"]) * { text-shadow:none !important; }
  :host([look="glass"]) .btn { border-radius:14px; background:rgb(var(--sf-white-rgb) / .08); border-color:rgb(var(--sf-white-rgb) / .22); }
  :host([look="glass"][theme="light"]) .btn { background:rgb(var(--sf-white-rgb) / .4); border-color:rgb(var(--sf-white-rgb) / .7); }
  :host([look="glass"]) .btn.on { background:rgb(var(--sf-cyan-rgb) / .16); border-color:rgb(var(--sf-cyan-rgb) / .7); box-shadow:none; }
  @supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)) {
${["dark", "light"].map((th) => SF_GLASS_LEVELS.map((l) => { const g = SF_GLASS[th][l], f = sfGlassFilter(g); return `    ${sfGlassSel(`[glass="${l}"]${th === "light" ? '[theme="light"]' : ""}`)} { --gl:${g[0]}; -webkit-backdrop-filter:${f}; backdrop-filter:${f}; }`; }).join("\n")).join("\n")}
  }
  @media (prefers-reduced-transparency: reduce) { ${sfGlassSel('[look="glass"][glass]')} { --gl:1; -webkit-backdrop-filter:none; backdrop-filter:none; } }
`;
