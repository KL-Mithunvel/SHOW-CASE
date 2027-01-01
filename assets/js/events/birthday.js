/* 27 January: one shower of confetti on arrival, and a few balloons drifting up the margins. Click a balloon to pop it. */
Scenes.register("birthday", function (env) {
  "use strict";
  var COLORS = ["#ff5a7a", "#ffd23f", "#43b581", "#5b8cff", "#b07cff"];
  var balloons = [], bits = [], wait = 1, showered = false;

  function balloon() {
    var side = Math.random() < 0.5;
    return { x: env.W * (side ? env.rnd(0.03, 0.14) : env.rnd(0.86, 0.97)), y: env.H + 60, r: env.mobile ? env.rnd(11, 15) : env.rnd(16, 24), v: env.rnd(28, 46), ph: env.rnd(0, 7), c: env.pick(COLORS) };
  }
  function confetti(x, y, n, spread) {
    for (var i = 0; i < n; i++) bits.push({ x: x + env.rnd(-spread, spread), y: y + env.rnd(-20, 20), vx: env.rnd(-60, 60), vy: env.rnd(-60, 60), a: env.rnd(0, 7), va: env.rnd(-8, 8), c: env.pick(COLORS), life: env.rnd(2.5, 5) });
  }
  return {
    still: function () { balloons = [balloon(), balloon()]; balloons.forEach(function (b, i) { b.y = env.H * (0.3 + i * 0.25); }); },
    click: function (x, y) {
      balloons = balloons.filter(function (b) {
        if ((x - b.x) * (x - b.x) + (y - b.y) * (y - b.y) > (b.r + 6) * (b.r + 6)) return true;
        confetti(b.x, b.y, 30, 6); return false;
      });
    },
    update: function (dt) {
      if (!showered) { showered = true; confetti(env.W / 2, -10, env.mobile ? 60 : 140, env.W / 2); }
      wait -= dt * Math.min(3, env.speed);
      if (wait <= 0 && balloons.length < (env.mobile ? 2 : 5)) { balloons.push(balloon()); wait = env.rnd(3, 6); }
      balloons.forEach(function (b) { b.y -= b.v * dt; });
      balloons = balloons.filter(function (b) { return b.y > -80; });
      bits = bits.filter(function (q) { q.vy += (70 - q.vy) * dt * 2; q.vx *= 1 - dt; q.x += (q.vx + Math.sin(q.a) * 20) * dt; q.y += q.vy * dt; q.a += q.va * dt; q.life -= dt; return q.life > 0 && q.y < env.H; });
    },
    draw: function (ctx) {
      balloons.forEach(function (b) {
        var x = b.x + Math.sin(env.time * 1.1 + b.ph) * 7;
        ctx.globalAlpha = 0.85; ctx.strokeStyle = "rgba(150,150,160,.8)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, b.y + b.r * 1.2); ctx.quadraticCurveTo(x - 7, b.y + b.r * 2, x + 2, b.y + b.r * 3); ctx.stroke();
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.ellipse(x, b.y, b.r, b.r * 1.2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 4, b.y + b.r * 1.32); ctx.lineTo(x, b.y + b.r * 1.15); ctx.lineTo(x + 4, b.y + b.r * 1.32); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.ellipse(x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.18, b.r * 0.32, 0.5, 0, 7); ctx.fill();
      });
      bits.forEach(function (q) { ctx.globalAlpha = Math.min(1, q.life); ctx.fillStyle = q.c; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.fillRect(-3.5, -2, 7, 4); ctx.restore(); });
      ctx.globalAlpha = 1;
    }
  };
});
