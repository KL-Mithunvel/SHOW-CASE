/* Autumn: some leaves already lie on the ground and a few more drift down, thickening slowly; now and then a man with a leaf blower walks across and clears them.
   The pointer kicks leaves about, and they pile up again. */
Scenes.register("leaves", function (env) {
  "use strict";
  var COL = 8, CAP = 22, FIRST_AIR = 8, COLORS = ["#c8641c", "#e08a1e", "#a9461b", "#d9a514", "#8c5a22"];
  var h = [], leaves = [], man = null, since = 0, air = FIRST_AIR, most = 40;

  function heap(x) { return h[Math.max(0, Math.min(h.length - 1, Math.floor(x / COL)))] || 0; }
  function fresh(anywhere) {
    return { s: 0, x: env.rnd(0, env.W), y: anywhere ? env.rnd(-env.H, -10) : env.rnd(-220, -12), vx: 0, vy: env.rnd(30, 60), a: env.rnd(0, 7), va: env.rnd(-2, 2), r: env.rnd(5, 8.5), c: env.pick(COLORS), ph: env.rnd(0, 7), rise: 0 };
  }
  function lift(l) {   // take a resting leaf off the pile
    if (l.s !== 1) return;
    var i = Math.floor(l.x / COL);
    if (h[i] !== undefined) h[i] = Math.max(0, h[i] - l.rise);
    l.s = 2;   // thrown
  }
  function lay(x) {   // a leaf already lying on the ground
    var k = Math.floor(x / COL), l = fresh(false);
    l.x = x; l.s = 1; l.rise = Math.min(2, CAP - h[k]); h[k] += l.rise; l.y = env.H - 3 - h[k]; l.a = env.rnd(-0.5, 0.5);
    return l;
  }
  function flying() { var t = 0, i; for (i = 0; i < leaves.length; i++) if (leaves[i].s !== 1) t++; return t; }
  function average() { var t = 0, i; for (i = 0; i < h.length; i++) t += h[i]; return t / (h.length || 1); }

  function drawLeaf(ctx, l) {
    var c = Math.cos(l.a), s = Math.sin(l.a), r = l.r;
    ctx.setTransform(ctx.base * c, ctx.base * s, -ctx.base * s, ctx.base * c, ctx.base * l.x, ctx.base * l.y);
    ctx.fillStyle = l.c; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 0.2, -r * 0.85, r, 0); ctx.quadraticCurveTo(-r * 0.2, r * 0.85, -r, 0); ctx.fill();
    ctx.strokeStyle = "rgba(60,30,10,.55)"; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-r * 1.35, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
  }

  function drawMan(ctx) {
    var x = man.x, g = env.H - 3, step = Math.sin(man.x / 11), ink = "#2a1a10";
    function line(c, w, pts) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + pts[0], g + pts[1]); for (var i = 2; i < pts.length; i += 2) ctx.lineTo(x + pts[i], g + pts[i + 1]); ctx.stroke(); }
    ctx.lineCap = ctx.lineJoin = "round";
    line("#33507a", 8, [0, -38, -9 * step, -19, -11 * step, -2]); line("#3d6090", 8, [0, -38, 9 * step, -19, 11 * step, -2]);
    line(ink, 7, [-11 * step, -1, -11 * step + 7, -1]); line(ink, 7, [11 * step, -1, 11 * step + 7, -1]);
    ctx.fillStyle = "#c93c2c"; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.fillRect(x - 19, g - 66, 13, 24); ctx.strokeRect(x - 19, g - 66, 13, 24);   // backpack motor
    line("#f08a24", 15, [0, -40, 3, -62]);                                           // vest
    ctx.fillStyle = "#c98d62"; ctx.beginPath(); ctx.arc(x + 5, g - 76, 9.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#2f7d4f"; ctx.beginPath(); ctx.arc(x + 5, g - 79, 9.8, Math.PI, 0); ctx.fill(); line("#2f7d4f", 3, [9, -79, 20, -78]);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x + 9, g - 76, 1.4, 0, 7); ctx.fill();
    line("#454a55", 6, [-8, -46, 10, -40, 24, -30, 40, -13]);                          // tube
    line("#c93c2c", 8, [37, -16, 43, -9]);
    line("#c98d62", 5, [2, -58, 12, -46, 22, -34]);                                    // arm
    ctx.strokeStyle = env.dark ? "rgba(220,230,240,.45)" : "rgba(90,110,130,.45)"; ctx.lineWidth = 1.4;
    for (var i = 0; i < 3; i++) { var o = (env.time * 160 + i * 31) % 90; ctx.beginPath(); ctx.moveTo(x + 50 + o, g - 8 - i * 5); ctx.lineTo(x + 66 + o, g - 7 - i * 7); ctx.stroke(); }
  }

  return {
    resize: function () {
      var n = Math.ceil(env.W / COL) + 1, i;
      h = []; for (i = 0; i < n; i++) h.push(0);
      leaves = [];
      most = env.mobile ? 16 : Math.min(40, Math.round(env.W / 34));   // the most leaves in the air at once
      for (i = 0; i < Math.round(env.W / 15); i++) leaves.push(lay(env.rnd(0, env.W)));
      for (i = 0; i < FIRST_AIR; i++) { var f = fresh(false); f.y = env.rnd(0, env.H * 0.8); leaves.push(f); }
      man = null; since = 0; air = FIRST_AIR;
    },
    still: function () {
      leaves = leaves.filter(function (l) { return l.s === 1; });
    },
    update: function (dt) {
      var p = env.pointer, wind = 18 + 24 * Math.sin(env.time * 0.27), sp = Math.min(3, env.speed);
      since += dt * env.speed;
      air = Math.min(most, air + dt * env.speed * 0.4);   // one more leaf in the air every few seconds
      if (flying() < Math.floor(air)) leaves.push(fresh(false));
      if (!man && (average() > CAP * 0.5 || (since > 60 && average() > 5))) man = { x: -60 };
      if (man) {
        man.x += 85 * sp * dt;
        if (man.x > env.W + 60) { man = null; since = 0; }
      }
      leaves.forEach(function (l, i) {
        if (man && l.x > man.x + 30 && l.x < man.x + 125 && l.y > env.H - CAP - 30) {   // in the blast
          lift(l);
          if (l.s !== 1) { l.s = 2; l.vx = env.rnd(160, 380) * sp; l.vy = env.rnd(-190, -40); l.va = env.rnd(-9, 9); }
        }
        var dx = l.x - p.x, dy = l.y - p.y;
        if (p.on && dx * dx + dy * dy < 1600 && Math.abs(p.vx) + Math.abs(p.vy) > 3) {
          lift(l); l.s = 2; l.vx = p.vx * 11 + dx * 3; l.vy = p.vy * 7 - env.rnd(60, 160); l.va = env.rnd(-7, 7);
        }
        if (l.s === 1) return;
        if (l.s === 2) { l.vy += 320 * dt; l.vx *= 1 - 0.6 * dt; l.vy *= 1 - 0.6 * dt; }
        else { l.vx += (wind + 34 * Math.sin(env.time * 1.6 + l.ph) - l.vx) * dt * 1.6; }
        l.x += l.vx * dt * (l.s ? 1 : sp); l.y += l.vy * dt * (l.s ? 1 : sp); l.a += l.va * dt;
        if (l.x > env.W + 14) { l.gone = true; return; }   // blown off the page
        if (l.x < -14) l.x = env.W;
        var k = Math.floor(l.x / COL), floor = env.H - 3 - heap(l.x);
        if (l.vy > 0 && l.y >= floor) {
          if (k >= 0 && h[k] < CAP) { l.rise = Math.min(2.6, CAP - h[k]); h[k] += l.rise; l.s = 1; l.y = floor; l.a = env.rnd(-0.5, 0.5); }
          else l.gone = true;
        }
      });
      leaves = leaves.filter(function (l) { return !l.gone; });
    },
    draw: function (ctx) {
      ctx.base = ctx.getTransform().a;
      leaves.forEach(function (l) { if (l.y > -12) drawLeaf(ctx, l); });
      ctx.setTransform(ctx.base, 0, 0, ctx.base, 0, 0);
      if (man) drawMan(ctx);
    }
  };
});
