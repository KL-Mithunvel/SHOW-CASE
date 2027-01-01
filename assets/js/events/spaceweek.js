/* World Space Week (4 to 10 October): faint stars, a small rocket on its pad that lifts off when clicked
   (and once on arrival), and a six-wheel rover crawling along the bottom. */
Scenes.register("spaceweek", function (env) {
  "use strict";
  var stars = [], smoke = [], lift = 0, speed = 0, count = 3, rover = 250;
  function px() { return env.W - (env.mobile ? 104 : 170); }
  function launch() { if (count <= 0 && !lift) count = 3; }
  return {
    resize: function () {
      stars = [];
      for (var i = 0; i < (env.mobile ? 20 : 45); i++) stars.push({ x: env.rnd(0, env.W), y: env.rnd(0, env.H * 0.7), r: env.rnd(0.7, 1.7), ph: env.rnd(0, 7) });
    },
    click: function (x, y) { if (Math.abs(x - px()) < 34 && y > env.H - 110) launch(); },
    update: function (dt) {
      rover += 16 * dt; if (rover > env.W + 40) rover = -40;
      if (count > 0) { count -= dt; if (count <= 0) speed = 10; }
      else if (speed) {
        speed += 220 * dt; lift += speed * dt;
        for (var i = 0; i < 2; i++) smoke.push({ x: px() + env.rnd(-6, 6), y: env.H - 14 - lift + env.rnd(0, 10), vx: env.rnd(-24, 24), vy: env.rnd(20, 90), r: env.rnd(3, 8), life: env.rnd(0.5, 1.4) });
        if (lift > env.H + 120) { lift = 0; speed = 0; }
      }
      smoke.forEach(function (s) { s.x += s.vx * dt; s.y = Math.min(env.H - 4, s.y + s.vy * dt); s.r += 6 * dt; s.life -= dt; });
      smoke = smoke.filter(function (s) { return s.life > 0; });
    },
    draw: function (ctx) {
      var H = env.H, t = env.reduce ? 0 : env.time, x = px(), y = H - 14 - lift, i;
      ctx.fillStyle = env.dark ? "#fff" : "#6b76a8";
      stars.forEach(function (s) { ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.2 + s.ph)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
      smoke.forEach(function (s) { ctx.globalAlpha = Math.min(0.5, s.life); ctx.fillStyle = "#c9ccd6"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#6d6d74"; ctx.fillRect(x - 24, H - 10, 48, 10);
      if (speed) { ctx.fillStyle = "#ffb02e"; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x, y + 20 + Math.sin(t * 40) * 6); ctx.lineTo(x + 8, y); ctx.fill(); }
      ctx.fillStyle = "#e5484d"; ctx.beginPath(); ctx.moveTo(x - 11, y - 26); ctx.lineTo(x - 22, y); ctx.lineTo(x - 11, y - 6); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 11, y - 26); ctx.lineTo(x + 22, y); ctx.lineTo(x + 11, y - 6); ctx.fill();
      ctx.fillStyle = "#e9ecf2"; ctx.strokeStyle = "#3a4152"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 11, y - 4); ctx.lineTo(x - 11, y - 46); ctx.quadraticCurveTo(x, y - 76, x + 11, y - 46); ctx.lineTo(x + 11, y - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5b8cff"; ctx.beginPath(); ctx.arc(x, y - 40, 6, 0, 7); ctx.fill(); ctx.stroke();
      if (count > 0 && count < 3) { ctx.font = "800 16px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = env.dark ? "#ffd23f" : "#8a5a10"; ctx.fillText(String(Math.ceil(count)), x, y - 84); }
      // the rover
      var rx = rover, b = env.reduce ? 0 : Math.sin(rover / 5);
      ctx.fillStyle = "#c9a23a"; ctx.fillRect(rx - 20, H - 24 + b, 40, 10);
      ctx.strokeStyle = "#8b93a5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx + 10, H - 24); ctx.lineTo(rx + 10, H - 38); ctx.stroke(); ctx.fillStyle = "#3a4152"; ctx.fillRect(rx + 5, H - 44, 12, 7);
      ctx.fillStyle = "#1c1d22"; for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(rx + i * 16, H - 8, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#9aa3ad"; for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(rx + i * 16, H - 8, 2.5, 0, 7); ctx.fill(); }
    }
  };
});
