/* ================================================================ STUB CONFIGS */
/*
 * When a card is added from Home Assistant's card picker, Home Assistant calls getStubConfig(hass, …) and opens the editor on the result.
 * Instead of an empty card, each SF card then arrives filled with the user's own entities, found the same way as the automatic dashboard
 * (areas, device classes, the Energy dashboard settings): the card shows the house at once, and the editor shows what was picked.
 * Everything here is only a suggestion written into the config; no service is ever called. Lists are kept short (the card picker may draw
 * a live preview of several cards at once). Without hass (tests, very old frontends) or when nothing fits, the plain stub of the editor
 * spec is used, exactly as before.
 */
const SF_STUB_MAX = 6;
// The live powers of the house, from what Home Assistant really has (nothing is invented: an entity that is not found is simply not in the result).
// 1. The Energy dashboard settings (`energy/get_prefs`, asked with a short timeout; the recent versions keep a `stat_rate` power sensor next to the counters).
// 2. Otherwise, or for what is still missing, the power sensors of `hass.states` (device class power, in W / kW), told apart by their id and name.
// Only a clear match is used: a sensor whose id and name say nothing is left for the user to pick.
const SF_POWER_UNITS = ["w", "kw", "mw"];
const SF_POWER_NOT = /forecast|estimat|predict|limit|(^|_)max(_|$)|rated|capacity|target|setpoint|reactive|apparent|threshold|peak|offset/;
const SF_POWER_BAT = /batter|powerwall|storage|stockage|accu\b|(^|_)ess(_|$)/, SF_POWER_SOLAR = /solar|solaire|photovolt|(^|_)pv(_|$)|panneau|hoymiles|micro.?inverter/;
const SF_POWER_GRID = /grid|r[eé]seau|netz|linky|(^|_)p1(_|$)|smart.?meter|(^|_)mains(_|$)|import|utility|compteur|(^|_)edf(_|$)/, SF_POWER_HOME = /(^|_)(home|house|maison|haus)(_|$)|consum|conso|(^|_)load(_|$)|total.?power/;
const SF_POWER_EV = /(^|_)(ev|evse|ocpp)(_|$)|wallbox|charger|borne|easee|zappi|wall.?connector|v2c|recharge/, SF_CAR = /(^|_)(car|voiture|vehicle|auto)(_|$)|tesla|polestar|zoe|leaf|(^|_)ev(_|$)/;
function sfPowerSensors(hass, states, name) {
  const ents = (hass && hass.entities && typeof hass.entities === "object") ? hass.entities : {}, out = [];
  for (const id of Object.keys(states).sort()) {
    if (!SF_EID.test(id) || id.split(".")[0] !== "sensor") continue;
    const reg = ents[id], s = states[id], a = (s && s.attributes && typeof s.attributes === "object") ? s.attributes : {};
    if (reg && (reg.hidden || reg.entity_category)) continue;
    if (a.device_class !== "power" || !SF_POWER_UNITS.includes(String(a.unit_of_measurement || "").toLowerCase())) continue;
    const txt = (id.split(".")[1] + " " + name(id)).toLowerCase().replace(/[\s-]+/g, "_");
    if (SF_POWER_NOT.test(txt)) continue;
    out.push({ id, txt, dev: reg && typeof reg.device_id === "string" ? reg.device_id : "" });
  }
  return out;
}
// A power sensor Home Assistant's Energy settings name, if it exists and measures a power.
function sfStubRate(states, id) {
  const s = typeof id === "string" && SF_EID.test(id) && Object.prototype.hasOwnProperty.call(states, id) ? states[id] : null, a = s && s.attributes && typeof s.attributes === "object" ? s.attributes : {};
  return s && a.device_class === "power" && SF_POWER_UNITS.includes(String(a.unit_of_measurement || "").toLowerCase()) ? id : "";
}
// The Energy settings are asked once a minute for a given connection (`hass.callWS` is the same function across the many `hass` objects Home Assistant makes), the answer or the
// failure being kept: opening the card picker several times, or adding several cards, never waits for a missing answer again and again (3 s each time before).
const sfPrefsCache = new WeakMap();
function sfStubPrefs(hass) {
  const k = hass.callWS, now = Date.now(), c = sfPrefsCache.get(k);
  if (c && now - c.at < (c.failed ? 5000 : 60000)) return c.p;
  const p = Promise.race([Promise.resolve().then(() => hass.callWS({ type: "energy/get_prefs" })), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 3000))]).catch(() => null);
  const e = { at: now, p }; sfPrefsCache.set(k, e); p.then((x) => { if (!x) e.failed = true; });   // a failure (Home Assistant is starting) is asked again 5 seconds later
  return p;
}
async function sfPrefPowers(hass, states, name) {
  const r = { grid: "", solar: "", battery_power: "", home: "", devices: [], fromPrefs: false };
  if (hass && typeof hass.callWS === "function") {
    try {
      const p = await sfStubPrefs(hass);
      if (!p) throw new Error("no Energy settings");
      const src = p && Array.isArray(p.energy_sources) ? p.energy_sources.filter((x) => x && typeof x === "object") : [];
      const rate = (x) => { for (const c of [x && x.stat_rate, ...(Array.isArray(x && x.power) ? x.power.map((y) => y && y.stat_rate) : [])]) { const id = sfStubRate(states, c); if (id) return id; } return ""; };
      const g = src.find((x) => x.type === "grid"), sol = src.find((x) => x.type === "solar"), bat = src.find((x) => x.type === "battery");
      r.grid = rate(g) || "";   // positive = power taken from the grid, as the card expects
      r.solar = rate(sol); r.battery_power = rate(bat);
      r.whole = ["grid", "solar", "battery"].every((t) => { const l = src.filter((x) => x.type === t); return l.length < 2 && l.every(rate); });   // the card has one place for each: with a source missing, the home would be wrong
      const dv = (Array.isArray(p && p.device_consumption) ? p.device_consumption : []).filter((x) => x && typeof x === "object" && sfStubRate(states, x.stat_rate));
      r.devices = dv.slice(0, SF_STUB_MAX).map((x) => ({ entity: x.stat_rate, name: String(x.name || name(x.stat_rate)) }));
      r.fromPrefs = !!(r.grid || r.solar || r.battery_power || r.devices.length);
    } catch (e) { /* no Energy settings, or no answer: the sensors of hass.states below */ }
  }
  return r;
}
async function sfStubPowers(hass, states, name) {
  const r = await sfPrefPowers(hass, states, name);
  const list = sfPowerSensors(hass, states, name), taken = new Set([r.grid, r.solar, r.battery_power, ...r.devices.map((d) => d.entity)]);
  const find = (re, not) => { const f = list.filter((x) => !taken.has(x.id) && re.test(x.txt) && !(not && not.some((n) => n.test(x.txt)))); return f.length === 1 ? f[0].id : ""; };   // several candidates: none, the user picks
  if (!r.battery_power) r.battery_power = find(SF_POWER_BAT);
  taken.add(r.battery_power);
  if (!r.solar) r.solar = find(SF_POWER_SOLAR, [SF_POWER_BAT]);
  taken.add(r.solar);
  if (!r.grid) r.grid = find(SF_POWER_GRID, [SF_POWER_BAT, SF_POWER_SOLAR]);
  taken.add(r.grid);
  r.home = find(SF_POWER_HOME, [SF_POWER_BAT, SF_POWER_SOLAR, SF_POWER_GRID]);
  taken.add(r.home);
  delete r.whole; for (const k of ["grid", "solar", "battery_power", "home"]) if (!r[k]) delete r[k];
  // the charge level of the home battery: a battery-class % sensor of the same device as the battery power, or one that says it is the state of charge
  if (r.battery_power) {
    const ents = (hass && hass.entities && typeof hass.entities === "object") ? hass.entities : {}, dev = ents[r.battery_power] && ents[r.battery_power].device_id;
    const soc = Object.keys(states).sort().find((id) => {
      const s = states[id], a = (s && s.attributes && typeof s.attributes === "object") ? s.attributes : {};
      if (!SF_EID.test(id) || id.split(".")[0] !== "sensor" || a.unit_of_measurement !== "%" || (ents[id] && (ents[id].hidden || ents[id].entity_category))) return false;
      return (dev && ents[id] && ents[id].device_id === dev && a.device_class === "battery") || /soc|state_of_charge/.test(id.split(".")[1]);
    });
    if (soc) r.battery_soc = soc;
  }
  return r;
}
async function sfStubFor(tag, hass) {
  if (!hass || !hass.states || typeof hass.states !== "object") return null;
  const { states, G, LC, areas, name } = sfHomeScan({}, hass), first = (list, n = SF_STUB_MAX) => list.slice(0, n);
  const ids = (dom) => Object.keys(states).filter((id) => id.startsWith(dom + ".") && SF_EID.test(id)).sort();
  switch (sfCanon(tag)) {
    case "sf-bridge-card": {
      const o = {};
      if (G.weather) o.weather = G.weather;
      if (G.people.length) o.people = first(G.people, 4).map((p) => ({ name: name(p), entity: p }));
      if (G.leaks.length) o.leaks = first(G.leaks, 10);
      return o;
    }
    case "sf-climate-card": {
      const rooms = first(areas.filter((a) => a.climate)).map((a) => ({ name: a.name, climate: a.climate, ...(a.temp ? { temp: a.temp } : {}), ...(a.hum ? { hum: a.hum } : {}) }));
      return rooms.length ? { rooms, extras: [] } : null;
    }
    case "sf-console-card": {   // the lights of the first rooms that have some, one group per room
      const groups = []; let n = 0;
      for (const a of areas) {
        const list = (LC.light[a.id] || []).slice(0, Math.max(0, SF_STUB_MAX - n));
        if (!list.length) continue;
        n += list.length;
        groups.push({ title: a.name, icon: "mdi:lightbulb-group", items: list.map((i) => ({ kind: i.dim ? "dimmer" : "toggle", entity: i.id, label: name(i.id) })) });
        if (n >= SF_STUB_MAX) break;
      }
      return groups.length ? { groups } : null;
    }
    case "sf-room-card": return areas.length ? { area: areas[0].id } : null;
    case "sf-weather-card": return G.weather ? { weather: G.weather } : null;
    case "sf-media-card": return G.media.length ? { entities: first(G.media, 4) } : null;
    case "sf-agenda-card": {
      const timers = first(ids("timer"), 4), o = {};
      if (G.calendars.length) o.calendars = first(G.calendars, 4);
      if (timers.length) o.timers = timers;
      return o;
    }
    case "sf-air-card": {
      const rooms = first(areas.filter((a) => a.temp && a.hum), 4).map((a) => ({ name: a.name, temperature: a.temp, humidity: a.hum }));
      return G.weather && rooms.length ? { weather: G.weather, rooms } : null;
    }
    case "sf-alert-card": {
      const o = { leaks: first(G.leaks, 10), doors: first(G.openings, 10) };
      if (G.alarm) o.alarm = G.alarm;
      return o;
    }
    case "sf-camera-card": return G.cameras.length ? { cameras: first(G.cameras, 4).map((x) => ({ entity: x, name: name(x) })) } : null;
    case "sf-timeline-card": {
      const entities = first([...(G.alarm ? [G.alarm] : []), ...G.locks, ...G.openings], 10);
      return entities.length ? { hours: 24, entities } : null;
    }
    case "sf-trend-card": {
      const series = first(areas.filter((a) => a.temp), 3).map((a) => ({ entity: a.temp, name: a.name }));
      return series.length ? { series } : null;
    }
    case "sf-radiators-card": {   // heaters driven by presets: a climate entity that offers at least two presets and cannot cool
      const radiators = first(ids("climate").filter((id) => {
        const at = (states[id] && states[id].attributes) || {}, modes = Array.isArray(at.hvac_modes) ? at.hvac_modes : [];
        return Array.isArray(at.preset_modes) && at.preset_modes.length >= 2 && !modes.some((m) => m === "cool" || m === "heat_cool");
      })).map((id) => ({ name: name(id), climate: id }));
      return radiators.length ? { radiators } : null;
    }
    case "sf-assistant-card": { const sat = ids("assist_satellite")[0]; return sat ? { name: name(sat), state: sat } : null; }
    case "sf-robots-card": { const robots = first(ids("vacuum").concat(ids("lawn_mower"))).map((id) => ({ entity: id })); return robots.length ? { robots } : null; }
    case "sf-reactor-card": {
      const w = await sfStubPowers(hass, states, name), o = {};
      for (const k of ["grid", "solar", "battery_power", "battery_soc"]) if (w[k]) o[k] = w[k];
      if (w.devices.length) o.devices = w.devices.map((d) => ({ ...d, icon: "mdi:flash" }));
      return Object.keys(o).length ? o : null;
    }
    case "sf-machines-card": {   // the other power sensors of the house, one tile each (what is not the grid, the sun or the battery)
      const w = await sfStubPowers(hass, states, name), used = new Set([w.grid, w.solar, w.battery_power, w.home]);
      const tiles = first(sfPowerSensors(hass, states, name).filter((x) => !used.has(x.id) && !SF_POWER_BAT.test(x.txt) && !SF_POWER_SOLAR.test(x.txt) && !SF_POWER_GRID.test(x.txt))).map((x) => ({ label: name(x.id), entity: x.id, kind: "value" }));
      return tiles.length ? { tiles } : null;
    }
    case "sf-hangar-card": {   // the charger and the car, only when their ids say so (nothing in Home Assistant tells which sensor is a car)
      const pw = sfPowerSensors(hass, states, name).find((x) => SF_POWER_EV.test(x.txt)), ents = (hass && hass.entities) || {};
      const bin = (dcs) => ids("binary_sensor").find((id) => { const a = (states[id].attributes) || {}; return dcs.includes(a.device_class) && SF_POWER_EV.test((id.split(".")[1] + " " + name(id)).toLowerCase().replace(/[\s-]+/g, "_")) && !(ents[id] && (ents[id].hidden || ents[id].entity_category)); });
      const charger = {}, plug = bin(["plug", "connectivity"]), chg = bin(["battery_charging"]);
      if (pw) charger.power = pw.id;
      if (plug) charger.connected = plug;
      if (chg) charger.charging = chg;
      const soc = ids("sensor").find((id) => { const a = states[id].attributes || {}; return a.device_class === "battery" && a.unit_of_measurement === "%" && SF_CAR.test((id.split(".")[1] + " " + name(id)).toLowerCase().replace(/[\s-]+/g, "_")) && !(ents[id] && (ents[id].hidden || ents[id].entity_category)); });
      const cars = soc ? [{ name: name(soc).replace(/\s*(battery|batterie|soc)( level)?$/i, "") || name(soc), soc }] : [];
      return Object.keys(charger).length || cars.length ? { cars, charger } : null;
    }
    case "sf-ns-card": {   // the wall tablet: what the automatic dashboard's home view has, plus the live powers
      const w = await sfStubPowers(hass, states, name), o = {}, e = {};
      if (G.weather) o.weather = G.weather;
      const rooms = first(areas.filter((a) => a.temp), 4).map((a) => ({ name: a.name, icon: "mdi:home", entity: a.temp }));
      if (rooms.length) o.rooms = rooms;
      if (G.leaks.length) o.leaks = first(G.leaks, 4).map((x) => ({ name: name(x), entity: x }));
      for (const k of ["solar", "home", "grid"]) if (w[k]) e[k] = w[k];
      if (Object.keys(e).length) o.energy = e;
      return Object.keys(o).length ? o : null;
    }
    case "sf-report-card": {
      const rep = await sfHomeEnergyReport(hass, states, name);
      return rep && (rep.grid || rep.solar) ? rep : null;
    }
    default: return null;
  }
}
