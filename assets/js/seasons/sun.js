/* Summer: a low sun, a strip of beach with the sea lapping at it, a palm behind Tick and a beach ball the visitor can flick. */
Scenes.register("sun", function (env) {
  "use strict";
  var ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 13 }, puffs = [];
  var FLOOR = 14;

  function sand(x) { return env.H - FLOOR + Math.sin(x / 90) * 2.5 + Math.sin(x / 37 + 2) * 1.2; }
  function palm(ctx) {
    var x = env.W - (env.mobile ? 14 : 22), base = env.H - 8, h = env.mobile ? 100 : 170, i, sway = env.reduce ? 0 : Math.sin(env.time * 0.8) * 0.05;
    var tx = x - h * 0.22, ty = base - h;
    ctx.strokeStyle = "#8b5e34"; ctx.lineCap = "round"; ctx.lineWidth = h * 0.065;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + 4, base - h * 0.55, tx, ty); ctx.stroke();
    ctx.fillStyle = env.dark ? "#2f8f57" : "#37a061";
    [-2.9, -2.35, -1.7, -1.05, -0.35, 0.35].forEach(function (a) {
      var len = h * 0.46, ex, ey; a += sway;
      ex = tx + Math.cos(a) * len; ey = ty + Math.sin(a) * len * 0.75 + len * 0.28;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.75 - len * 0.2, ex, ey);
      ctx.quadraticCurveTo(tx + Math.cos(a) * len * 0.5, ty + Math.sin(a) * len * 0.4 + len * 0.05, tx, ty); ctx.fill();
    });
    ctx.fillStyle = "#6f4322";
    for (i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.arc(tx + i * 5, ty + 6, h * 0.035, 0, 7); ctx.fill(); }
  }

  return {
    resize: function () { if (!ball.x || ball.x > env.W) ball.x = env.W * 0.22; ball.y = env.H - FLOOR - ball.r; },
    click: function (x, y) {
      if (y < env.H - 50) return;
      for (var i = 0; i < 16; i++) puffs.push({ x: x + env.rnd(-5, 5), y: sand(x), vx: env.rnd(-60, 60), vy: env.rnd(-130, -30), life: env.rnd(0.4, 0.9) });
      if (puffs.length > 120) puffs.splice(0, puffs.length - 120);
    },
    update: function (dt) {
      var p = env.pointer, dx = ball.x - p.x, dy = ball.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
      if (p.on && d < ball.r + 12) { ball.vx = dx / (d || 1) * 180 + p.vx * 14; ball.vy = Math.min(-160, dy / (d || 1) * 180 + p.vy * 10); }
      ball.vy += 700 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.vx * dt / ball.r;
      var floor = sand(ball.x) - ball.r;
      if (ball.y > floor) { ball.y = floor; ball.vy = ball.vy > 60 ? -ball.vy * 0.55 : 0; ball.vx *= Math.exp(-1.2 * dt); }
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.7; }
      if (ball.x > env.W - ball.r) { ball.x = env.W - ball.r; ball.vx = -Math.abs(ball.vx) * 0.7; }
      puffs = puffs.filter(function (q) { q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
    },
    draw: function (ctx) {
      var W = env.W, H = env.H, x, i, sx = W - (env.mobile ? 46 : 110), sy = env.mobile ? 78 : 96, t = env.reduce ? 0 : env.time;
      // sun: soft glow, slow rays; faint enough to read through
      var g = ctx.createRadialGradient(sx, sy, 6, sx, sy, 90);
      g.addColorStop(0, "rgba(255,206,64,.55)"); g.addColorStop(1, "rgba(255,206,64,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,190,40,.45)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (i = 0; i < 10; i++) { var a = i * 0.6283 + t * 0.12; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30); ctx.lineTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,200,50,.8)"; ctx.beginPath(); ctx.arc(sx, sy, 22, 0, 7); ctx.fill();
      palm(ctx);
      // sand
      ctx.fillStyle = env.dark ? "#d9b872" : "#f0d595";
      ctx.beginPath(); ctx.moveTo(0, H); for (x = 0; x <= W + 12; x += 12) ctx.lineTo(x, sand(x)); ctx.lineTo(W, H); ctx.fill();
      // sea on the left part of the beach, washing in and out
      var reach = W * 0.16 + Math.sin(t * 0.7) * 30;
      ctx.fillStyle = "rgba(56,160,214,.7)";
      ctx.beginPath(); ctx.moveTo(0, H);
      for (x = 0; x <= reach; x += 10) ctx.lineTo(x, H - (FLOOR + 5) * (1 - x / (reach + 1)) + Math.sin(x / 18 - t * 3) * 1.8);
      ctx.lineTo(reach, H); ctx.fill();
      // ball
      ["#ff5a5f", "#ffffff", "#2d9cdb", "#ffd23f", "#ffffff", "#43b581"].forEach(function (c, k) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.arc(ball.x, ball.y, ball.r, ball.a + k * 1.0472, ball.a + (k + 1) * 1.0472); ctx.fill();
      });
      ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7); ctx.stroke();
      ctx.fillStyle = "#c9a45c"; puffs.forEach(function (q) { ctx.fillRect(q.x, q.y, 2.2, 2.2); });
    }
  };
});
