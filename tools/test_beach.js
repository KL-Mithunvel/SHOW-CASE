/* Runs the summer sea for ten minutes of scene time, with castles, and checks the water stays calm enough.
   Run from the repo root: node tools/test_beach.js */
const assert = require("assert"), fs = require("fs"), path = require("path");
let factory;
new Function("Scenes", fs.readFileSync(path.join(__dirname, "../assets/js/seasons/sun.js"), "utf8"))({ register: (n, f) => { factory = f; } });
for (const W of [390, 900, 1366, 2560]) {
  const env = { W, H: 700, mobile: W <= 700, time: 0, speed: 1, reduce: false, dark: true, pointer: { x: -999, y: -999, vx: 0, vy: 0, on: false }, rnd: (a, b) => a + Math.random() * (b - a) };
  const s = factory(env);
  s.resize();
  let high = 0, reach = W;
  for (let t = 0; t < 600 * 60; t++) {
    if (t % 1800 === 0) for (let x = W * 0.35; x < W * 0.6; x += 18) { s.click(x, 690); s.release(); }
    s.update(t % 97 === 0 ? 0.033 : 1 / 60); env.time += 1 / 60;
    const w = s.water();
    for (let i = 0; i < w.d.length; i++) {
      assert.ok(Number.isFinite(w.d[i]) && w.d[i] >= 0, `bad depth at ${t}`);
      high = Math.max(high, w.top[i]);
      if (w.d[i] > 0.6) reach = Math.min(reach, i * 6);
    }
  }
  console.log(`width ${W}: highest water ${high.toFixed(0)} px, furthest run-up at x=${reach}`);
  assert.ok(high < 75, "the water throws up spikes");
  assert.ok(reach < W * 0.68, "waves never climb the beach");
}
// the ball knocks a castle down
const env = { W: 1366, H: 700, mobile: false, time: 0, speed: 1, reduce: false, dark: true, pointer: { x: -999, y: -999, vx: 0, vy: 0, on: false }, rnd: (a, b) => a + Math.random() * (b - a) };
const s = factory(env);
s.resize();
const { ball, castle, block } = s.toys();
for (let k = 0; k < 4; k++) { s.click(600, 660); s.release(); }
const j = Math.floor(600 / block);
assert.strictEqual(castle[j].h, 4);
ball.x = 540; ball.y = 700 - 30 - ball.r; ball.vx = 420; ball.vy = 0;
for (let t = 0; t < 30; t++) s.update(1 / 60);
assert.ok(castle[j].h <= 2, "a fast ball should knock levels off");
console.log("the ball knocks castles down");
console.log("beach checks passed");
