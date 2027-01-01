/* Summer: a beach. Dry sand and the palm on the left (with Tick), the sea on the right.
   The water is a small shallow-water simulation over the sloping bed, so waves roll in, run up the sand, drain back
   and wear down whatever they reach.
   The beach ball smashes castles too. Press on the sand to build: each press on the same spot makes it taller
   (mound, wall, tower, roof and flag); drag to lay a row. Waves wash castles away. A beach ball can be flicked. */
Scenes.register("sun", function (env) {
  "use strict";
  var DX = 6, G = 900, TOP = 30;                  // column width px, gravity px/s^2, height of the dry beach px
  var BLOCK = 18, STEP = 13, LEVELS = 4;          // castle: block width px, height of one level px
  var n = 0, bed = [], d = [], flux = [], wet = [], foam = [], castle = [], crumbs = [];
  var ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 12 }, building = false, lastBlock = -1, clock = 0;

  function shoreStart() { return env.W * (env.mobile ? 0.45 : 0.55); }
  function seaDeep() { return env.W * (env.mobile ? 0.8 : 0.82); }
  function bedAt(x) {   // height of the sand above the window bottom: flat, then sloping into the sea
    var a = shoreStart(), b = seaDeep();
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return TOP - (TOP - 2) * t + Math.sin(x / 47) * 0.8 * (1 - t);
  }
  function col(x) { return Math.max(0, Math.min(n - 1, Math.floor(x / DX))); }
  function castleAt(x) { var c = castle[Math.floor(x / BLOCK)]; return c ? c.h * STEP : 0; }
  function ground(i) { return bed[i] + castleAt(i * DX + DX / 2); }
  function still() { return 20 + 5 * Math.sin(clock * 2 * Math.PI / 45); }   // a slow tide

  function water(dt) {   // "virtual pipes": flow between neighbouring columns follows the slope of the surface
    var i, a, b, depth, out, k;
    for (i = 0; i < n - 1; i++) {
      a = ground(i) + d[i]; b = ground(i + 1) + d[i + 1];
      // the water that can actually cross: what stands on the higher side, above the higher of the two beds
      depth = Math.max(0, (a > b ? a : b) - Math.max(ground(i), ground(i + 1)));
      flux[i] = (flux[i] + dt * G * Math.min(depth, 40) * (a - b) / DX) * (1 - 0.6 * dt);
      if (depth < 1) flux[i] *= 1 - 8 * dt;   // thin sheets drag on the sand
    }
    for (i = 1; i < n - 2; i++) flux[i] += (flux[i - 1] + flux[i + 1] - 2 * flux[i]) * Math.min(0.2, dt * 14);   // smooths out jitter
    for (i = 0; i < n; i++) {   // never take more water out of a column than it holds
      out = Math.max(0, flux[i] || 0) + Math.max(0, -(flux[i - 1] || 0));
      if (out * dt > d[i] * DX && out > 0) {
        k = d[i] * DX / (out * dt);
        if (flux[i] > 0) flux[i] *= k;
        if (flux[i - 1] < 0) flux[i - 1] *= k;
      }
    }
    for (i = 0; i < n; i++) d[i] = Math.max(0, d[i] + dt * ((flux[i - 1] || 0) - (flux[i] || 0)) / DX);
    // swell coming in from the open sea, off the right edge: two uneven waves so no two arrive alike
    var swell = 11 * Math.sin(clock * 2 * Math.PI / 4.2) + 4 * Math.sin(clock * 2 * Math.PI / 6.1 + 1);
    var want = Math.max(0, still() + swell - bed[n - 1]);
    for (i = n - 6; i < n; i++) if (i >= 0) d[i] += (want - d[i]) * Math.min(1, dt * 6);
  }

  function build(x, raiseTo) {
    var i = Math.floor(x / BLOCK);
    if (i < 0 || x > seaDeep()) return;
    var c = castle[i] || (castle[i] = { h: 0, wear: 0 });
    var next = raiseTo ? Math.max(c.h, raiseTo) : Math.min(LEVELS, Math.ceil(c.h) + 1);
    if (next === c.h) return;
    c.h = next; c.wear = 0;
    for (var k = 0; k < 7; k++) crumbs.push({ x: x + env.rnd(-8, 8), y: env.H - bedAt(x) - c.h * STEP, vx: env.rnd(-40, 40), vy: env.rnd(-80, -20), life: env.rnd(0.3, 0.7) });
  }
  function onSand(x, y) { return x < seaDeep() && y > env.H - TOP - LEVELS * STEP - 20; }

  function palm(ctx) {
    var x = env.mobile ? 12 : 20, base = env.H - TOP + 4, h = env.mobile ? 80 : 100, i, sway = env.reduce ? 0 : Math.sin(env.time * 0.8) * 0.05;
    var tx = x + h * 0.24, ty = base - h;
    ctx.strokeStyle = "#8b5e34"; ctx.lineCap = "round"; ctx.lineWidth = h * 0.065;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x - 4, base - h * 0.55, tx, ty); ctx.stroke();
    ctx.strokeStyle = "rgba(60,35,15,.45)"; ctx.lineWidth = 1.2;
    for (i = 1; i < 9; i++) { var t = i / 9, px = x + (tx - x) * t * t - 8 * t * (1 - t), py = base + (ty - base) * t; ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py - 2); ctx.stroke(); }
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

  function smash(dt) {   // a moving ball knocks levels off the castle it runs into; a resting one is nudged clear
    var speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    var j, k, c, x, top;
    for (j = Math.floor((ball.x - ball.r) / BLOCK); j <= Math.floor((ball.x + ball.r) / BLOCK); j++) {
      c = castle[j]; if (!c) continue;
      c.safe = Math.max(0, (c.safe || 0) - dt);
      x = j * BLOCK + BLOCK / 2; top = env.H - bedAt(x) - c.h * STEP;
      if (c.h <= 0.05 || c.safe || ball.y + ball.r < top) continue;
      if (speed < 40) { ball.vx = ball.x < x ? -50 : 50; continue; }
      c.h = Math.max(0, c.h - (speed > 280 ? 2 : 1)); c.safe = 0.25;
      for (k = 0; k < 14; k++) crumbs.push({ x: x + env.rnd(-9, 9), y: top + env.rnd(0, 8), vx: ball.vx * 0.3 + env.rnd(-70, 70), vy: env.rnd(-150, -30), life: env.rnd(0.4, 0.9) });
      ball.vx *= 0.75; ball.vy = Math.min(ball.vy, -90);
    }
  }

  function drawCastle(ctx) {
    var i, k, c, x, base, top, left, right;
    var face = env.dark ? "#d3ac63" : "#e6c47e", shade = "#a9813f";
    for (i = 0; i < castle.length; i++) {
      c = castle[i]; if (!c || c.h <= 0.05) continue;
      x = i * BLOCK; base = env.H - Math.min(bedAt(x), bedAt(x + BLOCK)) + 2; top = env.H - bedAt(x + BLOCK / 2) - c.h * STEP;
      ctx.fillStyle = face; ctx.strokeStyle = shade; ctx.lineWidth = 1.2;
      if (c.h <= 1) {   // a mound
        ctx.beginPath(); ctx.moveTo(x - 4, base); ctx.quadraticCurveTo(x + BLOCK / 2, top - (base - top) * 0.6, x + BLOCK + 4, base); ctx.fill(); ctx.stroke(); continue;
      }
      ctx.fillRect(x, top, BLOCK, base - top); ctx.strokeRect(x, top, BLOCK, base - top);
      for (k = 0; k < 3; k++) { ctx.fillRect(x + k * 7, top - 4, 4, 4); ctx.strokeRect(x + k * 7, top - 4, 4, 4); }   // crenels
      left = castle[i - 1]; right = castle[i + 1];
      if (c.h > 2 && (!left || left.h < c.h) && (!right || right.h < c.h)) { ctx.fillStyle = shade; ctx.fillRect(x + 7, top + 6, 4, 7); }   // window
      else if (c.h > 1.5) { ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(x + 9, base - 4, 4, Math.PI, 0); ctx.fill(); }                   // arch
      if (c.h >= LEVELS - 0.3) {   // roof and flag
        ctx.fillStyle = "#b9763a"; ctx.beginPath(); ctx.moveTo(x - 2, top - 4); ctx.lineTo(x + BLOCK / 2, top - 18); ctx.lineTo(x + BLOCK + 2, top - 4); ctx.fill();
        ctx.strokeStyle = "#5a3a1a"; ctx.beginPath(); ctx.moveTo(x + BLOCK / 2, top - 18); ctx.lineTo(x + BLOCK / 2, top - 30); ctx.stroke();
        var flap = env.reduce ? 0 : Math.sin(env.time * 5 + i) * 2;
        ctx.fillStyle = "#e5484d"; ctx.beginPath(); ctx.moveTo(x + BLOCK / 2, top - 30); ctx.lineTo(x + BLOCK / 2 + 12, top - 27 + flap); ctx.lineTo(x + BLOCK / 2, top - 23); ctx.fill();
      }
    }
  }

  function drawSun(ctx) {
    var sx = env.W - (env.mobile ? 46 : 110), sy = env.mobile ? 78 : 96, t = env.reduce ? 0 : env.time, i, a;
    var g = ctx.createRadialGradient(sx, sy, 6, sx, sy, 90);
    g.addColorStop(0, "rgba(255,206,64,.55)"); g.addColorStop(1, "rgba(255,206,64,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,40,.45)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (i = 0; i < 10; i++) { a = i * 0.6283 + t * 0.12; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30); ctx.lineTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,200,50,.8)"; ctx.beginPath(); ctx.arc(sx, sy, 22, 0, 7); ctx.fill();
  }

  function step(dt) {
    var i, v, k;
    clock += dt;
    for (k = 0; k < 4; k++) water(dt / 4);
    for (i = 0; i < n; i++) {
      wet[i] = d[i] > 0.5 ? 1 : Math.max(0, wet[i] - dt / 7);
      v = d[i] > 0.4 ? Math.abs(flux[i] || 0) / (d[i] + 1) : 0;
      if (v > 22 && d[i] < 9 && Math.random() < dt * 7) foam.push({ x: i * DX + env.rnd(0, DX), life: env.rnd(0.5, 1.6), r: env.rnd(1, 2.4) });
    }
    if (foam.length > 260) foam.splice(0, foam.length - 260);
    castle.forEach(function (c, j) {   // water at its foot wears a block away; the taller it is, the longer it lasts
      if (!c || c.h <= 0) return;
      var x = j * BLOCK, wash = Math.max(d[col(x - 3)], d[col(x + BLOCK + 3)], d[col(x + BLOCK / 2)]);
      if (wash > 1) c.h = Math.max(0, c.h - dt * Math.min(0.5, wash * 0.035));
    });
  }

  return {
    resize: function () {
      var i;
      n = Math.ceil(env.W / DX) + 1; bed = []; d = []; flux = []; wet = []; foam = [];
      for (i = 0; i < n; i++) { bed.push(bedAt(i * DX)); d.push(Math.max(0, 20 - bed[i])); flux.push(0); wet.push(d[i] > 0 ? 1 : 0); }
      if (!ball.x || ball.x > shoreStart()) ball.x = env.W * 0.3;
      ball.y = env.H - TOP - ball.r;
    },
    grabs: function (x, y) { return onSand(x, y); },   // keeps a drag on the sand from selecting page text
    click: function (x, y) {
      var bx = x - ball.x, by = y - ball.y;
      if (bx * bx + by * by < (ball.r + 10) * (ball.r + 10) || !onSand(x, y)) return;
      building = true; lastBlock = Math.floor(x / BLOCK); build(x);
    },
    release: function () { building = false; },
    update: function (dt) {
      var p = env.pointer, dx = ball.x - p.x, dy = ball.y - p.y, dist = Math.sqrt(dx * dx + dy * dy), i = col(ball.x);
      if (building && p.on && Math.floor(p.x / BLOCK) !== lastBlock && onSand(p.x, p.y)) { lastBlock = Math.floor(p.x / BLOCK); build(p.x, 2); }
      step(dt);
      if (!building && p.on && dist < ball.r + 10) { ball.vx = dx / (dist || 1) * 170 + p.vx * 14; ball.vy = Math.min(-150, dy / (dist || 1) * 170 + p.vy * 10); }
      ball.vy += 700 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.vx * dt / ball.r;
      smash(dt);
      var floats = d[i] > 3, floor = env.H - bed[i] - (floats ? d[i] - ball.r * 0.5 : 0) - ball.r;
      if (ball.y > floor) {
        ball.y = floor; ball.vy = ball.vy > 60 ? -ball.vy * 0.55 : 0; ball.vx *= Math.exp(-1.2 * dt);
        if (floats) ball.vx += (flux[i] || 0) / (d[i] + 1) * dt * 3;   // carried by the water
      }
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.7; }
      if (ball.x > env.W - ball.r) { ball.x = env.W - ball.r; ball.vx = -Math.abs(ball.vx) * 0.7; }
      crumbs = crumbs.filter(function (q) { q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
      foam.forEach(function (f) { var j = col(f.x); f.x += (flux[j] || 0) / (d[j] + 2) * dt; f.life -= dt * (d[j] < 0.4 ? 0.6 : 1); });
      foam = foam.filter(function (f) { return f.life > 0; });
    },
    still: function () { clock = 3; },
    toys: function () { return { ball: ball, castle: castle, block: BLOCK }; },   // for tools/test_beach.js
    water: function () { return { d: d, top: d.map(function (v, i) { return v > 0.6 ? ground(i) + v : 0; }) }; },   // for tools/test_beach.js
    draw: function (ctx) {
      var W = env.W, H = env.H, x, i, start, end;
      function surface(i) { return H - ground(i) - d[i]; }
      drawSun(ctx); palm(ctx);
      // sand, then the darker wet band the sea has just left
      var g = ctx.createLinearGradient(0, H - TOP, 0, H);
      g.addColorStop(0, env.dark ? "#ddbd79" : "#f4dca0"); g.addColorStop(1, env.dark ? "#b8934f" : "#dcbb74");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
      for (x = 0; x <= W + DX; x += DX) ctx.lineTo(x, H - bedAt(x));
      ctx.lineTo(W, H); ctx.fill();
      ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      for (i = 0; i < n - 1; i++) {
        if (wet[i] < 0.03) continue;
        ctx.globalAlpha = wet[i] * 0.6; ctx.beginPath(); ctx.moveTo(i * DX, H - bed[i] + 1.5); ctx.lineTo((i + 1) * DX, H - bed[i + 1] + 1.5); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(120,90,45,.45)";
      for (x = 7; x < seaDeep(); x += 23) ctx.fillRect(x, H - bedAt(x) + 6 + (x * 7) % 13, 2, 2);   // grains and shells
      drawCastle(ctx);
      // the sea, one shape per wet stretch
      var sea = ctx.createLinearGradient(0, H - 34, 0, H);
      sea.addColorStop(0, "rgba(98,200,220,.62)"); sea.addColorStop(1, "rgba(22,100,170,.85)");
      for (i = 0; i < n; i++) {
        if (d[i] <= 0.4) continue;
        start = i; while (i < n - 1 && d[i + 1] > 0.4) i++; end = i;
        ctx.fillStyle = sea; ctx.beginPath(); ctx.moveTo(start * DX, H - ground(start));
        for (x = start; x <= end; x++) ctx.lineTo(x * DX, surface(x));
        for (x = end; x >= start; x--) ctx.lineTo(x * DX, H - ground(x) + 0.5);
        ctx.fill();
        ctx.strokeStyle = "rgba(225,248,255,.85)"; ctx.lineWidth = 1.6; ctx.beginPath();
        for (x = start; x <= end; x++) ctx[x === start ? "moveTo" : "lineTo"](x * DX, surface(x));
        ctx.stroke();
        if (start > 0) { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(start * DX, surface(start), 7, 2.2, 0, 0, 7); ctx.fill(); }   // the foaming lip
      }
      ctx.fillStyle = "#fff";
      foam.forEach(function (f) { var j = col(f.x); ctx.globalAlpha = Math.min(0.85, f.life); ctx.beginPath(); ctx.arc(f.x, surface(j) - 0.5, f.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      ["#ff5a5f", "#ffffff", "#2d9cdb", "#ffd23f", "#ffffff", "#43b581"].forEach(function (c, k) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.arc(ball.x, ball.y, ball.r, ball.a + k * 1.0472, ball.a + (k + 1) * 1.0472); ctx.fill();
      });
      ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7); ctx.stroke();
      ctx.fillStyle = "#c9a45c"; crumbs.forEach(function (q) { ctx.fillRect(q.x, q.y, 2.2, 2.2); });
    }
  };
});
