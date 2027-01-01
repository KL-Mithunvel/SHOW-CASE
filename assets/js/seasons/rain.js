/* Monsoon: rain, and a shallow flood that slowly rises along the bottom. The pointer makes ripples and a click splashes.
   Tick rows his boat in place (the boat is part of his costume, see tick-art.js). */
Scenes.register("rain", function (env) {
  "use strict";
  var COL = 8, MAX = 18, h = [], v = [], drops = [], splash = [], level = 5;

  function drop(anywhere) { return { x: env.rnd(-80, env.W), y: anywhere ? env.rnd(-20, env.H) : env.rnd(-140, -10), len: env.rnd(9, 18), s: env.rnd(520, 760) }; }
  function surface(x) {
    var i = Math.max(0, Math.min(h.length - 1, Math.round(x / COL)));
    return env.H - level - h[i] - (env.reduce ? 0 : Math.sin(x / 46 + env.time * 2) * 1.6);
  }
  function push(x, force) { var i = Math.round(x / COL); if (i > 0 && i < v.length - 1) { v[i] += force; v[i - 1] += force * 0.5; v[i + 1] += force * 0.5; } }
  function spray(x, y, n, power) {
    for (var i = 0; i < n; i++) splash.push({ x: x, y: y, vx: env.rnd(-40, 40) * power, vy: env.rnd(-90, -30) * power, life: env.rnd(0.2, 0.5) });
    if (splash.length > 200) splash.splice(0, splash.length - 200);
  }

  return {
    resize: function () {
      var n = Math.ceil(env.W / COL) + 1, i;
      h = []; v = []; for (i = 0; i < n; i++) { h.push(0); v.push(0); }
      var count = env.reduce ? 0 : env.mobile ? 70 : 170;
      while (drops.length < count) drops.push(drop(true));
      drops.length = count;
    },
    still: function () { level = 12; },
    click: function (x, y) { if (y > env.H - 70) { push(x, 120); spray(x, surface(x), 18, 2); } },
    update: function (dt) {
      var p = env.pointer, i, wind = 90 + 50 * Math.sin(env.time * 0.3);
      level = Math.min(MAX, level + dt * 0.35 * env.speed);
      if (p.on && p.y > env.H - level - 14 && Math.abs(p.vx) > 1) push(p.x, Math.min(40, Math.abs(p.vx)) * (p.vy < 0 ? -1 : 1));
      for (i = 0; i < h.length; i++) {   // springs joined to their neighbours
        var pull = ((h[i - 1] || 0) + (h[i + 1] || 0) - 2 * h[i]) * 220 - h[i] * 18;
        v[i] = (v[i] + pull * dt) * (1 - 1.8 * dt);
      }
      for (i = 0; i < h.length; i++) h[i] = Math.max(-8, Math.min(8, h[i] + v[i] * dt));
      drops.forEach(function (d, k) {
        d.y += d.s * dt; d.x += wind * dt;
        if (d.y > surface(d.x)) {
          if (Math.random() < 0.25) { spray(d.x, surface(d.x), 2, 1); push(d.x, 9); }
          drops[k] = drop(false);
        }
      });
      splash = splash.filter(function (q) { q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
    },
    draw: function (ctx) {
      var W = env.W, H = env.H, x;
      ctx.strokeStyle = env.dark ? "rgba(150,190,240,.38)" : "rgba(70,110,170,.35)"; ctx.lineWidth = 1.2; ctx.beginPath();
      drops.forEach(function (d) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.len * 0.15, d.y - d.len); });
      ctx.stroke();
      ctx.fillStyle = env.dark ? "rgba(52,120,190,.6)" : "rgba(80,155,220,.5)";
      ctx.beginPath(); ctx.moveTo(0, H);
      for (x = 0; x <= W + COL; x += COL) ctx.lineTo(x, surface(x));
      ctx.lineTo(W, H); ctx.fill();
      ctx.strokeStyle = "rgba(190,225,255,.75)"; ctx.lineWidth = 1.4; ctx.beginPath();
      for (x = 0; x <= W + COL; x += COL) ctx[x ? "lineTo" : "moveTo"](x, surface(x));
      ctx.stroke();
      ctx.fillStyle = "rgba(190,225,255,.85)"; splash.forEach(function (q) { ctx.fillRect(q.x, q.y, 2, 2); });
    }
  };
});
