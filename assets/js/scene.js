/* scene.js: the shared canvas behind the spring, summer, monsoon and autumn scenes (winter is snow.js).
   Scenes.register(name, factory); Scenes.start(name, { speed }) -> { destroy() }
   factory(env) returns { resize(), update(dt), draw(ctx), click(x, y), release(), grabs(x, y), still() }; only draw is required.
   The canvas never takes pointer events, so the page stays clickable. */
(function (global) {
  "use strict";
  var doc = document, factories = {};

  function start(name, opts) {
    opts = opts || {};
    var root = doc.documentElement;
    var reduce = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var canvas = doc.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.className = "season-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9990";
    doc.body.appendChild(canvas);
    var style = doc.createElement("style");
    style.textContent = "html.scene-on body{padding-bottom:48px}";   // room for the floor at the end of the page
    doc.head.appendChild(style);
    root.classList.add("scene-on");

    var env = {
      W: 0, H: 0, time: 0, speed: opts.speed || 1, reduce: reduce, dark: true, mobile: false,
      pointer: { x: -999, y: -999, vx: 0, vy: 0, on: false },
      rnd: function (a, b) { return a + Math.random() * (b - a); },
      pick: function (list) { return list[Math.floor(Math.random() * list.length)]; }
    };
    var scene = factories[name](env), raf = 0, last = 0, themeAt = 0, dpr = 1;

    function theme() {
      var m = /(\d+)\D+(\d+)\D+(\d+)/.exec(global.getComputedStyle(doc.body).backgroundColor || "");
      env.dark = m ? 0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3] < 140 : root.getAttribute("data-theme") !== "light";
    }
    function paint() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, env.W, env.H); scene.draw(ctx); }
    function resize() {
      dpr = Math.min(2, global.devicePixelRatio || 1);
      env.W = root.clientWidth || global.innerWidth; env.H = global.innerHeight; env.mobile = env.W <= 700;
      canvas.width = Math.round(env.W * dpr); canvas.height = Math.round(env.H * dpr);
      if (scene.resize) scene.resize();
      if (reduce) paint();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(0.033, (now - last) / 1000) : 0; last = now;
      if (!dt || doc.hidden) return;
      env.time += dt;
      if (env.time > themeAt) { theme(); themeAt = env.time + 0.5; }
      if (scene.update) scene.update(dt);
      env.pointer.vx *= 0.85; env.pointer.vy *= 0.85;
      paint();
    }
    function move(e) {
      var p = env.pointer;
      if (p.on) { p.vx = e.clientX - p.x; p.vy = e.clientY - p.y; }
      p.x = e.clientX; p.y = e.clientY; p.on = true;
    }
    function leave() { env.pointer.on = false; env.pointer.x = env.pointer.y = -999; }
    function busy(e) { return !!(e.target.closest && e.target.closest("a,button,input,select,summary,dialog,.tick-root")); }   // not ours
    function down(e) { move(e); if (scene.click && !busy(e) && !e.button) scene.click(e.clientX, e.clientY); }
    function up() { if (scene.release) scene.release(); }
    function press(e) { if (scene.grabs && !busy(e) && !e.button && scene.grabs(e.clientX, e.clientY)) e.preventDefault(); }

    global.addEventListener("resize", resize);
    theme(); resize();
    if (reduce) { if (scene.still) scene.still(); paint(); }
    else {
      global.addEventListener("pointermove", move, { passive: true });
      global.addEventListener("pointerdown", down, { passive: true });
      root.addEventListener("pointerleave", leave);
      global.addEventListener("pointerup", up); global.addEventListener("pointercancel", up); global.addEventListener("mousedown", press);
      raf = requestAnimationFrame(frame);
    }

    return {
      destroy: function () {
        cancelAnimationFrame(raf);
        global.removeEventListener("resize", resize); global.removeEventListener("pointermove", move);
        global.removeEventListener("pointerdown", down); root.removeEventListener("pointerleave", leave);
        global.removeEventListener("pointerup", up); global.removeEventListener("pointercancel", up); global.removeEventListener("mousedown", press);
        canvas.remove(); style.remove(); root.classList.remove("scene-on");
      }
    };
  }

  global.Scenes = { register: function (name, factory) { factories[name] = factory; }, start: start };
})(window);
