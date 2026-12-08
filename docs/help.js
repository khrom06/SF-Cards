// SF Cards help page: draws the help of one card, in one language, from docs/help-data.js (generated from the card editor's own texts).
// Address: help.html?card=<card name>&lang=<language>. Everything from the address is only compared with the lists in help-data.js; every text is
// set with textContent (never as HTML), so nothing typed in the address can add anything to the page.
(function () {
  "use strict";
  const D = window.SF_HELP_DATA || { cards: {}, texts: {} };
  const LANGS = [["fr", "Français"], ["en", "English"], ["es", "Español"], ["de", "Deutsch"], ["nl", "Nederlands"], ["it", "Italiano"], ["pt", "Português"], ["pl", "Polski"], ["ru", "Русский"], ["zh", "中文"], ["ar", "العربية"]];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const known = (l) => LANGS.some((x) => x[0] === l);
  const q = new URLSearchParams(location.search);
  const fromBrowser = (navigator.languages || [navigator.language || "en"]).map((l) => String(l).toLowerCase().split("-")[0]).find(known);
  let lang = known(q.get("lang")) ? q.get("lang") : (fromBrowser || "en");
  const card = has(D.cards, q.get("card") || "") ? q.get("card") : "";
  const app = document.getElementById("app");
  const tx = (id) => (has(D.texts[lang] || {}, id) ? D.texts[lang][id] : has(D.texts.en || {}, id) ? D.texts.en[id] : "");
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const link = (text, href) => { const a = el("a", text); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; };
  const here = (c, l) => "help.html?card=" + encodeURIComponent(c) + "&lang=" + encodeURIComponent(l);

  function options(h, item) {
    const list = h.opts.filter((o) => (o[2] === "item") === item);
    if (!list.length) return null;
    const box = document.createElement("div");
    box.appendChild(el("h2", item ? tx(h.itemLabel) : tx("help.ui.card_settings")));
    const dl = document.createElement("dl");
    for (const o of list) { const dt = el("dt"); dt.appendChild(el("code", o[0])); dl.append(dt, el("dd", tx(o[1]))); }
    box.appendChild(dl); return box;
  }

  function draw() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    app.textContent = "";
    const top = el("div", "", "top"); top.appendChild(el("span", "SF CARDS", "brand"));
    const lab = el("label", tx("help.ui.language") + " "); const sel = document.createElement("select");
    for (const [code, name] of LANGS) { const o = el("option", name); o.value = code; if (code === lang) o.selected = true; sel.appendChild(o); }
    sel.addEventListener("change", () => { lang = sel.value; if (card) history.replaceState(null, "", here(card, lang)); draw(); });
    lab.appendChild(sel); top.appendChild(lab); app.appendChild(top);
    if (!card) {
      document.title = "SF Cards — " + tx("help.ui.page");
      app.appendChild(el("h1", tx("help.ui.page")));
      app.appendChild(el("p", tx("help.ui.unknown")));
      const ul = document.createElement("ul"); app.appendChild(el("h2", tx("help.ui.all_cards")));
      for (const c of Object.keys(D.cards)) { const li = document.createElement("li"), a = el("a", tx(D.cards[c].title) || c); a.href = here(c, lang); li.appendChild(a); ul.appendChild(li); }
      app.appendChild(ul);
    } else {
      const h = D.cards[card];
      document.title = tx(h.title) + " — " + tx("help.ui.page") + " — SF Cards";
      app.appendChild(el("h1", tx(h.title)));
      app.appendChild(el("p", tx(h.intro)));
      if (h.notes && h.notes.length) { app.appendChild(el("h2", tx("help.ui.notes"))); const ul = el("ul", "", "notes"); for (const n of h.notes) ul.appendChild(el("li", tx(n))); app.appendChild(ul); }
      for (const part of [options(h, false), options(h, true)]) if (part) app.appendChild(part);
      app.appendChild(el("h2", tx("help.ui.example")));
      app.appendChild(el("p", tx("help.ui.editor_tip"), "tip"));
      const pre = document.createElement("pre"); pre.dir = "ltr"; pre.appendChild(el("code", h.example || "")); app.appendChild(pre);
    }
    const f = el("footer"); f.append(el("span", tx("help.ui.footer")), link(tx("help.ui.demo"), "https://khrom06.github.io/SF-Cards/"), link("GitHub", "https://github.com/khrom06/SF-Cards"));
    app.appendChild(f);
  }
  draw();
})();
