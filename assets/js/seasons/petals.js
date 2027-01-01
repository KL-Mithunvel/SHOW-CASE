/* Spring: petals drift down and a bed of flowers opens along the bottom. Flowers near the pointer open wider;
   a click among them bursts petals into the air. */
Scenes.register("petals", function (env) {
  "use strict";
  var COLORS = ["#ff8fb8", "#ffb7d2", "#fff1f6", "#ffd23f", "#b79bff", "#ff7d6b"];
  var flowers = [], petals = [], burst = [];

  function flower(x, i) {
    return { x: x, h: i % 3 === 0 ? env.rnd(26, 46) : env.rnd(8, 28), r: env.rnd(4, 7.5), c: env.pick(COLORS), g: 0, delay: env.rnd(0, 18), ph: env.rnd(0, 7), open: 0 };
  }
  function petal(anywhere) {
    return { x: env.rnd(0, env.W), y: anywhere ? env.rnd(0, env.H) : env.rnd(-60, -8), vx: 0, vy: env.rnd(18, 42), a: env.rnd(0, 7), va: env.rnd(-2, 2), r: env.rnd(3, 6), c: env.pick(COLORS.slice(0, 3)), ph: env.rnd(0, 7) };
  }
  function drawPetal(ctx, p, alpha) {
    ctx.globalAlpha = alpha; ctx.fillStyle = p.c; ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * (0.35 + 0.25 * Math.abs(Math.sin(p.a * 1.7))), p.a, 0, 7); ctx.fill();
  }

  return {
    resize: function () {
      var n = Math.round(env.W / (env.mobile ? 13 : 11)), i;
      flowers = [];
      for (i = 0; i < n; i++) flowers.push(flower((i + env.rnd(0.1, 0.9)) * env.W / n, i));
      var count = env.reduce ? 0 : env.mobile ? 28 : 70;
      while (petals.length < count) petals.push(petal(true));
      petals.length = count;
    },
    still: function () { flowers.forEach(function (f) { f.g = 1; }); },
    click: function (x, y) {
      if (y < env.H - 60) return;
      for (var i = 0; i < 26; i++) burst.push({ x: x + env.rnd(-14, 14), y: env.H - env.rnd(8, 36), vx: env.rnd(-90, 90), vy: env.rnd(-220, -60), a: env.rnd(0, 7), va: env.rnd(-6, 6), r: env.rnd(3, 5.5), c: env.pick(COLORS), life: env.rnd(1, 2) });
      if (burst.length > 150) burst.splice(0, burst.length - 150);
    },
    update: function (dt) {
      var p = env.pointer, wind = 14 + 22 * Math.sin(env.time * 0.23);
      flowers.forEach(function (f) {
        f.g = Math.min(1, Math.max(0, (env.time * env.speed - f.delay) / 5));
        var near = p.on && Math.abs(p.x - f.x) < 55 && p.y > env.H - 110;
        f.open += ((near ? 1 : 0) - f.open) * Math.min(1, dt * 6);
      });
      petals.forEach(function (q, i) {
        var dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 8100) { q.vx += dx * dt * 5 + p.vx * dt * 12; q.y += dy * dt * 1.5; }
        q.vx += (wind + 26 * Math.sin(env.time * 1.4 + q.ph) - q.vx) * dt * 1.5;
        q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
        if (q.x > env.W + 10) q.x = -10; else if (q.x < -10) q.x = env.W + 10;
        if (q.y > env.H - 4) petals[i] = petal(false);
      });
      burst = burst.filter(function (q) {
        q.vy += 240 * dt; q.vx *= 0.98; q.vy *= 0.98; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; q.life -= dt;
        return q.life > 0;
      });
    },
    draw: function (ctx) {
      var H = env.H, i;
      flowers.forEach(function (f) {
        if (f.g <= 0) return;
        var sway = env.reduce ? 0 : Math.sin(env.time * 1.3 + f.ph) * 3, h = f.h * Math.min(1, f.g * 1.5), x = f.x + sway, y = H - h;
        var bloom = Math.max(0, f.g * 1.6 - 0.6), r = f.r * bloom * (1 + 0.6 * f.open);
        ctx.globalAlpha = 1; ctx.strokeStyle = env.dark ? "#3f9b5c" : "#4c9d57"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(f.x, H + 2); ctx.quadraticCurveTo(f.x, H - h * 0.5, x, y); ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.ellipse(f.x + 4, H - h * 0.35, 5, 2, -0.6, 0, 7); ctx.fill();
        if (r <= 0.3) { ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); return; }
        ctx.fillStyle = f.c; ctx.strokeStyle = "rgba(60,20,40,.28)"; ctx.lineWidth = 0.8;
        for (i = 0; i < 5; i++) {
          var a = i * 1.2566 + f.ph + f.open * 0.6;
          ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.72, r * 0.5, a, 0, 7); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = f.c === "#ffd23f" ? "#c9621a" : "#ffd23f"; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, 7); ctx.fill();
      });
      petals.forEach(function (q) { drawPetal(ctx, q, 0.85); });
      burst.forEach(function (q) { drawPetal(ctx, q, Math.min(1, q.life)); });
      ctx.globalAlpha = 1;
    }
  };
});
