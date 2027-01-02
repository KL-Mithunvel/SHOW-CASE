/* Checks every season boundary. Run from the repo root: node tools/test_season.js */
const assert = require("assert");
const S = require("../assets/js/season.js");
const at = (md, h = 12) => { const [m, d] = md.split("-").map(Number); return new Date(2027, m - 1, d, h); };
const cases = {
  india: { "12-01": "winter", "01-31": "winter", "02-01": "spring", "03-15": "spring", "03-16": "summer", "05-31": "summer",
           "06-01": "monsoon", "09-30": "monsoon", "10-01": "autumn", "11-30": "autumn" },
  north: { "12-01": "winter", "02-28": "winter", "03-01": "spring", "05-31": "spring", "06-01": "summer", "08-31": "summer",
           "09-01": "autumn", "11-30": "autumn" },
  south: { "12-01": "summer", "02-28": "summer", "03-01": "autumn", "05-31": "autumn", "06-01": "winter", "08-31": "winter",
           "09-01": "spring", "11-30": "spring" }
};
let n = 0;
for (const region in cases) for (const md in cases[region]) { assert.strictEqual(S.seasonOf(region, at(md)), cases[region][md], `${region} ${md}`); n++; }
for (const [tz, r] of [["Asia/Kolkata", "india"], ["Asia/Calcutta", "india"], ["Europe/Berlin", "north"], ["America/New_York", "north"],
                       ["Australia/Sydney", "south"], ["America/Sao_Paulo", "south"], ["", "north"]]) { assert.strictEqual(S.regionOf(tz), r, tz); n++; }
for (const [h, night] of [[21, false], [22, true], [0, true], [5, true], [6, false]]) { assert.strictEqual(S.isNight(at("01-02", h)), night, `hour ${h}`); n++; }
assert.deepStrictEqual(S.pick({ tz: "Asia/Kolkata", date: at("01-02", 23) }), { region: "india", season: "winter", night: true, event: "newyear" }); n++;
assert.deepStrictEqual(S.pick({ region: "south", season: "monsoon", time: "day", date: at("01-02", 23) }), { region: "south", season: "monsoon", night: false, event: "newyear" }); n++;
for (const [md, ev] of [["12-30", null], ["12-31", "newyear"], ["01-02", "newyear"], ["01-03", null], ["01-27", "birthday"], ["01-28", null],
  ["02-13", null], ["02-14", "valentine"], ["02-15", null],
  ["01-13", null], ["01-14", "pongal"], ["01-17", "pongal"], ["01-18", null], ["09-15", "engineers"], ["09-16", null],
  ["10-27", null], ["10-28", "diwali"], ["10-30", "diwali"], ["10-31", "halloween"], ["12-23", null], ["12-24", "christmas"], ["12-26", "christmas"], ["12-27", null],
  ["03-14", "piday"], ["03-15", null], ["06-05", "environment"], ["06-06", null], ["10-03", null], ["10-04", "spaceweek"], ["10-10", "spaceweek"], ["10-11", null]]) { assert.strictEqual(S.eventOf(at(md)), ev, md); n++; }
assert.strictEqual(S.pick({ date: at("01-27"), event: "none" }).event, null); n++;
assert.strictEqual(S.weatherFor("winter", null), "snow"); assert.strictEqual(S.weatherFor("monsoon", null), "rain"); n += 2;
for (const ev of ["newyear", "birthday", "valentine", "pongal", "diwali", "engineers", "halloween", "piday", "environment", "spaceweek"]) { assert.strictEqual(S.weatherFor("winter", ev), "clear", ev); n++; }
assert.strictEqual(S.weatherFor("summer", "christmas"), "snow"); n++;
console.log(`all ${n} season checks passed`);
