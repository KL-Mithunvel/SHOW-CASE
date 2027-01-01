/* Christmas (24 to 26 December): a string of lights along the bottom and a present that pops open when clicked. */
Scenes.register("christmas", function (env) {
  "use strict";
  var COLORS = ["#ff4d4d", "#ffd23f", "#43d17a", "#4da3ff"];
  var open = 0, bits = [];
  function gx() { return env.W - (env.mobile ? 98 : 124); }
  return {
    click: function (x, y) {
      if (Math.abs(x - gx()) > 26 || y < env.H - 60) return;
      open = 3;
      for (var i = 0; i < 40; i++) bits.push({ x: gx(), y: env.H - 36, vx: env.rnd(-90, 90), vy: env.rnd(-240, -80), life: env.rnd(0.8, 1.8), c: env.pick(COLORS) });
    },
    update: function (dt) {
      open = Math.max(0, open - dt);
      bits = bits.filter(function (b) { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; return b.life > 0; });
    },
    draw: function (ctx) {
      var W = env.W, H = env.H, t = env.reduce ? 0 : env.time, x, i = 0, g = gx(), lift = open > 0 ? 16 : 0;
      ctx.strokeStyle = env.dark ? "#5a6b5a" : "#2f4a35"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, H - 14);
      for (x = 0; x < W; x += 46) ctx.quadraticCurveTo(x + 23, H - 2, x + 46, H - 14);
      ctx.stroke();
      for (x = 23; x < W; x += 23, i++) {
        var y = H - (i % 2 ? 14 : 8), on = Math.sin(t * 2.5 + i * 1.7) > -0.3;
        ctx.globalAlpha = on ? 1 : 0.35; ctx.fillStyle = COLORS[i % 4]; ctx.beginPath(); ctx.ellipse(x, y + 5, 3.6, 5.2, 0, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#c8312f"; ctx.fillRect(g - 20, H - 36, 40, 32); ctx.fillStyle = "#e04845"; ctx.fillRect(g - 23, H - 44 - lift, 46, 10);
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(g - 4, H - 36, 8, 32); ctx.fillRect(g - 4, H - 44 - lift, 8, 10);
      ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(g - 7, H - 48 - lift, 7, 4, 0.4, 0, 7); ctx.moveTo(g + 14, H - 48 - lift); ctx.ellipse(g + 7, H - 48 - lift, 7, 4, -0.4, 0, 7); ctx.stroke();
      bits.forEach(function (b) { ctx.globalAlpha = Math.min(1, b.life); ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, 4, 4); });
      ctx.globalAlpha = 1;
    }
  };
});
