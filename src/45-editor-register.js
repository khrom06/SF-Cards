// One "<card>-editor" element per card, wired to the card's class.
for (const [tag, spec] of Object.entries(SF_SPECS)) {
  const edTag = `${tag}-editor`;
  if (!customElements.get(edTag)) customElements.define(edTag, class extends SfEditorBase { get spec() { return spec; } });
  const cls = customElements.get(tag);
  if (cls) {
    cls.getConfigElement = () => document.createElement(edTag);
    // Called with hass by Home Assistant's card picker: the card arrives filled with the user's own entities (src/32-stubs.js).
    // Called without hass, it returns the plain stub synchronously, as before.
    cls.getStubConfig = (hass) => {
      const base = JSON.parse(JSON.stringify(spec.stub));
      if (!hass) return base;
      return sfStubFor(tag, hass).then((o) => (o && typeof o === "object" ? { ...base, ...o } : base), () => base);
    };
  }
}

console.info("%c SF-CARDS %c v1.37.0 ", "color:#03080f;background:#00e5ff;font-weight:700", "color:#00e5ff;background:#03080f");
// The automatic dashboard has its own editor (Home Assistant opens it from "Edit dashboard"). What it does not show (home_cards, extra_views, report) is kept as written.
const SF_HOME_VIEWS = [["home", "home.home"], ["rooms", "home.rooms"], ["lights", "home.lights"], ["covers", "home.shutters"], ["climate", "home.climate"], ["energy", "home.energy"], ["security", "home.security"], ["system", "home.system"]];
const SF_HOME_SPEC = {
  labels: { areas: "home.ed_areas", exclude_areas: "home.ed_exclude_areas", exclude: "room_ed.exclude", views: "home.ed_views", family: "home.ed_family", weather: "Météo", grid: "Puissance du réseau (positive quand la maison en consomme)", solar: "Production solaire" },
  norm: (c) => { for (const k of ["areas", "exclude_areas", "exclude", "views"]) if (k in c) c[k] = sfHomeList(c[k]); },
  fields: () => [{ name: "areas", selector: { area: { multiple: true, reorder: true } } }, { name: "exclude_areas", selector: { area: { multiple: true } } }, sfEs("exclude"),
    { name: "views", selector: { select: { multiple: true, reorder: true, mode: "dropdown", options: SF_HOME_VIEWS.map(([value, label]) => ({ value, label })) } } }, sfE("weather", "weather"), sfB("family")],
  objects: [{ key: "energy", title: "home.ed_energy", schema: () => [sfE("grid", "sensor"), sfE("solar", "sensor")] }],
};
if (!customElements.get("sf-home-editor")) customElements.define("sf-home-editor", class extends SfEditorBase {
  get spec() { return this._config && this._config.energy === false ? { ...SF_HOME_SPEC, objects: [] } : SF_HOME_SPEC; }   // `energy: false` (no live flow) stays as written
});
