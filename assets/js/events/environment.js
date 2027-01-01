/* World Environment Day (5 June): a sapling on a little mound. Each click waters it and it grows into a tree. */
Scenes.register("environment", function (env) {
  "use strict";
  var grown = 0.25, shown = 0.1, drops = [];
  function x() { return env.W - (env.mobile ? 104 : 170); }
  return {
    still: function () { shown = grown = 0.8; },
    click: function (cx, cy) {
      if (Math.abs(cx - x()) > 45 || cy < env.H - 140) return;
      grown = Math.min(1, grown + 0.18);
      for (var i = 0; i < 22; i++) drops.push({ x: x() + env.rnd(-22, 22), y: env.H - 150 + env.rnd(-20, 20), v: env.rnd(90, 190) });
    },
    update: function (dt) {
      grown = Math.min(1, grown + dt * 0.006 * env.speed);
      shown += (grown - shown) * Math.min(1, dt * 2);
      drops.forEach(function (d) { d.y += d.v * dt; });
      drops = drops.filter(function (d) { return d.y < env.H - 20; });
    },
    draw: function (ctx) {
      var bx = x(), base = env.H - 18, h = 20 + 95 * shown, sway = env.reduce ? 0 : Math.sin(env.time * 1.4) * 3 * shown, i;
      ctx.lineCap = "round";
      ctx.fillStyle = "#7a5230"; ctx.beginPath(); ctx.ellipse(bx, env.H + 2, 40, 22, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 2 + 6 * shown; ctx.beginPath(); ctx.moveTo(bx, base); ctx.quadraticCurveTo(bx, base - h * 0.5, bx + sway, base - h); ctx.stroke();
      ctx.fillStyle = "#3f9b5c";
      for (i = 0; i < 3 + Math.round(shown * 9); i++) {
        var a = i * 2.4, r = (4 + 24 * shown) * (i % 3 ? 0.8 : 0.4);
        ctx.fillStyle = i % 2 ? "#4cb36b" : "#3f9b5c"; ctx.beginPath(); ctx.ellipse(bx + sway + Math.cos(a) * r, base - h + Math.sin(a) * r * 0.7, 5 + 8 * shown, 3.5 + 6 * shown, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "#6fc3ff"; drops.forEach(function (d) { ctx.beginPath(); ctx.ellipse(d.x, d.y, 1.8, 3.6, 0, 0, 7); ctx.fill(); });
      if (grown < 0.9) { ctx.font = "700 12px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = env.dark ? "#9be3ae" : "#2c6e3f"; ctx.fillText("click to water", bx, base - h - 40); }
    }
  };
});
