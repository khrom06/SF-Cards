// HA language (user profile); unsupported language -> English.
/* Required fields: per card, a function that returns the texts (translation keys) of what is missing. Deliberately lenient rules:
 * only a card that would show nothing useful is flagged. The editor shows a banner, the card a "to be completed" message. */
// Friendly tag names (1.13): the original themed names stay valid forever; each friendly tag is a subclass registered under its own name
// (see 30-registry.js) and shares the spec / required-field rules of its original tag.
const SF_ALIAS = { "sf-energy-flow-card": "sf-reactor-card", "sf-vehicles-card": "sf-hangar-card", "sf-home-banner-card": "sf-bridge-card",
  "sf-controls-card": "sf-console-card" };
const SF_ALIAS_REV = Object.fromEntries(Object.entries(SF_ALIAS).map(([a, c]) => [c, a]));
const sfCanon = (tag) => SF_ALIAS[tag] || tag;
// Cards announced for removal: the card keeps working as configured, the console and the editor say so. `earliest` = no removal before this date. Message in English only: it is a developer-facing notice, like the configuration warnings.
const SF_DEPRECATED = {};   // none at the moment (the radar card was removed in 1.30.0)
function sfDeprecation(tag) {
  const d = SF_DEPRECATED[sfCanon(tag)]; if (!d) return "";
  const al = SF_ALIAS_REV[sfCanon(tag)], also = al && al !== tag ? ` (Also known as ${al}.)` : "";   // the editor of an alias is the one of the canonical card
  return `${tag} is deprecated and will be removed in a future release (not before ${d.earliest}). It keeps working until it is removed. If you use it, please say so at https://github.com/khrom06/SF-Cards/issues so that it can be kept.${also}`;
}
const sfHas = (v) => Array.isArray(v) ? v.length > 0 : !!v;
const sfBatUsable = (c) => !!(c.soc || c.power || c.entity || (c.batteries || []).some((b) => b && (b.soc || b.power || b.entity)));
const SF_REQ = {
  "sf-reactor-card": (c) => (c.grid || c.solar || c.battery_soc || c.battery_power || sfHas(c.batteries) || sfHas(c.devices)) ? [] : ["Au moins une source : réseau, solaire, batterie ou appareil", "common.hint_power"],
  "sf-battery-card": (c) => sfBatUsable(c) ? [] : ["Niveau de charge (%) ou puissance (W) d'au moins une batterie"],
  "sf-climate-card": (c) => (c.rooms || []).some((r) => r && r.climate) ? [] : ["Au moins une pièce avec son thermostat (entité climate)"],
  "sf-hangar-card": (c) => (sfHas(c.cars) || [c.charger, ...(c.chargers || [])].some((x) => x && ["power", "connected", "charging", "current", "switch", "decision", "mode"].some((k) => sfHas(x[k]))) || sfHas(c.mode)) ? [] : ["Au moins une voiture ou une borne (puissance, branché, en charge)", "common.hint_power"],
  "sf-console-card": (c) => (c.groups || []).some((g) => g && sfHas(g.items)) ? [] : ["Au moins un groupe avec un élément"],
  "sf-machines-card": (c) => sfHas(c.tiles) ? [] : ["Au moins une tuile"],
  "sf-launcher-card": (c) => sfHas(c.tiles) ? [] : ["Au moins une tuile"],
  "sf-radiators-card": (c) => (c.radiators || []).some((r) => r && r.climate) ? [] : ["Au moins un radiateur (entité climate)"],
  "sf-camera-card": (c) => sfHas(c.cameras) ? [] : ["Au moins une caméra"],
  "sf-setpoints-card": (c) => sfHas(c.rows) ? [] : ["Au moins une pièce", "common.hint_setpoints"],
  "sf-ledger-card": (c) => sfHas(c.devices) ? [] : ["Au moins un appareil", "common.hint_ledger"],
  "sf-alert-card": (c) => (sfHas(c.leaks) || sfHas(c.doors) || c.alarm || c.ring || c.power || c.snapshot) ? [] : ["Au moins un capteur : fuite, ouvrant, alarme, sonnette ou tension"],
  "sf-trend-card": (c) => (Array.isArray(c.series) ? c.series : []).some((x) => x && x.entity) ? [] : ["Au moins une série"],
  "sf-timeline-card": (c) => (Array.isArray(c.entities) ? c.entities : []).some((x) => x && (typeof x === "string" ? x : x.entity)) ? [] : ["Au moins une entité"],
  "sf-health-card": (c) => (Array.isArray(c.checks) ? c.checks : []).some((x) => x && x.entity) ? [] : ["Au moins un contrôle"],
  "sf-upkeep-card": (c) => (Array.isArray(c.items) ? c.items : []).some((x) => x && x.entity) ? [] : ["upkeep.need"],
  "sf-air-card": (c) => (c.indoor_temperature || c.outdoor_temperature || c.weather || (Array.isArray(c.rooms) && c.rooms.some((r) => r && (r.temperature || r.humidity)))) ? [] : ["air.need"],
  "sf-cycles-card": (c) => (Array.isArray(c.appliances) ? c.appliances : []).some((x) => x && x.power) ? [] : ["cycles.need"],
  "sf-room-card": (c) => (c.area || ["temperature", "humidity", "climate", "occupancy", "media"].some((k) => c[k]) || sfHas(c.lights) || sfHas(c.covers) || sfHas(c.devices)) ? [] : ["room.need"],
  "sf-media-card": (c) => (c.entity || sfHas(c.entities)) ? [] : ["media.need"],
  "sf-weather-card": (c) => c.weather ? [] : ["weather.need"],
  "sf-agenda-card": (c) => (sfHas(c.calendars) || sfHas(c.timers)) ? [] : ["agenda.need"],
  "sf-robots-card": (c) => sfRbList(c).length ? [] : ["robots.need"],
  "sf-report-card": (c) => (c.grid || c.solar) ? [] : ["report.need"],
  "sf-host-card": (c) => ["cpu", "gpu", "ram", "disk", "gpu_vram"].some((k) => c[k]) ? [] : ["host.need"],
  "sf-assistant-card": (c) => ["state", "request", "action", "result", "reply"].some((k) => c[k]) ? [] : ["Au moins une entité : état, demande, action, résultat ou réponse"],
  "sf-ns-card": (c) => { const e = c.energy || {}; return (c.weather || c.outdoor || e.solar || e.grid || e.home || ["rooms", "fridge", "cars", "tiles", "shortcuts", "leaks"].some((k) => sfHas(c[k]))) ? [] : ["Au moins un élément : météo, énergie, pièce, voiture, tuile ou raccourci"]; },
};
const SF_HOOK = {};   // test hook: called for every translation requested
function sfLang(hass) {
  const l = String((hass && ((hass.locale && hass.locale.language) || hass.language)) || "en").slice(0, 2).toLowerCase();
  return l === "fr" || l in SF_LANGS ? l : "en";
}
function sfTr(lang, key, vars) {
  if (SF_HOOK.tr) SF_HOOK.tr(lang, key);
  // `key` is a neutral id; a French text is still accepted as a legacy key (SF_FR2ID). An unknown key is shown as is (and flagged by the tests).
  const own = Object.prototype.hasOwnProperty, id = own.call(SF_T, key) ? key : own.call(SF_FR2ID, key) ? SF_FR2ID[key] : null;
  let s = key;
  if (id) { const e = SF_T[id]; s = e[SF_LANGS[lang] ?? 1] || e[1] || e[0]; }   // fallback chain: the language, then English, then French
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? "")) : s;
}

