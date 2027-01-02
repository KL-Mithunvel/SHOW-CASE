/* Valentine's Day (14 February): a few hearts float up the margins and a heart balloon waits in the corner. Click the page for more. */
Scenes.register("valentine", function (env) {
  "use strict";
  var hearts = [], wait = 0.4, next = 0;
  function add(x, y) {
    hearts.push({ x: x, y: y, v: env.rnd(22, 40), s: env.rnd(6, 12), p: env.rnd(0, 7), c: next++ % 2 ? "#ff7a9c" : "#e0355a" });
    if (hearts.length > 40) hearts.shift();
  }
  function margin(y) { add(env.W * (next % 2 ? env.rnd(0.82, 0.97) : env.rnd(0.03, 0.18)), y); }
  function heart(ctx, x, y, s, colour) {
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x, y + s);
    ctx.bezierCurveTo(x - s * 1.7, y - s * 0.1, x - s * 0.8, y - s * 1.3, x, y - s * 0.4);
    ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.7, y - s * 0.1, x, y + s);
    ctx.fill();
  }
  return {
    still: function () { for (var i = 0; i < 8; i++) margin(env.H * (0.2 + i * 0.08)); },
    click: function (cx, cy) { for (var i = 0; i < 4; i++) add(cx + env.rnd(-18, 18), cy + env.rnd(-12, 12)); },
    update: function (dt) {
      wait -= dt * Math.min(3, env.speed);
      if (wait <= 0) { margin(env.H + 20); wait = 1.1; }
      hearts.forEach(function (h) { h.y -= h.v * dt; });
      hearts = hearts.filter(function (h) { return h.y > -30; });
    },
    draw: function (ctx) {
      var bx = env.W - (env.mobile ? 104 : 170), sway = env.reduce ? 0 : Math.sin(env.time * 1.2) * 6, s = env.mobile ? 20 : 30, by = env.H - (env.mobile ? 100 : 140);
      ctx.globalAlpha = 0.65; hearts.forEach(function (h) { heart(ctx, h.x + (env.reduce ? 0 : Math.sin(env.time + h.p) * 6), h.y, h.s, h.c); });
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = env.dark ? "#c9cdd6" : "#6b6f78"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx + sway, by + s); ctx.quadraticCurveTo(bx - sway, by + (env.H - by) * 0.6, bx, env.H); ctx.stroke();
      heart(ctx, bx + sway, by, s, "#e0355a");
      ctx.globalAlpha = 1;
    }
  };
});
