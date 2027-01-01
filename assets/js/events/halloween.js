/* Halloween: a few lit pumpkins along the bottom and bats crossing the top. Click a pumpkin and it jumps. */
Scenes.register("halloween", function (env) {
  "use strict";
  var pumpkins = [], bats = [];
  return {
    resize: function () {
      var from = env.mobile ? 190 : 270, i;
      pumpkins = []; bats = [];
      for (i = 0; i < (env.mobile ? 3 : 6); i++) pumpkins.push({ x: from + (env.W - from - 40) * (i + env.rnd(0.2, 0.8)) / (env.mobile ? 3 : 6), r: env.rnd(12, 19), y: 0, v: 0, ph: env.rnd(0, 7) });
      for (i = 0; i < (env.mobile ? 2 : 4); i++) bats.push({ x: env.rnd(0, env.W), y: env.H * env.rnd(0.08, 0.35), s: env.rnd(30, 60), ph: env.rnd(0, 7) });
    },
    click: function (x, y) { pumpkins.forEach(function (p) { if (Math.abs(x - p.x) < p.r + 6 && y > env.H - p.r * 2 - 10) p.v = 220; }); },
    update: function (dt) {
      pumpkins.forEach(function (p) { p.v -= 600 * dt; p.y = Math.max(0, p.y + p.v * dt); if (!p.y) p.v = p.v < -80 ? -p.v * 0.4 : 0; });
      bats.forEach(function (b) { b.x += b.s * dt; if (b.x > env.W + 30) b.x = -30; });
    },
    draw: function (ctx) {
      var t = env.reduce ? 0 : env.time;
      bats.forEach(function (b) {
        var y = b.y + Math.sin(t * 2 + b.ph) * 14, f = Math.sin(t * 11 + b.ph) * 7;
        ctx.fillStyle = env.dark ? "#8d7bd6" : "#3a2f55"; ctx.beginPath();
        ctx.moveTo(b.x, y - 4); ctx.quadraticCurveTo(b.x - 10, y - 10 - f, b.x - 19, y - f); ctx.quadraticCurveTo(b.x - 10, y - 1, b.x - 6, y + 3); ctx.lineTo(b.x, y + 5);
        ctx.lineTo(b.x + 6, y + 3); ctx.quadraticCurveTo(b.x + 10, y - 1, b.x + 19, y - f); ctx.quadraticCurveTo(b.x + 10, y - 10 - f, b.x, y - 4); ctx.fill();
      });
      pumpkins.forEach(function (p) {
        var y = env.H - p.r * 0.8 - p.y, r = p.r, glow = 0.75 + 0.25 * Math.sin(t * 6 + p.ph);
        ctx.fillStyle = "#e8731a"; ctx.strokeStyle = "#8a3d06"; ctx.lineWidth = 1.5;
        [-0.55, 0.55, 0].forEach(function (o) { ctx.beginPath(); ctx.ellipse(p.x + o * r, y, r * 0.65, r * 0.85, 0, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.fillStyle = "#4f7a2a"; ctx.fillRect(p.x - 2, y - r * 1.15, 5, r * 0.4);
        ctx.fillStyle = "rgba(255,222,90," + glow.toFixed(2) + ")"; ctx.beginPath();
        [-1, 1].forEach(function (s) { ctx.moveTo(p.x + s * r * 0.55, y - r * 0.1); ctx.lineTo(p.x + s * r * 0.33, y - r * 0.45); ctx.lineTo(p.x + s * r * 0.14, y - r * 0.1); });
        ctx.moveTo(p.x - r * 0.6, y + r * 0.18); [-0.35, -0.12, 0.12, 0.35].forEach(function (o, i) { ctx.lineTo(p.x + o * r, y + r * (i % 2 ? 0.3 : 0.52)); }); ctx.lineTo(p.x + r * 0.6, y + r * 0.18); ctx.lineTo(p.x, y + r * 0.34); ctx.fill();
      });
    }
  };
});
