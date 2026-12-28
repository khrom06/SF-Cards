// Loaded before src/05b-shared-theme.js, which reads the saved look as soon as the page opens.
// The "Glass" style: a card one can see through, in three levels. What is behind the card is not known (a photo, a gradient), so the readable colours are worked out for the worst case:
// a white or a vivid picture behind a dark card, a black one behind a light card. The filter first brings the picture towards the colour of the card, then the card is laid over it.
const SF_LOOKS = ["neon", "calm", "glass"], SF_GLASS_LEVELS = ["frosted", "balanced", "clear"];
// [opacity of the card, blur in px, brightness and contrast given to the picture behind, saturation]
const SF_GLASS = {
  dark: { frosted: [0.76, 26, 0.6, 1, 1.4], balanced: [0.46, 14, 0.44, 1, 1.7], clear: [0.18, 4, 0.36, 1, 2] },
  light: { frosted: [0.8, 26, 1.3, 0.6, 1.4], balanced: [0.5, 14, 1.3, 0.5, 1.9], clear: [0.34, 4, 1.4, 0.42, 2.3] },
};
const SF_GLASS_SHINE = { dark: 0.07, light: 0.16 };   // the white reflection at the top of the card
const sfGlassFilter = (g) => `blur(${g[1]}px) contrast(${g[3]}) brightness(${g[2]}) saturate(${g[4]})`;
// The colour of the glass over a picture of one colour [r, g, b], computed as the browser does (each step stays between 0 and 1).
function sfGlassOver(bg, theme, level, pic) {
  const g = SF_GLASS[theme][level], k = (x) => Math.min(1, Math.max(0, x)), n = g[4], [r, v, b] = pic.map((x) => k(k((x / 255 - 0.5) * g[3] + 0.5) * g[2])), grey = (0.213 * r + 0.715 * v + 0.072 * b) * (1 - n);
  const c = sfRgb(bg), p = [r, v, b].map((x) => k(grey + x * n) * 255); return sfToHex(c.map((x, i) => x * g[0] + p[i] * (1 - g[0])));
}
const SF_GLASS_PICS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1, i & 2, i & 4].map((x) => (x ? 255 : 0)));   // black, white and the six pure colours: the hardest pictures
const sfPalVars = (css) => { const o = {}; for (const [, k, v] of css.matchAll(/--sf-([a-z0-9-]+):\s*([^;]+);/g)) o["--sf-" + k] = sfHex(v) || v; return o; };
// The variables of a card with the glass style: those of its look, with the texts fitted to the glass: over any picture, 4.5:1 for the plain texts and 3:1 for the coloured ones (a stricter limit would make red pink and amber brown).
const sfGlassSeen = new Map();
function sfGlassVars(look, level) {
  const key = [look.theme, level, look.palette ? look.palette.bg + look.palette.accent : "", look.hex, look.accent].join("|"), hit = sfGlassSeen.get(key); if (hit) return hit;
  const dark = look.theme !== "light", base = look.palette ? look.palette.vars : sfPalVars(dark ? SF_VARS_DARK : SF_VARS_LIGHT), V = look.palette ? { ...base } : {}, get = (k) => base["--sf-" + k];
  const tint = get(dark ? "bg1" : "bg0"), th = dark ? "dark" : "light", over = SF_GLASS_PICS.map((p) => sfGlassOver(tint, th, level, p)), on = [tint, ...over, ...(dark ? over.map((x) => sfMix(sfToHex([255, 255, 255]), x, SF_GLASS_SHINE.dark)) : [])];
  const put = (k, c, min, tint12) => { const x = sfFit(c, on, dark, min, tint12); V["--sf-" + k] = x; if (get(k + "-rgb")) V["--sf-" + k + "-rgb"] = sfRgb(x).join(" "); };
  put("strong", get("strong"), 4.6); put("text", get("text"), 4.6); put("dim", get("dim"), 4.6); put("grey-text", get("grey-text"), 4.6);
  for (const k of ["amber", "red", "green", "pink"]) put(k, get(k), 3, true);   // also used on their own tint (chips, banners)
  for (const k of ["orange", "heat", "cool", "dry", "fan", "auto", "yellow"]) put(k, get(k), 3);
  put("cyan", look.palette ? look.palette.accent : look.hex || (SF_ACCENTS.includes(look.accent) ? get(look.accent) : get("cyan")), 3, true);
  V["--sf-glass-rgb"] = sfRgb(tint).join(" ");
  if (sfGlassSeen.size > 60) sfGlassSeen.clear(); sfGlassSeen.set(key, V); return V;
}
// `.sheet` is the panel of the popups (src/22-launcher.js). Alerts stay opaque. Without blur (old browser) or when the device asks for less transparency, the card is almost opaque.
const sfGlassKey = (V, level) => (V["--sf-glass-rgb"] + " " + level).replace(/ /g, "-");   // same key = texts worked out for the same glass
const SF_GLASS_ON = [".hud:not(.alert)", ".tiles.pads > .tile", ".sheet"], sfGlassSel = (host) => SF_GLASS_ON.map((s) => `:host(${host}) ${s}`).join(", ");
const SF_GLASS_CSS = `
  ${sfGlassSel('[look="glass"]')} { --gl:.94; border-radius:24px; border:1px solid rgb(var(--sf-white-rgb) / .24); background:linear-gradient(160deg, rgb(var(--sf-white-rgb) / ${SF_GLASS_SHINE.dark}), transparent 45%), rgb(var(--sf-glass-rgb) / var(--gl));
    box-shadow:inset 0 1.5px 0 rgb(var(--sf-white-rgb) / .45), inset 0 -1px 0 rgb(var(--sf-white-rgb) / .14), 0 10px 28px rgb(var(--sf-shade-rgb) / .3); }
  ${sfGlassSel('[look="glass"][theme="light"]')} { border-color:rgb(var(--sf-white-rgb) / .75); background:linear-gradient(160deg, rgb(var(--sf-white-rgb) / ${SF_GLASS_SHINE.light}), transparent 45%), rgb(var(--sf-glass-rgb) / var(--gl)); box-shadow:inset 0 1.5px 0 rgb(var(--sf-white-rgb) / .95), 0 10px 28px rgb(var(--sf-shade-rgb) / .18); }
  :host([look="glass"]) .hud.alert { border-radius:24px; }
  :host([look="glass"]) .hud::after, :host([look="glass"]) .c { display:none; }
  /* :where(): these rules only replace the general ones; what a card says about its own buttons and titles (a lamp that is on, an alert) wins. */
  :host([look="glass"]) :where(.head) { letter-spacing:.08em; color:var(--sf-text); }
  :host([look="glass"]) :where(.dot) { animation:none; box-shadow:none; }
  :host([look="glass"]) * { text-shadow:none !important; }
  :host([look="glass"]) { --gl-btn:.08; --gl-line:.22; }
  :host([look="glass"]) :where(.btn) { border-radius:14px; background:rgb(var(--sf-white-rgb) / var(--gl-btn)); border-color:rgb(var(--sf-white-rgb) / var(--gl-line)); }
  :host([look="glass"][theme="light"]) { --gl-btn:.4; --gl-line:.7; }
  :host([look="glass"]) :where(.btn.on) { background:rgb(var(--sf-cyan-rgb) / .16); border-color:rgb(var(--sf-cyan-rgb) / .7); box-shadow:none; }
  :host([look="glass"][glass]) .tiles.pads > .tile { border-color:color-mix(in srgb, var(--tc) 45%, transparent); }
  :host([look="glass"][glass]) .tiles.pads > .tile.prio { border-color:var(--tc); box-shadow:0 0 16px -4px var(--tc); }
  @supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)) {
${["dark", "light"].map((th) => SF_GLASS_LEVELS.map((l) => { const g = SF_GLASS[th][l], f = sfGlassFilter(g); return `    ${sfGlassSel(`[glass="${l}"]${th === "light" ? '[theme="light"]' : ""}`)} { --gl:${g[0]}; -webkit-backdrop-filter:${f}; backdrop-filter:${f}; }`; }).join("\n")).join("\n")}
  }
  /* A card on a panel that is already glass, of the same colour and level: the panel has done the work, a second layer would only make it darker. */
  :host([look="glass"][glass][in-glass]) .hud:not(.alert), :host([look="glass"][glass][in-glass]) .tiles.pads > .tile { background:rgb(var(--sf-white-rgb) / ${SF_GLASS_SHINE.dark}); -webkit-backdrop-filter:none; backdrop-filter:none; box-shadow:inset 0 1px 0 rgb(var(--sf-white-rgb) / .3); }
  :host([look="glass"][glass][in-glass][theme="light"]) .hud:not(.alert) { background:rgb(var(--sf-white-rgb) / .3); }
  @media (prefers-reduced-transparency: reduce) { ${sfGlassSel('[look="glass"][glass]')} { --gl:1; -webkit-backdrop-filter:none; backdrop-filter:none; } }
`;
