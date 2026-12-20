// Shared test fixtures: fake states (`base`), the HASS factory and one full configuration per card (`FULL`). Loaded by render.html and snapshot.html.
const S = (state, attrs = {}) => ({ state: String(state), attributes: attrs });
const U = (v, unit) => S(v, { unit_of_measurement: unit });
const base = {
  "sensor.grid": U(850, "W"), "sensor.solar": U(2400, "W"), "sensor.ev": U(1800, "W"), "sensor.pac": U(600, "W"),
  "sensor.bat_soc": U(62, "%"), "sensor.bat_p": U(-1200, "W"), "sensor.kwh": U(2.1, "kWh"), "sensor.eur": U(1.2, "€"),
  "sensor.price": U(0.18, "€"), "sensor.temp": U(20.5, "°C"), "sensor.hum": U(55, "%"), "sensor.out": U(11, "°C"),
  "sensor.solar_left": U(4.2, "kWh"), "sensor.fossil": U(12, "%"),
  "weather.home": S("sunny", { temperature: 12 }),
  "climate.room": S("auto", { hvac_action: "heating", preset_modes: ["comfort", "eco", "away", "none"], preset_mode: "eco", temperature: 20, min_temp: 7, max_temp: 30 }),
  "select.room_preset": S("eco", { options: ["auto", "comfort", "eco", "away", "none"] }),
  "input_number.target": U(20, "°C"), "input_datetime.day": S("08:00:00", { has_time: true, has_date: false, friendly_name: "Day starts" }), "input_boolean.auto": S("on"), "binary_sensor.window": S("off"), "binary_sensor.door": S("off"),
  "binary_sensor.leak": S("off"), "binary_sensor.net": S("on"), "binary_sensor.charging": S("off"), "binary_sensor.connected": S("on"),
  "input_select.mode": S("Auto", { options: ["Auto", "Eco", "Boost"] }), "number.current": U(10, "A"),
  "light.lamp": S("on", { brightness: 128 }), "switch.plug": S("on"), "cover.shutter": S("closed", { current_position: 0 }),
  "script.go": S("off"), "alarm_control_panel.home": S("disarmed"), "camera.front": S("idle"), "person.alice": S("home"),
  "sensor.car_soc": U(55, "%"), "sensor.car_range": U(180, "km"), "sensor.car_target": U(80, "%"),
  "lock.car": S("locked"), "vacuum.robot": S("docked"), "sensor.robot_bat": U(80, "%"), "button.sc1": S("unknown"), "scene.dim": S("scening"), "media_player.tv": S("off"),
  "input_select.ns_mode": S("Jour"), "sensor.fridge": U(4.2, "°C"), "sensor.freezer": U(-19, "°C"), "number.cur": U(8, "A"), "sensor.kwh_imp": U(1, "kWh"), "sensor.kwh_sol": U(2, "kWh"), "sensor.kwh_exp": U(0.5, "kWh"),
  "sensor.h_cpu": U(34, "%"), "sensor.h_cpu_t": U(61, "°C"), "sensor.h_gpu": U(88, "%"), "sensor.h_gpu_t": U(72, "°C"), "sensor.h_gpu_p": U(240, "W"), "sensor.h_vram": U(86, "%"),
  "sensor.h_ram": U(67, "%"), "sensor.h_ram_gb": U(9.8, "GB"), "sensor.h_swap": U(9, "%"), "sensor.h_disk": U(21, "%"), "sensor.h_disk_free": U(417, "GB"),
  "sensor.h_rx": U(820, "kB/s"), "sensor.h_tx": U(95, "kB/s"), "sensor.h_wifi": U(-48, "dBm"), "sensor.h_ct": S(3), "sensor.h_load": S(1.2), "sensor.h_up": U(75.5, "h"), "sensor.h_pw": U(310, "W"), "sensor.h_en": U(12.4, "kWh"), "binary_sensor.h_online": S("on"),
  "sensor.dev_bat": S(18, { unit_of_measurement: "%", device_class: "battery", friendly_name: "Sensor A battery" }),
  "sensor.uk_hepa": U(18, "%"), "sensor.uk_pre": U(64, "%"), "sensor.uk_brush": U(148, "h"), "binary_sensor.uk_co_end": S("off", { device_class: "problem" }), "sensor.uk_descale": S(new Date(Date.now() - 20 * 86400000).toISOString(), { device_class: "timestamp" }), "button.uk_reset": S("unknown"),
  "sensor.air_ti": U(22.4, "°C"), "sensor.air_hi": U(67, "%"), "sensor.air_co2": U(1240, "ppm"), "sensor.air_to": U(9.5, "°C"), "sensor.air_ho": U(78, "%"), "sensor.air_pm": U(12, "µg/m³"), "sensor.air_wind": U(14, "km/h"), "sensor.air_rain": U(20, "%"), "sensor.air_bt": U(23.1, "°C"), "sensor.air_bh": U(82, "%"), "sensor.air_kt": U(19.2, "°C"), "sensor.air_kh": U(48, "%"), "sensor.air_kpm": U(38, "µg/m³"),
  "weather.air": S("partlycloudy", { temperature: 9.5, humidity: 78, wind_speed: 14, wind_speed_unit: "km/h" }),
  "automation.a_ok": S("on", { id: "1", friendly_name: "Lights at dusk", last_triggered: new Date(Date.now() - 3600000).toISOString(), current: 0 }),
  "automation.a_off": S("off", { id: "2", friendly_name: "Holiday mode", last_triggered: null, current: 0 }),
  "automation.a_silent": S("on", { id: "3", friendly_name: "Frost guard", last_triggered: new Date(Date.now() - 90 * 86400000).toISOString(), current: 0 }),
  "automation.a_bad": S("unavailable", { friendly_name: "Broken one" }),
  "automation.a_run": S("on", { id: "5", friendly_name: "Morning routine", last_triggered: new Date().toISOString(), current: 1 }),
  "sensor.cy_washer": U(1840, "W"), "sensor.cy_dish": U(0.4, "W"), "sensor.cy_price": U(0.1744, "€/kWh"),
  // v1.20: room, media, weather, agenda, report
  "sensor.rm_temp": S(20.4, { unit_of_measurement: "°C", device_class: "temperature" }), "sensor.rm_hum": S(48, { unit_of_measurement: "%", device_class: "humidity" }), "sensor.rm_co2": U(610, "ppm"), "sensor.rm_pw": U(412, "W"),
  "binary_sensor.rm_occ": S("on", { device_class: "occupancy" }), "climate.rm": S("heat", { hvac_action: "heating", temperature: 19.5, current_temperature: 20.4 }),
  "light.rm_a": S("on", { friendly_name: "Living room ceiling" }), "light.rm_b": S("off", { friendly_name: "Living room lamp" }), "cover.rm": S("open", { current_position: 80, friendly_name: "Living room shutters" }),
  "binary_sensor.rm_win": S("off", { device_class: "window", friendly_name: "Living room window" }), "scene.rm_movie": S("unknown"),
  "media_player.mp_a": S("playing", { friendly_name: "Living room speaker", media_title: "Track title", media_artist: "Artist", media_album_name: "Album", media_duration: 240, media_position: 62,
    media_position_updated_at: new Date().toISOString(), volume_level: 0.35, is_volume_muted: false, supported_features: 1 | 4 | 8 | 16 | 32 | 1024 | 16384 }),
  "media_player.mp_b": S("off", { friendly_name: "Kitchen speaker", supported_features: 128 }),
  "weather.wx": S("partlycloudy", { temperature: 11.2, temperature_unit: "°C", humidity: 71, wind_speed: 14, wind_speed_unit: "km/h", apparent_temperature: 9 }),
  "timer.ag_oven": S("active", { friendly_name: "Oven", duration: "0:20:00", finishes_at: new Date(Date.now() + 252000).toISOString() }), "calendar.ag_family": S("off", { friendly_name: "Family" }), "calendar.ag_bins": S("off", { friendly_name: "Bins" }),
  // robots (fictitious): a vacuum at work, a docked vacuum, a docked mower
  "vacuum.rb_living": S("cleaning", { friendly_name: "Living room vacuum", supported_features: 4 | 8 | 16 | 32 | 512 | 8192, fan_speed: "Standard", fan_speed_list: ["Quiet", "Standard", "Turbo"] }), "sensor.rb_living_charge": U(64, "%"),
  "vacuum.rb_upstairs": S("docked", { friendly_name: "Upstairs vacuum", supported_features: 4 | 8 | 16 | 32 | 512 | 8192, fan_speed: "Quiet", fan_speed_list: ["Quiet", "Turbo"], battery_level: 100 }),
  "lawn_mower.rb_garden": S("docked", { friendly_name: "Garden mower", supported_features: 1 | 2 | 4 }), "sensor.rb_garden_charge": U(88, "%"),
  "camera.rb_living_map": S("idle", { friendly_name: "Living room vacuum map", entity_picture: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" }), "image.rb_garden_map": S("2026-01-01T10:00:00+00:00", { friendly_name: "Garden mower map", entity_picture: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" }),
  "sensor.rp_grid": U(5200, "kWh"), "sensor.rp_solar": U(1800, "kWh"), "sensor.rp_cost": U(940, "EUR"), "sensor.rp_car": U(900, "kWh"),
};
// As in HA, every state carries its entity_id.
const withIds = (states) => Object.fromEntries(Object.entries(states).map(([id, st]) => [id, { entity_id: id, last_changed: new Date().toISOString(), ...st }]));
// Hostile-attribute fuzz: every attribute of every entity (the unit and the device class included, and the ones a fixture does not list: a Proxy answers for
// them) becomes the payload, in the shape `shape` says: a string, a number-looking string, a list or an object. Home Assistant states are JSON, so an
// integration can publish any of these for any attribute; a card must never turn one of them into markup.
const FUZZ = (states, payload, shape, state) => {   // `state`: forces every state (to open the branches that only run when something is on, open, playing...)
  const mutate = (v) => shape === "arr" ? [payload, payload] : shape === "obj" ? { a: payload, toString() { return payload; }, valueOf() { return payload; } } : shape === "numstr" ? "5" + payload : payload;
  const out = {};
  for (const [id, s] of Object.entries(states)) {
    const attrs = new Proxy({ ...(s.attributes || {}) }, { get: (t, k) => typeof k === "symbol" || k in Object.prototype || k === "toJSON" ? Reflect.get(t, k) : mutate(t[k]) });
    out[id] = { state: state !== undefined ? state : isNaN(parseFloat(s.state)) ? payload : shape === "numstr" ? "5" + payload : s.state, attributes: attrs };
  }
  return out;
};
const HASS = (states, language) => ({ states: withIds(states), locale: { language }, language, callService: () => Promise.resolve() });

// One full configuration per card (the identifiers above are fictitious).
const FULL = {
  "sf-room-card": { name: "Living room", icon: "mdi:sofa", size: "standard", temperature: "sensor.rm_temp", humidity: "sensor.rm_hum", co2: "sensor.rm_co2", power: "sensor.rm_pw", occupancy: "binary_sensor.rm_occ", climate: "climate.rm",
    lights: ["light.rm_a", "light.rm_b"], covers: ["cover.rm"], windows: ["binary_sensor.rm_win"], media: "media_player.mp_a", actions: [{ name: "Movie", icon: "mdi:movie", entity: "scene.rm_movie" }] },
  "sf-media-card": { title: "Music", entity: "media_player.mp_a", entities: ["media_player.mp_b"] },
  "sf-weather-card": { title: "Weather", weather: "weather.wx", temperature: "sensor.out" },
  "sf-agenda-card": { title: "Agenda", days: 7, timers: ["timer.ag_oven"], calendars: ["calendar.ag_family", { entity: "calendar.ag_bins", name: "Bins", icon: "mdi:trash-can", pin: true }] },
  "sf-report-card": { title: "Energy report", grid: "sensor.rp_grid", solar: "sensor.rp_solar", cost: "sensor.rp_cost", devices: [{ name: "Car", entity: "sensor.rp_car" }] },
  "sf-robots-card": { title: "Robots", rain: "weather.wx", robots: [{ entity: "vacuum.rb_living", name: "Living room vacuum", battery: "sensor.rb_living_charge", map: "camera.rb_living_map" }, { entity: "vacuum.rb_upstairs" }, { entity: "lawn_mower.rb_garden", name: "Garden mower", battery: "sensor.rb_garden_charge", map: "image.rb_garden_map" }] },
  "sf-assistant-card": { name: "Assistant", state: "assist_satellite.kitchen", request: "sensor.as_req", action: "sensor.as_act", result: "sensor.as_res", reply: "sensor.as_rep", actions: [{ name: "Stop", icon: "mdi:stop", service: "script.stop", confirm: "Stop?" }] },
  "sf-upkeep-card": { title: "Upkeep", horizon: 60, items: [{ name: "HEPA filter", entity: "sensor.uk_hepa", reset: "button.uk_reset", icon: "mdi:air-filter" }, { name: "Pre-filter", entity: "sensor.uk_pre" },
    { name: "Robot brush", entity: "sensor.uk_brush", life: 300 }, { name: "CO detector", entity: "binary_sensor.uk_co_end" }, { name: "Descaling", entity: "sensor.uk_descale", every_days: 30 }] },
  "sf-air-card": { title: "Fresh air", indoor_temperature: "sensor.air_ti", indoor_humidity: "sensor.air_hi", co2: "sensor.air_co2", outdoor_temperature: "sensor.air_to", outdoor_humidity: "sensor.air_ho",
    outdoor_pm25: "sensor.air_pm", wind: "sensor.air_wind", rain_chance: "sensor.air_rain", weather: "weather.air" },
  "sf-automations-card": { title: "Automations", stale_days: 30 },
  "sf-cycles-card": { title: "Appliances", price: "sensor.cy_price", appliances: [{ name: "Washing machine", power: "sensor.cy_washer", icon: "mdi:washing-machine" }, { name: "Dishwasher", power: "sensor.cy_dish", icon: "mdi:dishwasher" }] },
  "sf-host-card": { title: "Workstation", online: "binary_sensor.h_online", cpu: "sensor.h_cpu", cpu_temp: "sensor.h_cpu_t", gpu: "sensor.h_gpu", gpu_temp: "sensor.h_gpu_t", gpu_power: "sensor.h_gpu_p", gpu_vram: "sensor.h_vram",
    ram: "sensor.h_ram", ram_used: "sensor.h_ram_gb", swap: "sensor.h_swap", disk: "sensor.h_disk", disk_free: "sensor.h_disk_free", net_rx: "sensor.h_rx", net_tx: "sensor.h_tx", wifi: "sensor.h_wifi", containers: "sensor.h_ct", load: "sensor.h_load", uptime: "sensor.h_up", power: "sensor.h_pw", energy_total: "sensor.h_en", power_estimate: true },
  "sf-health-card": { title: "Health", checks: [{ name: "Internet", entity: "binary_sensor.net", ok: ["on"], severity: "critical", group: "Network" }, { name: "UPS", entity: "sensor.ups", min: 30 }] },
  "sf-timeline-card": { title: "Log", hours: 24, entities: ["binary_sensor.door", { entity: "alarm_control_panel.home", name: "Alarm", states: ["triggered"], min_gap: 5 }] },
  "sf-trend-card": { title: "Trend", window: "today", ranges: ["today", 24], series: [{ entity: "sensor.temp_a", name: "A", factor: 1 }, { entity: "sensor.temp_b", name: "B", color: "#ffb300", axis: "right", attribute: "watts" }] },
  "sf-alert-card": { leaks: ["binary_sensor.leak"], doors: ["binary_sensor.door"], alarm: "alarm_control_panel.home", hide_sim: true },
  "sf-hangar-card": { cars: [{ name: "Car", soc: "sensor.car_soc", range: "sensor.car_range", target: "sensor.car_target", charging: "binary_sensor.charging" }],
    charger: { connected: "binary_sensor.connected", charging: "binary_sensor.charging", power: "sensor.ev", current: "number.current" }, mode: "input_select.mode",
    flows: { solar: "sensor.solar", home: "sensor.pac", surplus: "sensor.grid" } },
  "sf-machines-card": { title: "Equipment", tiles: [{ label: "A", entity: "sensor.temp", kind: "value", warn: 30, spark: 24 }, { label: "B", entity: "switch.plug", kind: "toggle" }, { label: "C", entity: "binary_sensor.net", kind: "binary" }, { label: "D", entity: "weather.home", kind: "text" }] },
  "sf-bridge-card": { weather: "weather.home", outdoor: "sensor.out", price: "sensor.price", hc_price: "sensor.price", mode: "input_select.mode", solar_left: "sensor.solar_left",
    internet: "binary_sensor.net", leaks: ["binary_sensor.leak"], doors: ["binary_sensor.door"], people: [{ name: "Alice", entity: "person.alice" }],
    checks: [{ name: "Backup", entity: "sensor.temp", min: 5, max: 40 }] },
  "sf-reactor-card": { solar: "sensor.solar", grid: "sensor.grid", fossil: "sensor.fossil", price: "sensor.price", battery_soc: "sensor.bat_soc", battery_power: "sensor.bat_p", battery_from_grid: "sensor.bat_p",
    devices: [{ name: "EV", entity: "sensor.ev", icon: "mdi:car" }, { name: "Heat pump", entity: "sensor.pac", icon: "mdi:heat-pump" }] },
  "sf-climate-card": { mode: "input_select.mode", rooms: [{ name: "Living", climate: "climate.room", temp: "sensor.temp", hum: "sensor.hum", target: "input_number.target", regul: "input_boolean.auto", window: "binary_sensor.window" }] },
  "sf-console-card": { title: "Controls", groups: [{ title: "Home", items: [{ kind: "dimmer", entity: "light.lamp", label: "Lamp" }, { kind: "toggle", entity: "switch.plug", label: "Plug", hold_action: "more-info", tap_action: "more-info" }, { kind: "toggle", entity: "switch.plug", label: "Page", tap_action: "navigate", hold_action: "navigate", navigation_path: "/lovelace/1" },
    { kind: "cover", entity: "cover.shutter", label: "Shutter" }, { kind: "select", entity: "input_select.mode", label: "Mode" }, { kind: "sensor", entity: "sensor.temp", label: "Temp" },
    { kind: "action", label: "Go", service: "script.turn_on", data: { entity_id: "script.go" } }] }] },
  "sf-camera-card": { cameras: [{ entity: "camera.front", name: "Front" }] },
  "sf-setpoints-card": { columns: [{ label: "Day" }], rows: [{ name: "Living", entities: ["input_number.target"] }], times: [{ label: "Day from", icon: "mdi:weather-sunny", entity: "input_datetime.day" }] },
  "sf-ledger-card": { total_cost: "sensor.eur", solar_fraction: "sensor.fossil", avg_price: "sensor.price", devices: [{ name: "EV", total: "sensor.kwh", edf: "sensor.kwh", solar: "sensor.kwh", cost: "sensor.eur" }] },
  "sf-ns-card": { doors: [{ name: "Garage", icon: "mdi:garage", entity: "binary_sensor.door" }, { name: "Cellar", entity: "binary_sensor.window" }, { name: "No entity" }, null], weather: "weather.home", outdoor: "sensor.out", mode_entity: "input_select.ns_mode", cover: "cover.shutter", scene_dim: "scene.dim", lights_off: ["light.lamp"],
    rooms: [{ name: "Living room", icon: "mdi:sofa", entity: "sensor.temp", min: 15 }, { name: "Bedroom", icon: "mdi:bed", entity: "sensor.temp" }],
    fridge: [{ name: "Fridge", icon: "mdi:fridge", entity: "sensor.fridge", max: 6 }, { name: "Freezer", icon: "mdi:snowflake", entity: "sensor.freezer", max: -15 }],
    cars: [{ name: "Car A", color: "#00e5ff", soc: "sensor.car_soc", range: "sensor.car_range", lock: "lock.car", charging: "binary_sensor.charging", low: 20 }, { name: "Car B", color: "#ff3bd4", soc: "sensor.bat_soc" }],
    leaks: [{ name: "Kitchen", entity: "binary_sensor.leak" }],
    tiles: [{ name: "Lamp", icon: "mdi:lamp", color: "#ffb300", entity: "light.lamp" }, { name: "Plug", icon: "mdi:power-plug", color: "#2bff88", entity: "switch.plug" }, { name: "Shutters", icon: "mdi:window-shutter", color: "#00e5ff", entity: "cover.shutter" },
      { name: "Dim", icon: "mdi:weather-night", color: "#b388ff", entity: "scene.dim" }, { name: "TV", icon: "mdi:television", color: "#ff7043", entity: "media_player.tv" }],
    shortcuts: [{ name: "Kitchen", icon: "mdi:silverware", entity: "button.sc1" }, { name: "Hall", icon: "mdi:door", entity: "button.sc1" }],
    vacuum: { entity: "vacuum.robot", battery: "sensor.robot_bat", name: "Robot" },
    energy: { solar: "sensor.solar", home: "sensor.pac", grid: "sensor.grid", ev: "sensor.ev", ev_connected: "binary_sensor.connected", price: "sensor.price", hc_below: 0.15, ev_current: "number.cur",
      ev_solar: "sensor.kwh", ev_grid: "sensor.kwh", devices: [{ name: "Heat pump", entity: "sensor.pac", icon: "mdi:heat-pump" }],
      day: { import: "sensor.kwh_imp", export: "sensor.kwh_exp", solar: "sensor.kwh_sol", hp: 0.2, hc: 0.1, hc_hours: [[0, 6]] } } },
  "sf-cells-card": {},
  "sf-radiators-card": { radiators: [{ name: "Room", climate: "climate.room", preset: "select.room_preset", kwh: "sensor.kwh" }], setpoint: false },
  "sf-battery-card": { soc: "sensor.bat_soc", power: "sensor.bat_p", solar: "sensor.solar", grid: "sensor.grid", from_grid: "sensor.bat_p", home: "sensor.solar", capacity_kwh: 10, charged_today: "sensor.kwh", discharged_today: "sensor.kwh", temperature: "sensor.temp", health: "sensor.hum", cycles: "sensor.kwh", mode: "input_select.mode" },
  "sf-launcher-card": { tiles: [{ name: "Climate", summary: "room", card: { type: "custom:sf-climate-card", rooms: [{ name: "L", climate: "climate.room", temp: "sensor.temp", target: "input_number.target" }] } },
    { name: "Battery", summary: "battery", card: { type: "custom:sf-battery-card", soc: "sensor.bat_soc", power: "sensor.bat_p" } }] },
};
// Same thing without any solar-production or battery entity: nothing "solar" must appear.
const NOSOLAR = {
  "sf-bridge-card": { weather: "weather.home", outdoor: "sensor.out", price: "sensor.price" },
  "sf-reactor-card": { grid: "sensor.grid", devices: [{ name: "EV", entity: "sensor.ev" }] },
  "sf-ledger-card": { total_cost: "sensor.eur", devices: [{ name: "EV", total: "sensor.kwh", cost: "sensor.eur" }] },
  "sf-hangar-card": { cars: [], charger: { power: "sensor.ev" }, flows: { home: "sensor.pac" } },
  "sf-launcher-card": { tiles: [{ name: "Energy", summary: "energy", card: { type: "custom:sf-reactor-card", grid: "sensor.grid" } }] },
};

const failures = [];
const fail = (m) => failures.push(m);
