// Help page test (run by run.sh): docs/help.html, opened in headless Chrome for each of the 11 languages, shows the card's texts from the table (the same
// ones as the editor), writes right-to-left for Arabic, and nothing from the address can add an element, whatever it contains.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const chrome = ["google-chrome", "chromium", "chromium-browser"].find((c) => { try { execFileSync("which", [c], { stdio: "ignore" }); return true; } catch { return false; } });
if (!chrome) { console.error("ERROR: google-chrome/chromium not found"); process.exit(2); }
const data = new Function("window", fs.readFileSync(path.join(root, "docs", "help-data.js"), "utf8") + "; return window.SF_HELP_DATA;")({});
const dump = (query) => execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=5000", "--dump-dom", `file://${path.join(root, "docs", "help.html")}${query}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000 });
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const fails = [], langs = ["fr", "en", "es", "de", "nl", "it", "pt", "pl", "ru", "zh", "ar"], card = "sf-robots-card", h = data.cards[card];
for (const lang of langs) {
  const dom = dump(`?card=${card}&lang=${lang}`), t = data.texts[lang];
  const want = [t[h.title], t[h.intro], ...h.notes.map((n) => t[n]), t[h.itemLabel], t["help.ui.card_settings"], t["help.ui.example"], ...h.opts.map((o) => t[o[1]]), ...h.opts.map((o) => `<code>${o[0]}</code>`)];
  const txt = decode(dom);
  for (const w of want) if (!w || !txt.includes(w)) fails.push(`[${lang}] missing on the page: ${String(w).slice(0, 70)}`);
  if (!txt.includes(`<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">`)) fails.push(`[${lang}] wrong lang/dir on <html>`);
  if (!/type: custom:sf-robots-card/.test(txt)) fails.push(`[${lang}] the YAML example is missing`);
  if (/<img|onerror|<iframe/i.test(dom)) fails.push(`[${lang}] unexpected element on the page`);
}
// hostile / odd addresses: the card and the language are only compared with the lists, never shown
const PAY = encodeURIComponent('"><img src=x onerror=alert(1)><script>alert(2)</script>');
for (const q of [`?card=${PAY}&lang=${PAY}`, `?card=__proto__&lang=constructor`, `?card=toString&lang=en`, `?lang=xx`, ``, `?card=${card}&lang=${PAY}`]) {
  const dom = dump(q);
  if (/<img|onerror|<iframe|alert\(/i.test(dom) || (dom.match(/<script/g) || []).length !== 2) fails.push(`address ${q.slice(0, 40)}: something from the address reached the page`);
  if (!/<h1>/.test(dom)) fails.push(`address ${q.slice(0, 40)}: the page did not draw`);
  if (!q.includes(`card=${card}`) && !dom.includes(data.texts.en["help.ui.unknown"]) && !dom.includes(data.texts.fr["help.ui.unknown"]) && !Object.values(data.texts).some((t) => dom.includes(t["help.ui.unknown"]))) fails.push(`address ${q.slice(0, 40)}: an unknown card must say there is no help yet`);
}
if (fails.length) { console.log("FAIL: " + fails.length + " problem(s) in the help page"); fails.slice(0, 20).forEach((f) => console.log(" - " + f)); process.exit(1); }
console.log("OK: all help page tests pass (11 languages, hostile addresses)");
