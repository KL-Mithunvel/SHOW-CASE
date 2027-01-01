/* Diwali: a row of lamps along the bottom, a firework now and then in the margins, and one wherever you click. */
Scenes.register("diwali", function (env) {
  "use strict";
  var COLORS = ["#ff5a7a", "#ffd23f", "#43e0c8", "#b07cff", "#ff9a3d"];
  var sparks = [], wait = 0.8;
  function burst(x, y) {
    var c = env.pick(COLORS);
    for (var i = 0, n = env.mobile ? 30 : 54; i < n; i++) {
      var a = i / n * 6.2832 + env.rnd(-0.1, 0.1), s = env.rnd(40, env.mobile ? 100 : 150);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: env.rnd(0.8, 1.6), c: i % 6 ? c : "#fff2c4" });
    }
    if (sparks.length > 500) sparks.splice(0, sparks.length - 500);
  }
  return {
    still: function () { burst(env.W * 0.88, env.H * 0.25); },
    click: burst,
    update: function (dt) {
      wait -= dt * Math.min(3, env.speed);
      if (wait <= 0) { burst(env.W * (Math.random() < 0.5 ? env.rnd(0.05, 0.2) : env.rnd(0.8, 0.95)), env.H * env.rnd(0.14, 0.45)); wait = env.rnd(4, 7); }
      sparks = sparks.filter(function (p) { p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 55 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
    },
    draw: function (ctx) {
      var H = env.H, t = env.reduce ? 0 : env.time, x, gap = env.mobile ? 46 : 74;
      ctx.lineCap = "round"; ctx.lineWidth = 2;
      sparks.forEach(function (p) { ctx.strokeStyle = p.c; ctx.globalAlpha = Math.min(0.9, p.life); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); ctx.stroke(); });
      ctx.globalAlpha = 1;
      for (x = env.mobile ? 180 : 250; x < env.W - 20; x += gap) {
        var flick = Math.sin(t * 9 + x) * 1.6, g = ctx.createRadialGradient(x, H - 20, 1, x, H - 20, 24);
        g.addColorStop(0, "rgba(255,190,60,.5)"); g.addColorStop(1, "rgba(255,190,60,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, H - 20, 24, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffb02e"; ctx.beginPath(); ctx.moveTo(x - 4, H - 13); ctx.quadraticCurveTo(x - 4, H - 20, x + flick, H - 28); ctx.quadraticCurveTo(x + 5, H - 19, x + 4, H - 13); ctx.fill();
        ctx.fillStyle = "#b65a34"; ctx.beginPath(); ctx.moveTo(x - 13, H - 13); ctx.quadraticCurveTo(x, H + 3, x + 13, H - 13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffd23f"; ctx.fillRect(x - 13, H - 14, 26, 2);
      }
    }
  };
});
