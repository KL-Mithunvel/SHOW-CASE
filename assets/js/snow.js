/* snow.js: calm, interactive snowfall with a snow pile and a snowman. One file, vanilla JS, no libraries.

   Use
     <script src="snow.js"></script>
     <script>var snow = initSnow({ target: '#my-input-bar', count: 120, wind: 10 });  // snow.destroy() removes it</script>
   Options: target (CSS selector or element; the pile rests on its top edge; if missing or not found, the pile covers
   the whole floor: the bottom edge of the window, edge to edge), count, wind. Everything else is in CONFIG.

   What it does
     - Wind you can see and feel: the wind swells and dies away every half minute or so, and gusts arrive as fronts that
       sweep across the screen. Flakes streak and fly sideways, faint wind lines drift through the air, thrown
       snowballs curve, and the snowman's scarf streams out and flutters.
     - Falling flakes: depth z (0 far .. 1 near) sets size, opacity and fall speed. Gusts and sway push them about.
       The pointer pushes flakes away and drags them along (mouse or touch).
     - A snow pile (a heightfield, one column per CONFIG.col px) rests on the target's top edge. It starts almost bare and
       rises evenly, everywhere at the same rate, up to pileCap (remembered across pages in sessionStorage). Only the
       visitor makes it uneven: the pointer carves grooves and throws powder, a click makes a crater, steep places
       slump. The marks fill in as the floor reaches the cap.
     - Snowballs: press in the snow and drag along the floor to pick snow up and roll it into a ball that grows as it rolls.
       Lift it off the floor to carry it; let go while moving to throw it. Thrown balls bounce and roll, hard hits splat
       into powder, and a ball hitting the snowman knocks him over (he hops). Click a resting ball to pick it up again.
     - A small hand-drawn snowman stands near the right end of the pile: its eyes and nose follow the pointer, and clicking him
       makes him throw a snowball.
     - Pauses while the tab is hidden. With prefers-reduced-motion it only draws the static pile and snowman.
     - Light and dark pages: colours follow the page background (re-read when data-theme or the class on <html> changes).
   The canvas is pointer-events: none, so the page stays clickable; pointer events are read from window. */
(function (global) {
  "use strict";

  /* ---------- every tunable value lives here ---------- */
  var CONFIG = {
    count: 120,                // flakes on desktop
    countMobile: 50,           // flakes on narrow screens / touch devices
    mobileMaxWidth: 700,       // px; at or below this width the mobile count is used
    dprCap: 2,                 // cap on devicePixelRatio
    maxDt: 0.033,              // s; longest time step (keeps the physics stable after a stall)
    zIndex: 9990,              // canvas stacking order (above the page)

    wind: 10,                  // px/s, steady sideways drift (positive = to the right)
    gustAmp: 40,               // px/s, how much stronger the wind gets in a full gust (on top of `wind`)
    gustWave: 900,             // px, distance between gust fronts sweeping across the screen
    gustSpeed: 260,            // px/s, how fast those fronts travel
    gustPeriod: 0.17,          // rad/s, how fast the wind swells and dies away (calm to gusty about every 37 s)
    streaks: 10,               // faint wind lines drawn in the air (0 = none)
    streakAlpha: 0.2,          // their strongest opacity
    scarf: 0.012,              // rad of scarf-tail swing per px/s of wind
    lean: 0.0006,              // rad of snowman lean per px/s of wind
    ballWind: 0.25,            // 1/s, how strongly wind pulls on a flying snowball
    drag: 2,                   // 1/s, how fast a flake's velocity eases to its target
    sway: 9,                   // px/s, sideways wobble of each flake (scaled by depth)
    swayFreq: [0.5, 1.5],      // rad/s, wobble speed range
    radius: [0.8, 2.8],        // px, far .. near
    alpha: [0.15, 0.8],        // opacity, far .. near
    fall: [15, 55],            // px/s terminal fall speed, far .. near
    spin: [0.3, 1.2],          // rad/s, flake rotation speed range

    pointerRadius: 100,        // px, reach of the pointer on flakes
    pointerPush: 900,          // px/s^2 at the pointer (falls smoothly to 0 at the edge)
    pointerFollow: 8,          // 1/s, how strongly flakes are dragged along with the pointer
    flakeMaxSpeed: 230,        // px/s, cap so a flick cannot fire flakes off the screen

    col: 3,                    // px per heightfield column
    startLayer: 1.5,           // px, the floor starts (almost) bare
    rise: 20,                  // px a minute the whole floor gains while it snows, up to pileCap
    reducedLayer: 12,          // px, average depth of the static floor drawn for prefers-reduced-motion
    remember: true,            // keep the floor when moving between pages (sessionStorage)
    rollZone: 32,              // px above the floor in which a held ball still rolls (higher and it is carried)
    pileCap: 40,               // px, tallest the pile can get
    overhang: 4,               // px the pile extends past each end of the target
    maxSlope: 3.2,             // px of height difference between neighbouring columns before snow slumps
    settlePasses: 3,           // slumping passes per frame
    settleRate: 0.4,           // share of the excess moved per pass (the total amount of snow is conserved)

    carveHalf: 12,             // px, half-width of a groove (24 px wide)
    carveMinSpeed: 25,         // px/s, the pointer must move at least this fast to carve
    carveAhead: 0.45,          // share of the removed snow pushed ahead in the direction of travel
    carveBehind: 0.15,         // share pushed to the other side; the rest (0.4) is thrown up as powder
    craterHalf: 14,            // px, half-width of a click crater
    craterDepth: 10,           // px, how far a click digs below the surface
    craterBurst: [20, 30],     // powder particles thrown by a click

    powderMax: 200,            // particle pool size
    gravity: 500,              // px/s^2
    powderDrag: 0.8,           // 1/s
    powderLife: [0.7, 1.3],    // s
    powderSpeed: [90, 280],    // px/s, launch speed
    powderPerFrame: 14,        // most powder a pointer sweep may spawn in one frame

    snowmanHeight: 80,         // px
    snowmanFromEnd: 46,        // px from the right end of the pile to the snowman's middle
    snowmanSink: 4,            // px the base sinks into the snow
    snowmanReach: 26,          // px, half-width of the hover/click area
    tilt: 0.13,                // rad, lean toward the pointer on hover
    lookSoft: 40,              // px, how gently he turns when the pointer is close to his face
    lookRate: 9,               // 1/s, how fast his eyes and nose follow the pointer
    hopSpeed: 330,             // px/s, upward speed of a hop
    springK: 190, springC: 9,  // damped spring pulling the snowman back to the ground
    shakeBurst: [10, 16],      // powder shaken off when a ball hits him
    throwVx: [260, 640],       // px/s, how hard he throws (leftward) when clicked
    throwVy: [380, 640],       // px/s, upward part of the throw
    throwR: [7, 11],           // px, radius of the ball he throws
    throwHop: 0.5,             // share of a full hop he makes while throwing

    reserve: 44,               // px of room kept clear at the bottom of the page so the floor does not hide content

    ballStart: 6,              // px, radius of a new snowball
    ballMax: 34,               // px, biggest a ball can grow
    balls: 8,                  // most snowballs at once
    rollMinMove: 5,            // px the pointer must travel with the button down before a ball is picked up
    rollDigHalf: 0.9,          // groove half-width while rolling, as a multiple of the ball's radius
    grab: 8,                   // px of slack when clicking a resting ball
    throwBoost: 1.15,          // throw speed = pointer speed x this
    throwMax: 1500,            // px/s
    ballGravity: 900,          // px/s^2
    bounce: 0.3,               // share of the speed kept after hitting the floor
    splatSpeed: 480,           // px/s: a ball hitting the floor faster than this bursts into powder
    restSpeed: 70,             // px/s: below this vertical speed a bounce ends and the ball rolls on the floor
    rollFriction: 1.1,         // 1/s, how quickly a rolling ball slows

    colors: {                  // [flake, pile, pile shade (lower edge), grain, outline, snowman body, snowman line]
      dark:  { flake: "#f2f0ed", pile: "#e8e6e3", shade: "#c5c2bd", grain: "110,104,96", outline: "rgba(0,0,0,0)",
               body: "#f1efec", line: "#a9a6a0" },
      light: { flake: "#7f98b6", pile: "#f6f8fb", shade: "#d6dde7", grain: "105,125,150", outline: "rgba(90,115,145,.5)",
               body: "#fbfcfe", line: "#8aa0ba" }
    }
  };

  var TAU = Math.PI * 2;

  function initSnow(opts) {
    opts = opts || {};
    if (global.__snow) global.__snow.destroy();
    var C = CONFIG;
    var doc = document, root = doc.documentElement;
    var reduce = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    /* ---------- target (the thing the pile rests on) ---------- */
    var targetEl = null, shelf = null;
    if (opts.target) targetEl = typeof opts.target === "string" ? doc.querySelector(opts.target) : opts.target;
    if (!targetEl) {
      shelf = doc.createElement("div");
      shelf.id = "snow-shelf";
      shelf.setAttribute("aria-hidden", "true");
      shelf.style.cssText = "position:fixed;bottom:0;left:0;right:0;height:0;pointer-events:none;visibility:hidden";
      doc.body.appendChild(shelf);
      targetEl = shelf;
    }

    /* ---------- room for the floor ---------- */
    var reserveStyle = null;
    if (shelf && C.reserve > 0) {
      reserveStyle = doc.createElement("style");
      reserveStyle.textContent = "html.snow-on body{padding-bottom:" + C.reserve + "px}";
      doc.head.appendChild(reserveStyle);
    }
    root.classList.add("snow-on");

    /* ---------- canvas ---------- */
    var canvas = doc.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:" + C.zIndex;
    doc.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1;

    /* ---------- theme ---------- */
    var pal = C.colors.dark, isDark = true;
    var pileGrad = null, grainPat = null;
    function readTheme() {
      var bg = "", m;
      try { bg = global.getComputedStyle(doc.body).backgroundColor; } catch (e) { /* ignore */ }
      m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/.exec(bg);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) {
        isDark = (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) < 140;
      } else {
        var a = root.getAttribute("data-theme");
        isDark = a ? a !== "light" : !(global.matchMedia && global.matchMedia("(prefers-color-scheme: light)").matches);
      }
      pal = isDark ? C.colors.dark : C.colors.light;
      pileGrad = ctx.createLinearGradient(0, -7, 0, 3);
      pileGrad.addColorStop(0, pal.pile);
      pileGrad.addColorStop(1, pal.shade);
      // grain: a small tile of faint speckles, laid over the pile
      var g = doc.createElement("canvas"); g.width = g.height = 64;
      var gc = g.getContext("2d"), img = gc.createImageData(64, 64), d = img.data, rgb = pal.grain.split(","), k, a2;
      for (k = 0; k < 64 * 64; k++) {
        a2 = Math.random() < 0.4 ? 18 + Math.random() * 70 : 0;
        d[k * 4] = +rgb[0]; d[k * 4 + 1] = +rgb[1]; d[k * 4 + 2] = +rgb[2]; d[k * 4 + 3] = a2;
      }
      gc.putImageData(img, 0, 0);
      grainPat = ctx.createPattern(g, "repeat");
      dirty = true;
    }

    /* ---------- flakes (typed arrays: nothing is allocated per frame) ---------- */
    var mobile = (global.innerWidth <= C.mobileMaxWidth) || !!(global.matchMedia && global.matchMedia("(pointer: coarse)").matches);
    var NF = reduce ? 0 : Math.max(1, Math.round(opts.count != null ? opts.count : (mobile ? C.countMobile : C.count)));
    var wind = opts.wind != null ? opts.wind : C.wind;
    var fx = new Float32Array(NF), fy = new Float32Array(NF), fvx = new Float32Array(NF), fvy = new Float32Array(NF);
    var fz = new Float32Array(NF), fr = new Float32Array(NF), fa = new Float32Array(NF), ffall = new Float32Array(NF);
    var fph = new Float32Array(NF), ffq = new Float32Array(NF), frot = new Float32Array(NF), frv = new Float32Array(NF);
    var fsh = new Float32Array(NF * 10);   // 5 corners per flake, as unit offsets (slightly irregular)
    function lerp(a, b, t) { return a + (b - a) * t; }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function spawnFlake(i, anywhere) {
      var z = fz[i], k;
      fx[i] = rnd(-20, W + 20);
      fy[i] = anywhere ? rnd(-10, H) : rnd(-60, -6);
      fvx[i] = wind; fvy[i] = ffall[i];
    }
    for (var i0 = 0; i0 < NF; i0++) {
      var z0 = Math.random();
      fz[i0] = z0; fr[i0] = lerp(C.radius[0], C.radius[1], z0); fa[i0] = lerp(C.alpha[0], C.alpha[1], z0);
      ffall[i0] = lerp(C.fall[0], C.fall[1], z0) * rnd(0.9, 1.1);
      fph[i0] = rnd(0, TAU); ffq[i0] = rnd(C.swayFreq[0], C.swayFreq[1]);
      frot[i0] = rnd(0, TAU); frv[i0] = rnd(C.spin[0], C.spin[1]) * (Math.random() < 0.5 ? -1 : 1);
      for (var k0 = 0; k0 < 5; k0++) {
        var ang = (k0 + rnd(-0.25, 0.25)) * TAU / 5, rr = rnd(0.62, 1.22);
        fsh[i0 * 10 + k0 * 2] = Math.cos(ang) * rr; fsh[i0 * 10 + k0 * 2 + 1] = Math.sin(ang) * rr;
      }
    }

    /* ---------- the pile ---------- */
    var COL = C.col, h = null, n = 0;
    var px0 = 0, px1 = 0, ttop = 0, pileOn = false, rectDirty = true, tw = -1;
    var useMem = !!shelf && C.remember;
    function loadMem() { try { var o = JSON.parse(global.sessionStorage.getItem("snow-floor-even")); return o && o.h && o.h.length > 1 ? o.h : null; } catch (e) { return null; } }
    function saveMem() {
      if (!useMem || !h) return;
      try { var a = new Array(n); for (var i = 0; i < n; i++) a[i] = Math.round(h[i] * 10) / 10; global.sessionStorage.setItem("snow-floor-even", JSON.stringify({ h: a })); } catch (e) { /* storage blocked */ }
    }
    function initProfile(len) {   // empty floor (or the one saved by the last page); reduced motion gets a static drift
      var out = new Float32Array(len), i, u, saved = useMem && !reduce ? loadMem() : null, s0, i0, i1, f;
      for (i = 0; i < len; i++) {
        u = i / (len - 1);
        if (saved) { s0 = u * (saved.length - 1); i0 = Math.floor(s0); i1 = Math.min(saved.length - 1, i0 + 1); f = s0 - i0; out[i] = saved[i0] * (1 - f) + saved[i1] * f; }
        else if (reduce) out[i] = C.reducedLayer * (0.75 + 0.25 * Math.sin(u * len * COL / 70) + 0.15 * Math.sin(u * len * COL / 23 + 1.7));
        else out[i] = C.startLayer;
      }
      return out;
    }
    function rebuildPile(len) {
      if (!h) { h = initProfile(len); n = len; return; }
      var nh = new Float32Array(len), i, s, i0, i1, f;   // keep what is there, stretched to the new width
      for (i = 0; i < len; i++) {
        s = i / (len - 1) * (n - 1); i0 = Math.floor(s); i1 = Math.min(n - 1, i0 + 1); f = s - i0;
        nh[i] = h[i0] * (1 - f) + h[i1] * f;
      }
      h = nh; n = len;
    }
    function measure() {
      rectDirty = false;
      var r = targetEl.getBoundingClientRect();
      var width = r.width + 2 * C.overhang, len = Math.max(8, Math.ceil(width / COL) + 1);
      if (len !== n) rebuildPile(len);
      px0 = r.left - C.overhang; px1 = px0 + (n - 1) * COL; ttop = r.top;
      pileOn = r.width > 0 && ttop > -6 && ttop - C.pileCap - 90 < H;
      dirty = true;
    }
    function colAt(x) { var c = ((x - px0) / COL) | 0; return c < 0 ? 0 : (c >= n ? n - 1 : c); }
    function heightAt(x) {
      var f = (x - px0) / COL, i0 = Math.floor(f), i1, t;
      if (i0 < 0) i0 = 0; if (i0 > n - 1) i0 = n - 1; i1 = i0 + 1 > n - 1 ? n - 1 : i0 + 1; t = Math.min(1, Math.max(0, f - i0));
      return h[i0] * (1 - t) + h[i1] * t;
    }
    function inPile(x, y) { return pileOn && x >= px0 && x <= px1 && y >= ttop - heightAt(x) - 3 && y <= ttop + 6; }
    function deposit(x, area, half) {   // add `area` px^2 of snow as a smooth bump centred on x
      var c0 = (x - px0) / COL, hc = Math.max(1.5, half / COL), lo, hi, i, w, sum = 0, add, nv;
      if (c0 < 0) c0 = 0; if (c0 > n - 1) c0 = n - 1;
      lo = Math.max(0, Math.ceil(c0 - hc)); hi = Math.min(n - 1, Math.floor(c0 + hc));
      for (i = lo; i <= hi; i++) sum += 0.5 + 0.5 * Math.cos(Math.PI * (i - c0) / hc);
      if (sum <= 0) return;
      add = area / COL / sum;
      for (i = lo; i <= hi; i++) {
        nv = h[i] + add * (0.5 + 0.5 * Math.cos(Math.PI * (i - c0) / hc));
        h[i] = nv > C.pileCap ? C.pileCap : nv;
      }
    }
    function carve(x, half, floorH) {   // cut a groove down to floorH around x; returns the area removed (px^2)
      var c0 = (x - px0) / COL, hc = half / COL, lo = Math.max(0, Math.ceil(c0 - hc)), hi = Math.min(n - 1, Math.floor(c0 + hc)), i, w, ex, rem = 0;
      for (i = lo; i <= hi; i++) {
        ex = h[i] - floorH;
        if (ex > 0) { w = 0.5 + 0.5 * Math.cos(Math.PI * (i - c0) / hc); ex *= w; h[i] -= ex; rem += ex; }
      }
      return rem * COL;
    }
    function settle() {   // steep steps slump toward the lower column; the total is unchanged
      var pass, i, d, ex, m, a, b;
      for (pass = 0; pass < C.settlePasses; pass++) {
        for (i = 0; i < n - 1; i++) {
          a = (pass & 1) ? n - 2 - i : i; b = a + 1;
          d = h[a] - h[b]; ex = (d < 0 ? -d : d) - C.maxSlope;
          if (ex > 0) { m = ex * 0.5 * C.settleRate; if (d > 0) { h[a] -= m; h[b] += m; } else { h[a] += m; h[b] -= m; } }
        }
      }
    }

    /* ---------- powder (a pool, reused) ---------- */
    var PM = C.powderMax;
    var qx = new Float32Array(PM), qy = new Float32Array(PM), qvx = new Float32Array(PM), qvy = new Float32Array(PM);
    var ql = new Float32Array(PM), ql0 = new Float32Array(PM), qm = new Float32Array(PM), qa = new Uint8Array(PM), qNext = 0, qFrame = 0;
    function powder(x, y, vx, vy, m) {
      var i = qNext; qNext = (qNext + 1) % PM;
      qa[i] = 1; qx[i] = x; qy[i] = y; qvx[i] = vx; qvy[i] = vy; qm[i] = m;
      ql[i] = ql0[i] = rnd(C.powderLife[0], C.powderLife[1]); qFrame++;
    }
    function throwPowder(x, y, count, area, vxBias, spread) {
      var j, a, s, m = count > 0 ? area / count : 0;
      for (j = 0; j < count; j++) {
        a = -Math.PI / 2 + rnd(-spread, spread); s = rnd(C.powderSpeed[0], C.powderSpeed[1]);
        powder(x + rnd(-6, 6), y, Math.cos(a) * s + vxBias, Math.sin(a) * s, m);
      }
    }

    /* ---------- snowman ---------- */
    var P_BODY = [new Path2D("M11 60 C10 48 20 41 30 41 C41 41 50 49 49 60 C48 72 40 79 30 79 C20 79 12 72 11 60 Z"),
                  new Path2D("M17 30 C16 21 22 17 30 17 C38 17 44 22 43 30 C42 38 37 43 30 43 C23 43 18 38 17 30 Z")];
    var P_ARMS = new Path2D("M14 55 L2 46 M7 49.5 L4 43 M46 55 L58 48 M53 50.5 L56 44");
    var P_SCARF = new Path2D("M17.5 41.5 C25 46.5 35 46.5 42.5 41.5 L43.5 47 C35 52 25 52 16.5 47 Z");
    var P_TAIL = new Path2D("M36 49.5 L41.5 48.5 L44 62 L38.5 61.5 Z");
    var P_STRIPE = new Path2D("M19 44.5 C25 48.5 35 48.5 41 44.5");
    var P_TAIL_STRIPE = new Path2D("M37.5 55 L42.5 54.3");
    var P_BUTTONS = new Path2D("M30 58 m-1.5 0 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0 M30 66 m-1.5 0 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0");
    var SM_UNIT_H = 62, SM_BASE_Y = 79;   // the drawing runs from y=17 (top) to y=79 (bottom)
    var smX = 0, smGround = 0, smOff = 0, smVel = 0, smTilt = 0, smHover = false, smInit = false, smWind = 0, smLookX = 0, smLookY = 0;

    function updateSnowman(dt) {
      if (!pileOn) return;
      var tx = px1 - C.snowmanFromEnd, i, acc = 0, cnt = 0, target, f;
      smX = tx;
      for (i = colAt(tx - 18); i <= colAt(tx + 18); i++) { acc += h[i]; cnt++; }
      target = ttop - acc / cnt + C.snowmanSink;
      if (!smInit) { smGround = target; smInit = true; }
      smGround += (target - smGround) * (1 - Math.exp(-9 * dt));
      // hover and tilt
      var s = C.snowmanHeight / SM_UNIT_H;
      smHover = pActive && Math.abs(pX - smX) < C.snowmanReach && pY > smGround + smOff - SM_UNIT_H * s && pY < smGround + smOff + 4;
      smWind = windAt(smX);
      f = (smHover ? (pX > smX ? C.tilt : -C.tilt) : 0) + Math.max(-0.12, Math.min(0.12, smWind * C.lean));
      smTilt += (f - smTilt) * (1 - Math.exp(-10 * dt));
      // look: a direction (-1..1 each way) from his face to the pointer, anywhere in the window; ahead when it is gone
      var lx = 0, ly = 0, dx, dy, d, k = 1 - Math.exp(-C.lookRate * dt);
      if (pActive) {
        dx = pX - smX; dy = pY - (smGround + smOff - (SM_BASE_Y - 31) * s);
        d = Math.sqrt(dx * dx + dy * dy + C.lookSoft * C.lookSoft); lx = dx / d; ly = dy / d;
      }
      smLookX += (lx - smLookX) * k; smLookY += (ly - smLookY) * k;
      // hop: a damped spring pulls smOff back to 0 (negative = up); it never sinks below the ground
      smVel += (-C.springK * smOff - C.springC * smVel) * dt;
      smOff += smVel * dt;
      if (smOff > 0) { smOff = 0; if (smVel > 0) smVel *= -0.25; }
      if (Math.abs(smOff) < 0.01 && Math.abs(smVel) < 0.5) { smOff = 0; smVel = 0; }
    }
    function drawFace() {   // eyes and carrot nose, turned toward smLookX / smLookY
      var lx = smLookX, ly = smLookY, ex = 30.5 + lx * 3.5, ey = 27.6 + ly * 2.5, i;
      ctx.fillStyle = "#2c2a2a";
      for (i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.arc(ex + i * 3.9, ey, 1.7, 0, TAU); ctx.fill(); }
      // the nose points at the pointer: long when he looks aside, short when he looks straight out
      var bx0 = 30 + lx * 4, by0 = 32 + ly * 3, vx = lx * 13, vy = ly * (ly < 0 ? 6 : 11) + 1.5, len = Math.sqrt(vx * vx + vy * vy) || 1;
      var ox = -vy / len * 2.5, oy = vx / len * 2.5;
      ctx.fillStyle = "#f08a24";
      ctx.beginPath(); ctx.moveTo(bx0 + ox, by0 + oy); ctx.lineTo(bx0 + vx, by0 + vy); ctx.lineTo(bx0 - ox, by0 - oy); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(bx0, by0, 2.5, 0, TAU); ctx.fill();
    }
    function drawSnowman() {
      if (!pileOn || !smInit) return;
      var s = C.snowmanHeight / SM_UNIT_H, squash = 1 + Math.max(0, Math.min(0.12, -smVel / 2600)) * (smOff < -1 ? 1 : -1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(smX, smGround + smOff);
      ctx.rotate(smTilt);
      ctx.scale(s / squash, s * squash);
      ctx.translate(-30, -SM_BASE_Y);
      ctx.globalAlpha = 1;
      ctx.lineJoin = ctx.lineCap = "round";
      // arms first (behind the body)
      ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 2; ctx.stroke(P_ARMS);
      ctx.fillStyle = pal.body; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.1;
      ctx.fill(P_BODY[0]); ctx.stroke(P_BODY[0]); ctx.fill(P_BODY[1]); ctx.stroke(P_BODY[1]);
      ctx.fillStyle = "#2c2a2a"; ctx.fill(P_BUTTONS);
      ctx.fillStyle = "#e8731a"; ctx.fill(P_SCARF);
      ctx.strokeStyle = "#b8540e"; ctx.lineWidth = 1; ctx.stroke(P_STRIPE);
      // the scarf tail streams out downwind and flutters in a gust
      var aw = smWind < 0 ? -smWind : smWind, sw = -smWind * C.scarf + Math.sin(time * 11 + 1) * 0.11 * Math.min(1, aw / 60);
      if (sw > 1.35) sw = 1.35; else if (sw < -1.35) sw = -1.35;
      ctx.save();   // the swing is for the tail only, not the face
      ctx.translate(36.5, 49); ctx.rotate(sw); ctx.translate(-36.5, -49);
      ctx.fillStyle = "#e8731a"; ctx.fill(P_TAIL); ctx.strokeStyle = "#b8540e"; ctx.stroke(P_TAIL_STRIPE);
      ctx.restore();
      drawFace();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function snowmanHit(x, y) {
      if (!pileOn || !smInit) return false;
      var s = C.snowmanHeight / SM_UNIT_H, base = smGround + smOff;
      return Math.abs(x - smX) < C.snowmanReach && y > base - SM_UNIT_H * s && y < base + 4;
    }
    function snowmanThrow() {   // clicked: he scoops a bit of floor snow and lobs a ball to the left
      var s = C.snowmanHeight / SM_UNIT_H, r = rnd(C.throwR[0], C.throwR[1]), i;
      if (!pileOn || !smInit) return;
      carve(smX - 30, 9, 0);   // the snow he used comes off the floor beside him
      i = newBall(smX - 20, smGround + smOff - 44 * s * 0.8, r);
      if (i < 0) return;   // too many balls out already
      bs[i] = 2; bvx[i] = -rnd(C.throwVx[0], C.throwVx[1]); bvy[i] = -rnd(C.throwVy[0], C.throwVy[1]); bimm[i] = 0.35;
      smVel = -C.hopSpeed * C.throwHop; smTilt = -C.tilt * 1.8;
    }
    function hop() {
      smVel = -C.hopSpeed;
      var s = C.snowmanHeight / SM_UNIT_H, c = Math.round(rnd(C.shakeBurst[0], C.shakeBurst[1])), j;
      for (j = 0; j < c; j++) powder(smX + rnd(-16, 16), smGround - rnd(20, 62) * s * 0.6, rnd(-90, 90), rnd(-60, 30), 0.3);
    }

    /* ---------- snowballs (a small pool; state 0 free, 1 held, 2 flying, 3 resting/rolling) ---------- */
    var NB = C.balls;
    var bx = new Float32Array(NB), by = new Float32Array(NB), bvx = new Float32Array(NB), bvy = new Float32Array(NB);
    var br = new Float32Array(NB), bA = new Float32Array(NB), brot = new Float32Array(NB), bimm = new Float32Array(NB), bs = new Uint8Array(NB), held = -1;
    function newBall(x, y, r) {
      for (var i = 0; i < NB; i++) if (!bs[i]) {
        bs[i] = 1; bx[i] = x; by[i] = y; bvx[i] = bvy[i] = 0; br[i] = r; bA[i] = Math.PI * r * r; brot[i] = 0; bimm[i] = 0; return i;
      }
      return -1;
    }
    function groundY(x) { return ttop - heightAt(x); }
    function floorCenter(i) { return ttop - br[i] + 2; }   // ball centre when it sits on the bare floor
    function grow(i, x0, x1) {   // rolling from x0 to x1 on the floor: dig the snow in the way and add it to the ball
      var dx = x1 - x0, ad = dx < 0 ? -dx : dx, steps = Math.max(1, Math.ceil(ad / 4)), k, rem;
      if (!pileOn || br[i] >= C.ballMax) return;
      for (k = 1; k <= steps; k++) {
        rem = carve(x0 + dx * k / steps, Math.max(6, br[i] * C.rollDigHalf), 0);
        if (rem > 0) {
          bA[i] += rem; br[i] = Math.min(C.ballMax, Math.sqrt(bA[i] / Math.PI));
          if (rem > 8 && Math.random() < 0.25) powder(x0 + dx * k / steps, ttop - heightAt(x0 + dx * k / steps) - 1, rnd(-30, 30), rnd(-90, -30), 0.5);
        }
      }
    }
    function splat(i) {   // the ball bursts: most of it lands as a mound, the rest flies up as powder
      var A = bA[i];
      deposit(bx[i], A * 0.6, br[i] * 2.2 + 8);
      throwPowder(bx[i], Math.min(by[i], ttop - 2), Math.max(6, Math.min(40, Math.round(A / 14))), A * 0.4, bvx[i] * 0.3, 1.0);
      bs[i] = 0; if (held === i) held = -1;
    }
    function release(i) {   // let go of the held ball: a throw, or just letting it roll if it is on the floor
      var vx = pVX * C.throwBoost, vy = pVY * C.throwBoost, sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > C.throwMax) { vx *= C.throwMax / sp; vy *= C.throwMax / sp; }
      held = -1;
      if (by[i] >= floorCenter(i) - 1 && Math.abs(vy) < 150) { bs[i] = 3; bvx[i] = vx * 0.6; bvy[i] = 0; }
      else { bs[i] = 2; bvx[i] = vx; bvy[i] = vy; }
    }
    function ballAt(x, y) {   // a resting or flying ball under the pointer, or -1
      var i, dx, dy, r;
      for (i = 0; i < NB; i++) {
        if (bs[i] < 2) continue;
        dx = x - bx[i]; dy = y - by[i]; r = br[i] + C.grab;
        if (dx * dx + dy * dy <= r * r) return i;
      }
      return -1;
    }
    function updateBalls(dt) {
      var i, ox, nx, c, g, s, sp;
      for (i = 0; i < NB; i++) {
        if (!bs[i]) continue;
        if (bs[i] === 1) {   // held: follows the pointer; on the floor it rolls and grows, above it it is carried
          if (!pActive) { release(i); continue; }
          ox = bx[i]; nx = Math.max(br[i], Math.min(W - br[i], pX));
          if (pileOn && pY >= ttop - C.rollZone - br[i] * 0.5) {   // pointer low, in the snow: rolling on the floor
            grow(i, ox, nx);
            brot[i] += (nx - ox) / br[i];
            by[i] += (floorCenter(i) - by[i]) * (1 - Math.exp(-30 * dt));
          } else { by[i] += (pY - by[i]) * (1 - Math.exp(-30 * dt)); brot[i] += (nx - ox) / br[i] * 0.5; }   // lifted: carried
          bx[i] = nx;
        } else if (bs[i] === 2) {   // flying
          bvy[i] += C.ballGravity * dt; if (bimm[i] > 0) bimm[i] -= dt;
          bvx[i] += (windAt(bx[i]) - bvx[i]) * C.ballWind * dt;
          bx[i] += bvx[i] * dt; by[i] += bvy[i] * dt; brot[i] += bvx[i] * dt / br[i];
          if (bx[i] < br[i]) { bx[i] = br[i]; bvx[i] = -bvx[i] * 0.5; }
          else if (bx[i] > W - br[i]) { bx[i] = W - br[i]; bvx[i] = -bvx[i] * 0.5; }
          if (pileOn && smInit && bimm[i] <= 0 && Math.abs(bx[i] - smX) < C.snowmanReach + br[i] * 0.5 &&
              by[i] > smGround + smOff - C.snowmanHeight - br[i] && by[i] < smGround + smOff + br[i]) {   // hit the snowman
            hop(); smVel = -C.hopSpeed * 1.25; smTilt = (bvx[i] > 0 ? 1 : -1) * C.tilt * 2;
            splat(i); continue;
          }
          if (pileOn && bvy[i] > 0 && by[i] + br[i] >= groundY(bx[i]) + br[i] * 0.15) {
            sp = Math.sqrt(bvx[i] * bvx[i] + bvy[i] * bvy[i]);
            if (sp > C.splatSpeed) { splat(i); continue; }
            by[i] = groundY(bx[i]) - br[i] * 0.85;
            bvy[i] = -bvy[i] * C.bounce; bvx[i] *= 0.7;
            if (-bvy[i] < C.restSpeed) { bvy[i] = 0; bs[i] = 3; }
          } else if (by[i] > H + 120) { bs[i] = 0; }   // fell off the bottom with no floor under it
        } else {   // resting / rolling on the floor
          ox = bx[i]; bvx[i] *= Math.exp(-C.rollFriction * dt);
          if (Math.abs(bvx[i]) < 4) bvx[i] = 0;
          nx = bx[i] + bvx[i] * dt;
          if (nx < br[i]) { nx = br[i]; bvx[i] = -bvx[i] * 0.5; } else if (nx > W - br[i]) { nx = W - br[i]; bvx[i] = -bvx[i] * 0.5; }
          if (Math.abs(nx - ox) > 0.05) { grow(i, ox, nx); brot[i] += (nx - ox) / br[i]; }
          bx[i] = nx;
          if (pileOn) by[i] = Math.min(groundY(bx[i]) - br[i] * 0.85, floorCenter(i));
        }
      }
    }
    function drawBalls() {
      var i, k, a, r, x, y;
      for (i = 0; i < NB; i++) {
        if (!bs[i]) continue;
        x = bx[i]; y = by[i]; r = br[i];
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = pal.pile; ctx.fill();
        ctx.globalAlpha = 0.65; ctx.fillStyle = grainPat; ctx.fill(); ctx.globalAlpha = 1;
        // shaded lower-right side, and a few specks that turn with the ball so you can see it roll
        ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0.1, 1.25); ctx.lineWidth = Math.max(1.2, r * 0.3); ctx.lineCap = "round";
        ctx.strokeStyle = pal.shade; ctx.stroke();
        ctx.fillStyle = pal.shade;
        for (k = 0; k < 4; k++) {
          a = brot[i] + k * 1.5708 + k * 0.4;
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, Math.max(0.8, r * 0.1), 0, TAU); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = 1; ctx.strokeStyle = isDark ? "rgba(0,0,0,.25)" : pal.line; ctx.stroke();
      }
    }
    function setCursor(kind) { if (kind !== cursorKind) { cursorKind = kind; root.style.cursor = kind; } }
    var cursorKind = "";

    /* ---------- pointer ---------- */
    var pX = 0, pY = 0, pPX = 0, pPY = 0, pVX = 0, pVY = 0, pActive = false;
    var pressing = false, pressInPile = false, pressX = 0, pressY = 0;
    function onMove(e) {
      if (!pActive) { pPX = e.clientX; pPY = e.clientY; pVX = pVY = 0; }
      pX = e.clientX; pY = e.clientY; pActive = true;
    }
    function onDown(e) {
      pX = pPX = e.clientX; pY = pPY = e.clientY; pActive = true;
      if (e.button > 0) return;
      var b = ballAt(pX, pY);
      if (b >= 0) { bs[b] = 1; held = b; bvx[b] = bvy[b] = 0; pressing = false; return; }   // pick a ball up again
      if (snowmanHit(pX, pY)) { snowmanThrow(); return; }
      pressing = true; pressX = pX; pressY = pY; pressInPile = inPile(pX, pY);
    }
    function crater(x) {
      var rem = carve(x, C.craterHalf, Math.max(0, heightAt(x) - C.craterDepth)), cnt = Math.round(rnd(C.craterBurst[0], C.craterBurst[1]));
      throwPowder(x, ttop - heightAt(x), cnt, rem * 0.5, 0, 0.9);
      deposit(x - C.craterHalf - 4, rem * 0.25, 7);
      deposit(x + C.craterHalf + 4, rem * 0.25, 7);
    }
    function onUp(e) {
      if (held >= 0) release(held);
      else if (pressing && pressInPile && e.button === 0) crater(pressX);   // a click without a drag: crater
      pressing = false;
      if (e.pointerType === "touch") pActive = false;
    }
    function onLeave() { pActive = false; pressing = false; }
    function onMouseDown(e) {   // a press in the snow must not start selecting the page text underneath
      if (e.button === 0 && (ballAt(e.clientX, e.clientY) >= 0 || inPile(e.clientX, e.clientY))) e.preventDefault();
    }
    function onSelect(e) { if (pressing || held >= 0) e.preventDefault(); }
    function updatePointer(dt) {
      var a, rvx, rvy, dx, dy, len, steps, k, sx, sy, dir, rem, spawn, hover;
      if (!pActive) { pVX *= Math.exp(-8 * dt); pVY *= Math.exp(-8 * dt); pPX = pX; pPY = pY; setCursor(""); return; }
      a = 1 - Math.exp(-14 * dt);
      rvx = (pX - pPX) / dt; rvy = (pY - pPY) / dt;
      pVX += (rvx - pVX) * a; pVY += (rvy - pVY) * a;
      if (pVX > 2000) pVX = 2000; else if (pVX < -2000) pVX = -2000;
      if (pVY > 2000) pVY = 2000; else if (pVY < -2000) pVY = -2000;
      dx = pX - pPX; dy = pY - pPY; len = Math.sqrt(dx * dx + dy * dy);
      // pressed in the snow and dragged: scoop up a snowball and start rolling it
      if (pressing && pressInPile && held < 0) {
        dx = pX - pressX; dy = pY - pressY;
        if (dx * dx + dy * dy > C.rollMinMove * C.rollMinMove) {
          held = newBall(pressX, ttop - C.ballStart + 2, C.ballStart);
          pressing = false; if (held >= 0) bx[held] = pressX;
        }
        dx = pX - pPX; dy = pY - pPY;
      }
      if (pileOn && !pressing && held < 0 && len / dt >= C.carveMinSpeed) {   // hovering through the snow carves a groove
        steps = Math.min(60, Math.max(1, Math.ceil(len / 5)));
        dir = dx >= 0 ? 1 : -1; qFrame = 0;
        for (k = 1; k <= steps; k++) {
          sx = pPX + dx * k / steps; sy = pPY + dy * k / steps;
          if (sx < px0 || sx > px1 || sy > ttop + 6 || sy < ttop - heightAt(sx) + 1) continue;   // only while inside the snow
          rem = carve(sx, C.carveHalf, Math.max(0, ttop - sy));
          if (rem <= 0) continue;
          deposit(sx + dir * (C.carveHalf + 5), rem * C.carveAhead, 8);
          deposit(sx - dir * (C.carveHalf + 5), rem * C.carveBehind, 8);
          spawn = Math.min(8, Math.ceil(rem * (1 - C.carveAhead - C.carveBehind) / 6));
          if (qFrame + spawn <= C.powderPerFrame) throwPowder(sx, ttop - heightAt(sx), spawn, rem * (1 - C.carveAhead - C.carveBehind), pVX * 0.25, 0.7);
        }
      }
      hover = held >= 0 ? "grabbing" : (ballAt(pX, pY) >= 0 ? "grab" : (pressing && pressInPile ? "grabbing" : (snowmanHit(pX, pY) ? "pointer" : "")));
      setCursor(hover);
      pPX = pX; pPY = pY;
    }

    /* ---------- wind ---------- */
    var time = 0, last = 0, raf = 0, dirty = true, running = false;
    var windSign = wind < 0 ? -1 : 1, windEnv = 0.85;
    function windAt(x) {   // wind speed (px/s) at screen position x right now: base wind plus gust fronts sweeping across
      var a = x * TAU / C.gustWave - windSign * time * TAU * C.gustSpeed / C.gustWave;
      var wv = 0.5 + 0.5 * (0.7 * Math.sin(a) + 0.3 * Math.sin(a * 2.3 + time * 0.9 + 1));
      return wind + windSign * C.gustAmp * windEnv * (wv - 0.25);
    }
    function updateWind() { var e = 0.5 + 0.5 * Math.sin(time * C.gustPeriod + 0.8); windEnv = e * e * (3 - 2 * e); }
    // faint wind lines (a pool of wavy streaks that drift along with the local wind)
    var NS = reduce ? 0 : C.streaks, sx = new Float32Array(NS), sy = new Float32Array(NS), sln = new Float32Array(NS), sph = new Float32Array(NS);
    var sage = new Float32Array(NS), slife = new Float32Array(NS), samp = new Float32Array(NS);
    function spawnStreak(i, anywhere) {
      sx[i] = anywhere ? rnd(0, W) : (windSign > 0 ? rnd(-220, -20) : W + rnd(20, 220));
      sy[i] = rnd(30, Math.max(60, Math.min(H - 70, ttop - 40)));
      sln[i] = rnd(80, 190); sph[i] = rnd(0, TAU); sage[i] = anywhere ? rnd(0, 1) : 0; slife[i] = rnd(1.6, 3.2); samp[i] = rnd(3, 9);
    }
    for (var si = 0; si < NS; si++) spawnStreak(si, true);
    function updateStreaks(dt) {
      for (var i = 0; i < NS; i++) {
        sage[i] += dt;
        if (sage[i] >= slife[i] || sx[i] < -260 || sx[i] > W + 260) { spawnStreak(i, false); continue; }
        sx[i] += windAt(sx[i]) * 1.5 * dt; sy[i] += Math.sin(time * 1.2 + sph[i]) * 7 * dt;
      }
    }
    function drawStreaks() {
      var i, j, a, t, x, y, strength = (windEnv - 0.1) * 1.6;
      if (!NS || strength <= 0) return;
      if (strength > 1) strength = 1;
      ctx.strokeStyle = pal.flake; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      for (i = 0; i < NS; i++) {
        a = Math.sin(Math.PI * sage[i] / slife[i]) * strength * C.streakAlpha;
        if (a < 0.01) continue;
        ctx.globalAlpha = a; ctx.beginPath();
        for (j = 0; j <= 6; j++) {
          t = j / 6; x = sx[i] - windSign * t * sln[i]; y = sy[i] + Math.sin(t * 5 + sph[i] + time * 2) * samp[i] * (1 - 0.3 * t);
          if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function raisePile(dt) {   // every column gains the same, so untouched snow stays level
      var i, add = C.rise / 60 * dt;
      for (i = 0; i < n; i++) if (h[i] < C.pileCap) h[i] = Math.min(C.pileCap, h[i] + add);
    }

    /* ---------- loop ---------- */
    function updateFlakes(dt) {
      var k = 1 - Math.exp(-C.drag * dt), R = C.pointerRadius, R2 = R * R, max2 = C.flakeMaxSpeed * C.flakeMaxSpeed;
      var i, x, y, vx, vy, tvx, tvy, wx, z, dx, dy, d2, d, f, c, sp;
      for (i = 0; i < NF; i++) {
        z = fz[i]; x = fx[i]; y = fy[i]; vx = fvx[i]; vy = fvy[i];
        wx = windAt(x);
        tvx = wx * (0.45 + 0.55 * z) + Math.sin(time * ffq[i] + fph[i]) * C.sway * (0.4 + 0.6 * z);
        tvy = ffall[i] + Math.sin(time * 1.3 + x * 0.012) * (wx - wind) * windSign * 0.12;   // gusts also toss flakes up and down
        vx += (tvx - vx) * k; vy += (tvy - vy) * k;
        if (pActive) {
          dx = x - pX; dy = y - pY; d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            d = Math.sqrt(d2); f = 1 - d / R; f = f * f * (3 - 2 * f);
            vx += dx / d * C.pointerPush * f * dt; vy += dy / d * C.pointerPush * f * dt;
            vx += (pVX - vx) * C.pointerFollow * f * dt; vy += (pVY - vy) * C.pointerFollow * f * dt;
            sp = vx * vx + vy * vy;
            if (sp > max2) { sp = C.flakeMaxSpeed / Math.sqrt(sp); vx *= sp; vy *= sp; }
          }
        }
        x += vx * dt; y += vy * dt;
        if (x < -20) x += W + 40; else if (x > W + 20) x -= W + 40;
        frot[i] += frv[i] * dt;
        if (pileOn && x >= px0 && x <= px1 && y > ttop - C.pileCap - 4) {   // landed on the pile?
          c = colAt(x);
          if (y >= ttop - h[c]) { fvx[i] = wind; fvy[i] = ffall[i]; fx[i] = rnd(-20, W + 20); fy[i] = rnd(-60, -6); continue; }
        }
        if (y > H + 10) { x = rnd(-20, W + 20); y = rnd(-60, -6); vx = wind; vy = ffall[i]; }
        fx[i] = x; fy[i] = y; fvx[i] = vx; fvy[i] = vy;
      }
    }
    function updatePowder(dt) {
      var pd = Math.exp(-C.powderDrag * dt), i, c;
      for (i = 0; i < PM; i++) {
        if (!qa[i]) continue;
        ql[i] -= dt;
        if (ql[i] <= 0) { qa[i] = 0; continue; }
        qvy[i] += C.gravity * dt; qvx[i] *= pd; qvy[i] *= pd;
        qx[i] += qvx[i] * dt; qy[i] += qvy[i] * dt;
        if (pileOn && qvy[i] > 0 && qx[i] >= px0 && qx[i] <= px1 && qy[i] > ttop - C.pileCap - 2) {
          c = colAt(qx[i]);
          if (qy[i] >= ttop - h[c]) { deposit(qx[i], qm[i], 5); qa[i] = 0; }
        }
      }
    }
    function drawPile() {
      if (!pileOn) return;
      var i, x, y, nx, ny, last = (n - 1) * COL;
      ctx.setTransform(dpr, 0, 0, dpr, px0 * dpr, ttop * dpr);   // local coordinates: x from the pile's left end, y 0 = target's top edge
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(0, 2); ctx.lineTo(0, -h[0]);
      for (i = 0; i < n - 1; i++) {
        x = i * COL; y = -h[i]; nx = x + COL; ny = -h[i + 1];
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      ctx.lineTo(last, -h[n - 1]); ctx.lineTo(last, 2); ctx.closePath();
      ctx.fillStyle = pileGrad; ctx.fill();
      ctx.globalAlpha = 0.65; ctx.fillStyle = grainPat; ctx.fill();   // paper-like grain
      ctx.globalAlpha = 1;
      if (!isDark) { ctx.strokeStyle = pal.outline; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function drawFlakes() {
      var i, k, x, y, c, s, r, o, ux, uy;
      ctx.fillStyle = pal.flake; ctx.strokeStyle = pal.flake; ctx.lineCap = "round";
      for (i = 0; i < NF; i++) {
        x = fx[i]; y = fy[i]; r = fr[i]; c = Math.cos(frot[i]); s = Math.sin(frot[i]); o = i * 10;
        ctx.globalAlpha = fa[i];
        if (fvx[i] > 30 || fvx[i] < -30) {   // fast sideways: draw a motion streak behind the flake
          ctx.lineWidth = Math.max(0.8, r * 1.1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - fvx[i] * 0.08, y - fvy[i] * 0.08); ctx.stroke();
        }
        ctx.beginPath();
        for (k = 0; k < 5; k++) {
          ux = fsh[o + k * 2]; uy = fsh[o + k * 2 + 1];
          if (k) ctx.lineTo(x + (ux * c - uy * s) * r, y + (ux * s + uy * c) * r); else ctx.moveTo(x + (ux * c - uy * s) * r, y + (ux * s + uy * c) * r);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function drawPowder() {
      var i, a, sz;
      ctx.fillStyle = pal.pile;
      for (i = 0; i < PM; i++) {
        if (!qa[i]) continue;
        a = ql[i] / ql0[i]; ctx.globalAlpha = a > 0.3 ? 0.95 : a / 0.3 * 0.95;
        sz = 1.1 + qm[i] * 0.25; if (sz > 2.4) sz = 2.4;
        ctx.fillRect(qx[i] - sz / 2, qy[i] - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      drawStreaks(); drawFlakes(); drawPile(); drawSnowman(); drawBalls(); drawPowder();
      dirty = false;
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!last) { last = now; return; }
      var dt = (now - last) / 1000; last = now;
      if (dt <= 0) return;
      if (dt > C.maxDt) dt = C.maxDt;
      time += dt;
      if (rectDirty) measure();
      updatePointer(dt);
      updateFlakes(dt);
      updateWind(); updateStreaks(dt);
      if (pileOn) { raisePile(dt); settle(); }
      updatePowder(dt);
      updateSnowman(dt);
      updateBalls(dt);
      draw();
    }
    function start() { if (running || reduce) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    var staticQueued = false;
    function drawStatic() {   // reduced motion: no loop, just redraw when something moved
      if (staticQueued) return; staticQueued = true;
      requestAnimationFrame(function () {
        staticQueued = false;
        if (rectDirty) measure();
        if (smInit === false && pileOn) updateSnowman(0.016);
        draw();
      });
    }

    /* ---------- size, events ---------- */
    function resize() {
      dpr = Math.min(C.dprCap, global.devicePixelRatio || 1);
      W = root.clientWidth || global.innerWidth; H = global.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      for (var i = 0; i < NF; i++) { if (fx[i] > W + 20 || fy[i] > H + 10 || (fx[i] === 0 && fy[i] === 0)) spawnFlake(i, true); }
      rectDirty = true; dirty = true;
      if (reduce) drawStatic();
    }
    function markRect() { rectDirty = true; if (reduce) drawStatic(); }
    function onVisibility() { if (doc.hidden) { saveMem(); stop(); } else start(); }
    resize();
    for (var s0 = 0; s0 < NF; s0++) spawnFlake(s0, true);
    readTheme(); measure();
    for (var si2 = 0; si2 < NS; si2++) spawnStreak(si2, true);   // now that the window size is known
    if (reduce) { for (var q = 0; q < 30; q++) updateSnowman(0.05); }

    global.addEventListener("resize", resize);
    global.addEventListener("scroll", markRect, { passive: true });
    doc.addEventListener("visibilitychange", onVisibility);
    global.addEventListener("pagehide", saveMem);
    var ro = null, mo = null, poll = 0;
    if (global.ResizeObserver) { ro = new ResizeObserver(markRect); ro.observe(targetEl); ro.observe(root); }
    poll = setInterval(function () { rectDirty = true; }, 400);   // layout can move without an event (fonts, animations)
    if (global.MutationObserver) {
      mo = new MutationObserver(function () { readTheme(); if (reduce) drawStatic(); });
      mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
      mo.observe(doc.body, { attributes: true, attributeFilter: ["class", "style"] });
    }
    if (!reduce) {
      global.addEventListener("pointermove", onMove, { passive: true });
      global.addEventListener("pointerdown", onDown, { passive: true });
      global.addEventListener("mousedown", onMouseDown);
      doc.addEventListener("selectstart", onSelect);
      global.addEventListener("pointerup", onUp, { passive: true });
      global.addEventListener("pointercancel", onUp, { passive: true });
      root.addEventListener("pointerleave", onLeave);
      global.addEventListener("blur", onLeave);
      start();
    } else {
      draw();
    }

    var api = {
      wind: function (x) { return windAt(x == null ? smX : x); },   // current wind speed (px/s) at x, for the curious
      destroy: function () {
        stop(); clearInterval(poll);
        global.removeEventListener("resize", resize);
        global.removeEventListener("scroll", markRect);
        doc.removeEventListener("visibilitychange", onVisibility);
        global.removeEventListener("pagehide", saveMem);
        global.removeEventListener("pointermove", onMove);
        global.removeEventListener("pointerdown", onDown);
        global.removeEventListener("mousedown", onMouseDown);
        doc.removeEventListener("selectstart", onSelect);
        global.removeEventListener("pointerup", onUp);
        global.removeEventListener("pointercancel", onUp);
        root.removeEventListener("pointerleave", onLeave);
        global.removeEventListener("blur", onLeave);
        if (ro) ro.disconnect(); if (mo) mo.disconnect();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        if (shelf && shelf.parentNode) shelf.parentNode.removeChild(shelf);
        if (reserveStyle && reserveStyle.parentNode) reserveStyle.parentNode.removeChild(reserveStyle);
        root.classList.remove("snow-on"); root.style.cursor = "";
        if (global.__snow === api) global.__snow = null;
      }
    };
    global.__snow = api;
    return api;
  }

  initSnow.CONFIG = CONFIG;   // the tunables, so a page can adjust them before calling initSnow()
  global.initSnow = initSnow;
})(window);
