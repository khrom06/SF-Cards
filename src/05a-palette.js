// "My colours": a complete palette computed from the two colours a user picks (background, main colour). Pure functions, tested by test/palette.mjs.
// The user chooses the hue; the lightness gives way where a text would not be readable (4.5:1, WCAG 2.2 AA). The warning colours (red, amber, green…)
// cannot be chosen: only their lightness follows the background, so that an alert still looks like an alert.
function sfHex(v) {
  const m = typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim()); if (!m) return "";
  return "#" + (m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]).toLowerCase();
}
const sfRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const sfToHex = (c) => "#" + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const sfMix = (a, b, t) => { const x = sfRgb(a), y = sfRgb(b); return sfToHex(x.map((v, i) => v * t + y[i] * (1 - t))); };
function sfLum(h) { const c = sfRgb(h).map((x) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function sfContrast(a, b) { const x = sfLum(a), y = sfLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function sfHsl(h) {
  const [r, g, b] = sfRgb(h).map((x) => x / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2;
  return [d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
function sfFromHsl(h, s, l) { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return sfToHex([f(0), f(8), f(4)]); }
// Limits of a background. Between them no red, amber or green is both readable and recognisable (measured on 300 backgrounds per level), so a background that falls there
// goes to the nearest limit, with its hue.
const SF_ALERT_GAP = 40, SF_BG_DARK = 0.03, SF_BG_LIGHT = 0.5;
function sfBgTo(bg, max, min) {
  const [h, s] = sfHsl(bg); let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (sfLum(sfFromHsl(h, s, m)) <= (max ?? min)) lo = m; else hi = m; }
  return sfFromHsl(h, s, max !== undefined ? Math.max(0, lo - 0.003) : Math.min(1, hi + 0.003));
}
// The nearest lightness of `c` that is readable on every background (and on its own 12 % tint: chips, banners).
function sfFit(c, bgs, dark, min, tint) {
  const ok = (x) => bgs.every((b) => sfContrast(x, b) >= min && (!tint || sfContrast(x, sfMix(x, b, 0.12)) >= min));
  if (ok(c)) return c;
  const [h, s, l] = sfHsl(c);
  for (let i = 1; i <= 100; i++) { const n = dark ? l + i / 100 : l - i / 100; if (n < 0 || n > 1) break; const x = sfFromHsl(h, s, n); if (ok(x)) return x; }
  return dark ? "#ffffff" : "#000000";
}
const sfPalCache = new Map();
const SF_ACCENTS = ["cyan", "amber", "green", "pink", "red"];
function sfPalette(bg, accent) {
  const key = bg + "|" + (accent || ""), hit = sfPalCache.get(key); if (hit) return hit;
  const L = sfLum(bg), dark = L <= SF_BG_DARK || (L < SF_BG_LIGHT && sfContrast(bg, "#ffffff") >= sfContrast(bg, "#000000"));
  const user = dark ? (L <= SF_BG_DARK ? bg : sfBgTo(bg, SF_BG_DARK)) : (L >= SF_BG_LIGHT ? bg : sfBgTo(bg, undefined, SF_BG_LIGHT));
  const base = {}; for (const [, k, v] of (dark ? SF_VARS_DARK : SF_VARS_LIGHT).matchAll(/--sf-([a-z0-9-]+):\s*([^;]+);/g)) base[k] = sfHex(v) || v;   // `#fff` written in full: the contrast is measured on 6 digits
  const [h, s, l] = sfHsl(user), V = { ...base }, cs = Math.min(s, 0.45), rgb = (x) => sfRgb(x).join(" ");
  // The colour picked is the one that covers the card: bg1 on a dark card, bg0 on a light one. The other two give the gentle gradient, inside the limits.
  if (dark) {
    const up = sfFromHsl(h, s, Math.min(1, l + 0.07)); V.bg1 = user; V.bg0 = sfLum(up) <= SF_BG_DARK ? up : sfBgTo(up, SF_BG_DARK); if (sfLum(V.bg0) < sfLum(user)) V.bg0 = user;
    V.bg2 = sfFromHsl(h, s, l * 0.55); V.sheet0 = user; V["bg-rgb"] = rgb(V.bg2); V["scrim-rgb"] = rgb(sfFromHsl(h, s, l * 0.3));
  } else {
    const dn = (d) => { const x = sfFromHsl(h, s, Math.max(0, l - d)); return sfLum(x) >= SF_BG_LIGHT ? x : user; };
    V.bg0 = user; V.bg1 = dn(0.035); V.bg2 = dn(0.07); V.sheet0 = user; V["bg-rgb"] = rgb(sfMix("#ffffff", user, 0.6)); V["scrim-rgb"] = rgb(sfFromHsl(h, cs, 0.86)); V["shade-rgb"] = rgb(sfFromHsl(h, cs, 0.3));
    V["fg-rgb"] = rgb(sfFromHsl(h, cs, 0.13));
  }
  // The background of an alert must not look like the one picked (a burgundy or a pink card): when it is too close, the most different of two other reds is used.
  const far = (a) => Math.min(...a.slice(0, 2).map((x) => { const p = sfRgb(x), q = sfRgb(user); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }));
  let al = [V.alert0, V.alert1, V.alert2];
  if (far(al) < SF_ALERT_GAP) al = [al, ...(dark ? [["#8a0f2a", "#750c23", "#640a1e"], ["#0c0103", "#080002", "#040001"]] : [["#ff9db0", "#ff93a8", "#ff8aa0"], ["#ffffff", "#fff6f8", "#ffedf0"]])].sort((a, b) => far(b) - far(a))[0];
  [V.alert0, V.alert1, V.alert2] = al;
  const on = [V.bg0, V.bg1, V.bg2, V.sheet0], onAll = [...on, ...al], fit = (c, min, tint) => sfFit(c, on, dark, min, tint), fitAll = (c, min) => sfFit(c, onAll, dark, min);
  V.strong = fitAll(dark ? "#ffffff" : sfFromHsl(h, cs, 0.05), 4.5);
  V.text = fit(sfFromHsl(h, cs, dark ? 0.9 : 0.17), 7); V.text = fitAll(V.text, 4.5); V.dim = fitAll(fit(sfFromHsl(h, cs * 0.6, dark ? 0.64 : 0.33), 5.2), 4.5);
  V["grey-text"] = fit(sfFromHsl(h, cs * 0.4, dark ? 0.56 : 0.4), 4.6); V.grey = dark ? sfFit(sfFromHsl(h, cs * 0.4, 0.42), on, true, 2.9) : V["grey-text"];
  for (const k of ["amber", "red", "green", "pink"]) { V[k] = fit(base[k], 4.5, true); if (k === "red" || k === "amber") V[k] = fitAll(V[k], 4.5); V[k + "-rgb"] = rgb(V[k]); }
  for (const k of ["orange", "heat", "cool", "dry", "fan", "auto", "yellow"]) V[k] = fit(base[k], 4.5);
  const own = sfHex(accent), want = own || V[SF_ACCENTS.includes(accent) ? accent : "cyan"];
  V.cyan = fit(want, 4.5, true); V["cyan-rgb"] = rgb(V.cyan);
  const vars = {}; for (const [k, v] of Object.entries(V)) vars["--sf-" + k] = v;
  const P = { theme: dark ? "dark" : "light", bg: user, accent: V.cyan, bgMoved: user !== bg, accentMoved: !!own && V.cyan !== own, vars };
  if (sfPalCache.size > 60) sfPalCache.clear();   // a colour being dragged goes through many values
  sfPalCache.set(key, P); return P;
}
// A main colour made readable on the built-in dark or light card, or on the wall tablet (always dark, src/25-wallpanel.js: the lightest point of its screens).
function sfAccentOn(hex, where) {
  const key = hex + "@" + where, hit = sfPalCache.get(key); if (hit) return hit;
  const css = where === "light" ? SF_VARS_LIGHT : SF_VARS_DARK, on = ["bg0", "bg1", "bg2", "sheet0"].map((k) => (css.match(new RegExp(`--sf-${k}:(#[0-9a-f]{6})`)) || [])[1]).filter(Boolean);
  if (where === "wall") on.push("#3a2347", "#0e2f52", "#2b1650");
  const x = sfFit(hex, on, where !== "light", 4.5, true); sfPalCache.set(key, x); return x;
}
