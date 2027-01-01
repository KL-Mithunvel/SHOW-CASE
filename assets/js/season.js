/* season.js: decides which seasonal scene a visitor gets, and starts it.
   The place comes from the browser's time zone and the time from the visitor's clock. Nothing is sent anywhere.
   Season.pick({ tz, date, region, season, time }) -> { region, season, night }   (every field is optional) */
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
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }

  function pick(o) {
    o = o || {};
    var date = o.date || new Date();
    var region = o.region || regionOf(o.tz !== undefined ? o.tz : zone());
    var season = SEASONS.indexOf(o.season) >= 0 ? o.season : seasonOf(region, date);
    var night = o.time === "night" ? true : o.time === "day" ? false : isNight(date);
    return { region: region, season: season, night: night };
  }

  var Season = { SEASONS: SEASONS, regionOf: regionOf, seasonOf: seasonOf, isNight: isNight, zone: zone, pick: pick };
  if (typeof module === "object" && module.exports) module.exports = Season;
  else global.Season = Season;
})(typeof window === "object" ? window : this);
