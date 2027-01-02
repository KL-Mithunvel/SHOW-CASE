/* season.js: decides which seasonal scene a visitor gets, and starts it.
   The place comes from the browser's time zone and the time from the visitor's clock. Nothing is sent anywhere.
   Season.pick({ tz, date, region, season, time, event }) -> { region, season, night, event }   (every field is optional) */
(function (global) {
  "use strict";
  var SOUTH = /^(Australia\/|Antarctica\/|America\/(Argentina\/|Buenos_Aires|Cordoba|Mendoza|Sao_Paulo|Montevideo|Santiago|Asuncion|La_Paz|Lima)|Pacific\/(Auckland|Chatham|Fiji)|Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Lusaka|Maseru|Mbabane)|Indian\/(Mauritius|Reunion|Antananarivo))/;
  var NORTHERN = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
  var SEASONS = ["winter", "spring", "summer", "monsoon", "autumn"];

  function regionOf(tz) {
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "india";
    return SOUTH.test(tz || "") ? "south" : "north";
  }
  function seasonOf(region, date) {
    var m = date.getMonth(), d = date.getDate();   // month 0 = January
    if (region === "india") {
      if (m === 11 || m === 0) return "winter";
      if (m === 1 || (m === 2 && d <= 15)) return "spring";
      if (m <= 4) return "summer";
      if (m <= 8) return "monsoon";
      return "autumn";
    }
    return NORTHERN[region === "south" ? (m + 6) % 12 : m];
  }
  function isNight(date) { var h = date.getHours(); return h >= 22 || h < 6; }
  var EVENTS = ["newyear", "birthday", "valentine", "pongal", "diwali", "engineers", "halloween", "christmas", "piday", "environment", "spaceweek"];
  // Diwali follows the Hindu lunar calendar: month and day of Lakshmi Puja in India. Add a line for each later year.
  var DIWALI = { 2026: [11, 8], 2027: [10, 29], 2028: [10, 17], 2029: [11, 5], 2030: [10, 26], 2031: [11, 14], 2032: [11, 2] };

  function eventOf(date) {   // special days, on the visitor's own calendar; they are drawn on top of the season
    var m = date.getMonth() + 1, d = date.getDate(), dw = DIWALI[date.getFullYear()];
    if ((m === 12 && d === 31) || (m === 1 && d <= 2)) return "newyear";
    if (m === 1 && d === 27) return "birthday";
    if (m === 2 && d === 14) return "valentine";
    if (m === 1 && d >= 14 && d <= 17) return "pongal";
    if (dw && Math.abs(new Date(date.getFullYear(), m - 1, d) - new Date(date.getFullYear(), dw[0] - 1, dw[1])) <= 90000000) return "diwali";   // a day either side
    if (m === 9 && d === 15) return "engineers";
    if (m === 3 && d === 14) return "piday";
    if (m === 6 && d === 5) return "environment";
    if (m === 10 && d >= 4 && d <= 10) return "spaceweek";
    if (m === 10 && d >= 29) return "halloween";
    if (m === 12 && d >= 24 && d <= 26) return "christmas";
    return null;
  }
  /* The weather to show. Special days stand on a clear page, so their own decorations are what you see;
     Christmas is the exception and keeps the snow, wherever the visitor is. */
  function weatherFor(season, event) {
    if (event) return event === "christmas" ? "snow" : "clear";
    return WEATHER[season];
  }
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }

  function pick(o) {
    o = o || {};
    var date = o.date || new Date();
    var region = o.region || regionOf(o.tz !== undefined ? o.tz : zone());
    var season = SEASONS.indexOf(o.season) >= 0 ? o.season : seasonOf(region, date);
    var night = o.time === "night" ? true : o.time === "day" ? false : isNight(date);
    var event = o.event === "none" ? null : EVENTS.indexOf(o.event) >= 0 ? o.event : eventOf(date);
    return { region: region, season: season, night: night, event: event };
  }

  /* ---------- running a scene in the browser ---------- */
  var WEATHER = { winter: "snow", spring: "petals", summer: "sun", monsoon: "rain", autumn: "leaves" };
  var OFF_KEY = "season-off";
  var DESIGN = { snow: "bell", petals: "pocket" };   // which Tick (see tick-art.js); any other scene gets the bell one
  var doc = global.document;
  var HERE = doc && doc.currentScript && doc.currentScript.src;
  var loaded = {}, running = null, options = null;

  function load(file) {   // each script is fetched once; the promise resolves when it has run
    if (!loaded[file]) loaded[file] = new Promise(function (ok, fail) {
      var el = doc.createElement("script");
      el.src = new URL(file, HERE).href; el.onload = ok; el.onerror = fail;
      doc.head.appendChild(el);
    });
    return loaded[file];
  }
  function stored(val) {
    try { if (val === undefined) return global.localStorage.getItem(OFF_KEY); global.localStorage.setItem(OFF_KEY, val); } catch (e) { /* storage blocked */ }
    return null;
  }

  /* Each part returns something with destroy(), or nothing. */
  function parts(ctx) {
    var list = [];
    if (ctx.weather === "snow") list.push(load("snow.js").then(function () {
      global.initSnow.CONFIG.rise = 20 * ctx.speed;
      return global.initSnow();
    }));
    else if (ctx.weather !== "clear") list.push(load("scene.js").then(function () { return load("seasons/" + ctx.weather + ".js"); }).then(function () {
      return global.Scenes.start(ctx.weather, { speed: ctx.speed });
    }));
    if (ctx.event) list.push(load("scene.js").then(function () { return load("events/" + ctx.event + ".js"); }).then(function () {
      return global.Scenes.start(ctx.event, { speed: ctx.speed });
    }));
    var parked, whenParked = new Promise(function (ok) { parked = ok; });
    list.push(whenParked.then(function () { return load("arcade.js"); }).then(function () { return global.Arcade.start({ weather: ctx.weather }); }));
    list.push(load("tick-art.js").then(function () { return load("tick.js"); }).then(function () {
      return global.Tick.start({ season: ctx.season, night: ctx.night, event: ctx.event, weather: ctx.weather, design: ctx.options.design || DESIGN[WEATHER[ctx.season]] || "bell", car: ctx.options.car, onParked: parked });
    }));
    return list;
  }

  function run() {
    var p = pick(options), run_ = { items: [], dead: false };
    var ctx = { event: p.event, season: p.season, night: p.night, region: p.region, weather: options.weather || weatherFor(p.season, p.event), speed: options.speed || 1, options: options };
    running = run_;
    parts(ctx).forEach(function (job) {
      job.then(function (item) {
        if (!item) return;
        if (run_.dead) item.destroy(); else run_.items.push(item);
      }).catch(function (e) { console.warn("season: a part did not start", e); });
    });
  }
  function halt() {
    if (!running) return;
    running.dead = true;
    running.items.forEach(function (item) { item.destroy(); });
    running = null;
  }

  function button() {   // one on/off switch for the whole scene, next to the theme controls
    var slot = doc.querySelector(".side .tools") || doc.querySelector(".pbar .pwrap");
    var el = doc.createElement("button");
    el.type = "button";
    el.className = "season-tog " + (slot && slot.classList.contains("pwrap") ? "pbtn" : "tool-btn");
    el.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '<circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M12 13l2.5 1.5M4.5 6.5l3-2.5M19.5 6.5l-3-2.5M8 19.5l-1.5 2M16 19.5l1.5 2"/><path class="season-slash" d="M4 4l16 17"/></svg>';
    if (slot) slot.insertBefore(el, slot.querySelector(".pbtn.theme") || slot.firstChild);
    else { el.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9995"; doc.body.appendChild(el); }
    function sync() {
      var on = stored() !== "1", label = on ? "Turn the seasonal scene off" : "Turn the seasonal scene on";
      el.setAttribute("aria-pressed", String(on)); el.setAttribute("aria-label", label); el.title = label;
      el.querySelector(".season-slash").style.display = on ? "none" : "";
    }
    el.addEventListener("click", function () {
      if (stored() === "1") { stored("0"); run(); } else { stored("1"); halt(); }
      sync();
    });
    sync();
    return el;
  }

  function fromUrl() {   // previews: ?season=monsoon  ?region=south  ?time=night
    var out = {}, q = new URLSearchParams(global.location.search);
    ["season", "region", "time", "event"].forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    return out;
  }

  function start(opts) {
    stop();
    options = opts || {};
    options.button = button();
    if (stored() !== "1") run();
  }
  function stop() {
    halt();
    if (options && options.button) options.button.remove();
    options = null;
  }

  function act(name) { if (running) running.items.forEach(function (item) { if (item.act) item.act(name); }); }

  var Season = { act: act, weatherFor: weatherFor, eventOf: eventOf, fromUrl: fromUrl, SEASONS: SEASONS, WEATHER: WEATHER, regionOf: regionOf, seasonOf: seasonOf, isNight: isNight, zone: zone, pick: pick, start: start, stop: stop };
  if (typeof module === "object" && module.exports) module.exports = Season;
  else global.Season = Season;
})(typeof window === "object" ? window : this);
