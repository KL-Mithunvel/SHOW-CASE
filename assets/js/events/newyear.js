/* New Year: now and then a firework opens in the empty margins, over whatever the season is doing. */
Scenes.register("newyear", function (env) {
  "use strict";
  var COLORS = ["#ff5a7a", "#ffd23f", "#43e0c8", "#8f9bff", "#ff9a3d"];
  var rockets = [], sparks = [], wait = 0.6;

  function launch() {
    var side = Math.random() < 0.5;
    rockets.push({ x: env.W * (side ? env.rnd(0.05, 0.2) : env.rnd(0.8, 0.95)), y: env.H, top: env.H * env.rnd(0.14, 0.42), c: env.pick(COLORS) });
  }
  function burst(r) {
    for (var i = 0, n = env.mobile ? 26 : 48; i < n; i++) {
      var a = i / n * 6.2832 + env.rnd(-0.1, 0.1), s = env.rnd(45, env.mobile ? 100 : 150);
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: env.rnd(0.9, 1.6), c: r.c });
    }
  }
  return {
    still: function () { burst({ x: env.W * 0.88, y: env.H * 0.25, c: COLORS[1] }); },
    update: function (dt) {
      wait -= dt * Math.min(3, env.speed);
      if (wait <= 0) { launch(); wait = env.rnd(4, 8); }
      rockets = rockets.filter(function (r) { r.y -= 420 * dt; if (r.y > r.top) return true; burst(r); return false; });
      sparks = sparks.filter(function (p) { p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 55 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
    },
    draw: function (ctx) {
      ctx.lineCap = "round"; ctx.lineWidth = 2.2;
      rockets.forEach(function (r) { ctx.strokeStyle = r.c; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 12); ctx.stroke(); });
      sparks.forEach(function (p) { ctx.strokeStyle = p.c; ctx.globalAlpha = Math.min(0.85, p.life); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); ctx.stroke(); });
      ctx.globalAlpha = 1;
    }
  };
});
