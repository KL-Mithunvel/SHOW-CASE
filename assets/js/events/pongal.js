/* Pongal (14 to 17 January): kites in the sky, and a pot on the fire between two stalks of sugarcane.
   It boils over once on arrival, and again when clicked. */
Scenes.register("pongal", function (env) {
  "use strict";
  var COLORS = ["#ff5a7a", "#ffd23f", "#43b581", "#5b8cff", "#ff9a3d"];
  var kites = [], foam = [], boil = 0, first = 2;
  function px() { return env.W - (env.mobile ? 104 : 156); }
  function over() { boil = 3; }
  function cane(ctx, x, lean) {
    ctx.strokeStyle = "#7a9a3a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, env.H); ctx.lineTo(x + lean, env.H - 92); ctx.stroke();
    ctx.strokeStyle = "#54701f"; ctx.lineWidth = 2;
    for (var i = 1; i < 5; i++) { var k = i / 5; ctx.beginPath(); ctx.moveTo(x + lean * k - 4, env.H - 92 * k); ctx.lineTo(x + lean * k + 4, env.H - 92 * k - 1); ctx.stroke(); }
    ctx.strokeStyle = "#5f9c3f"; [-26, -8, 14, 30].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(x + lean, env.H - 90); ctx.quadraticCurveTo(x + lean + dx * 0.5, env.H - 118, x + lean + dx, env.H - 100); ctx.stroke(); });
  }
  return {
    resize: function () {
      kites = [];
      for (var i = 0, n = env.mobile ? 2 : 4; i < n; i++) kites.push({ x: env.W * (i % 2 ? env.rnd(0.78, 0.96) : env.rnd(0.03, 0.2)), y: env.H * env.rnd(0.14, 0.45), s: env.rnd(13, 21), ph: env.rnd(0, 7), c: COLORS[i], d: COLORS[(i + 2) % 5] });
    },
    click: function (x, y) { if (Math.abs(x - px()) < 34 && y > env.H - 80) over(); },
    update: function (dt) {
      if (first > 0) { first -= dt; if (first <= 0) over(); }
      if (boil > 0) {
        boil -= dt;
        for (var i = 0; i < 3; i++) foam.push({ x: px() + env.rnd(-17, 17), y: env.H - 46, vx: env.rnd(-22, 22), vy: env.rnd(-70, -10), r: env.rnd(2, 5), life: env.rnd(0.5, 1.2) });
      }
      foam = foam.filter(function (f) { f.vy += 110 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; return f.life > 0; });
    },
    draw: function (ctx) {
      var t = env.reduce ? 0 : env.time, x = px(), H = env.H, i;
      ctx.lineCap = "round";
      kites.forEach(function (k) {
        var kx = k.x + Math.sin(t * 0.7 + k.ph) * 22, ky = k.y + Math.sin(t * 1.1 + k.ph * 2) * 12, s = k.s;
        ctx.strokeStyle = "rgba(150,150,160,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kx, ky + s); ctx.quadraticCurveTo(kx + 14, ky + s * 2.4, kx + Math.sin(t * 2 + k.ph) * 10, ky + s * 3.6); ctx.stroke();
        ctx.globalAlpha = 0.85; ctx.fillStyle = k.c; ctx.beginPath(); ctx.moveTo(kx, ky - s); ctx.lineTo(kx + s * 0.8, ky); ctx.lineTo(kx, ky + s); ctx.lineTo(kx - s * 0.8, ky); ctx.fill();
        ctx.fillStyle = k.d; ctx.beginPath(); ctx.moveTo(kx, ky - s); ctx.lineTo(kx + s * 0.8, ky); ctx.lineTo(kx, ky); ctx.fill(); ctx.beginPath(); ctx.moveTo(kx, ky + s); ctx.lineTo(kx - s * 0.8, ky); ctx.lineTo(kx, ky); ctx.fill();
        ctx.globalAlpha = 1;
      });
      cane(ctx, x - 34, -8); cane(ctx, x + 34, 8);
      for (i = -1; i <= 1; i++) {   // fire
        var h = 12 + (env.reduce ? 0 : Math.sin(t * 13 + i * 2) * 4);
        ctx.fillStyle = i ? "#ff8a1e" : "#ffc83d"; ctx.beginPath(); ctx.moveTo(x + i * 9 - 5, H - 6); ctx.quadraticCurveTo(x + i * 9, H - 6 - h * 2, x + i * 9 + 5, H - 6); ctx.fill();
      }
      ctx.fillStyle = "#6d6d74"; [-18, 0, 18].forEach(function (dx) { ctx.fillRect(x + dx - 5, H - 8, 10, 8); });
      ctx.fillStyle = "#b65a34"; ctx.strokeStyle = "#5c2a16"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, H - 27, 22, 17, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillRect(x - 16, H - 47, 32, 7); ctx.strokeRect(x - 16, H - 47, 32, 7);
      ctx.strokeStyle = "#ffe9b0"; ctx.beginPath(); for (i = -18; i <= 18; i += 6) ctx.lineTo(x + i, H - 27 + (i % 12 ? 4 : -2)); ctx.stroke();
      ctx.fillStyle = "#fff8e6"; ctx.beginPath(); ctx.ellipse(x, H - 47, boil > 0 ? 18 : 13, boil > 0 ? 7 : 3, 0, 0, 7); ctx.fill();
      foam.forEach(function (f) { ctx.globalAlpha = Math.min(0.95, f.life); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      if (boil > 0) { ctx.font = "800 14px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = env.dark ? "#ffd23f" : "#a8521c"; ctx.fillText("Pongalo Pongal!", x, H - 104); }
    }
  };
});
