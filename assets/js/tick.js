/* tick.js: Tick, grounded. He stands on the bottom edge of the window, near the left end, and stays there.
   He never climbs the page, never calls for attention and speaks only when clicked. Needs tick-art.js.
   Tick.start({ season, night, event, weather, design, car }) -> { act(name), destroy() }
   At night he wears a nightcap and dozes until the pointer comes near. */
(function (global) {
  "use strict";
  var doc = document;
  var WEAR = { snow: ["scarf"], petals: ["flower"], sun: ["shades", "coconut"], rain: ["hat", "boat"], leaves: ["cap"], clear: [] };
  var LINE = {
    snow: "Cold out. My hands are a bit slow today.", petals: "Smells like spring. Mind the petals.", sun: "Coconut break. The projects can wait a minute.",
    rain: "Good thing I brought the boat.", leaves: "I just swept there...", clear: "Nice day for reading."
  };
  function rand(a, b) { return a + Math.random() * (b - a); }

  function car() {   // a small open car, drawn facing left and mirrored, as it drives in from the left
    var wheel = function (x) { return '<g class="tkc-wheel" style="transform-origin:' + x + 'px 70px"><circle cx="' + x + '" cy="70" r="15" fill="#1c1d22" stroke="#000" stroke-width="2"/><circle cx="' + x + '" cy="70" r="6" fill="#cfd5dc"/><path d="M' + x + ' 58 v24 M' + (x - 12) + ' 70 h24" stroke="#cfd5dc" stroke-width="2"/></g>'; };
    return '<svg viewBox="0 0 170 90" aria-hidden="true"><path d="M8 66 Q6 44 36 40 L52 38 L60 22 L68 38 L116 40 Q128 30 146 34 Q166 40 164 66 Z" fill="#f2b705" stroke="#2a1a10" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M12 56 H160" stroke="#2a1a10" stroke-width="2" opacity=".5"/><circle cx="16" cy="50" r="5" fill="#fff6c4" stroke="#2a1a10" stroke-width="1.6"/>' + wheel(40) + wheel(134) + '</svg>';
  }

  var css = [
    ".tick-root{position:fixed;bottom:4px;z-index:9991;width:92px;height:112px;font:500 13px/1.35 'Inter',system-ui,sans-serif;transform-origin:0 100%}",
    "@media(max-width:700px){.tick-root{width:62px;height:76px}}",
    ".tick-root.tight{transform:scale(.72)}",
    ".tick-btn{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}",
    ".tick-btn:focus-visible{outline:3px solid var(--accent,#0b7a6f);outline-offset:2px;border-radius:40%}",
    ".tick-say{position:absolute;left:0;bottom:calc(100% + 6px);width:max-content;max-width:min(210px,60vw);padding:.5rem .7rem;background:var(--bg,#fff);color:var(--text,#1d1e24);border:2px solid var(--text,#1d1e24);border-radius:12px;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}",
    ".tick-say.show{opacity:1;visibility:visible}.tick-say a{display:block;color:var(--accent,#0b7a6f);font-weight:700}",
    ".tick-car{position:fixed;bottom:2px;z-index:9992;width:150px;height:80px;pointer-events:none}.tick-car svg{width:100%;height:100%;transform:scaleX(-1)}",
    "@media(max-width:700px){.tick-car{width:104px;height:55px}}",
    ".tick-root.seated .t-legs,.tick-root.seated .t-shadow{display:none}",
    "@media(prefers-reduced-motion:no-preference){",
    ".tick-root{transition:left 2.4s linear,transform .4s}",
    ".tk.w-boat{animation:tick-bob 2.4s ease-in-out infinite;transform-origin:50% 90%}",
    "@keyframes tick-bob{0%,100%{transform:translateY(1px) rotate(-2.5deg)}50%{transform:translateY(-4px) rotate(2.5deg)}}",
    ".tick-car.moving .tkc-wheel{animation:tk-spin .5s linear infinite reverse}",
    ".tk.walking .t-leg-l{animation:tick-step .4s ease-in-out infinite alternate}.tk.walking .t-leg-r{animation:tick-step .4s ease-in-out -.4s infinite alternate}",
    "@keyframes tick-step{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}",
    ".tk.hop{animation:tick-hop .6s ease}",
    "@keyframes tick-hop{30%{transform:translateY(-16px)}60%{transform:translateY(0) scale(1.05,.93)}}",
    "}",
    "@media print{.tick-root,.tick-car{display:none}}"
  ].join("\n");

  function start(opts) {
    opts = opts || {};
    var reduce = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var weather = opts.weather || "clear", timers = [], dead = false;
    var style = doc.createElement("style");
    style.textContent = global.TickArt.css + "\n" + css;
    doc.head.appendChild(style);

    var root = doc.createElement("div");
    root.className = "tick-root";
    root.innerHTML = '<div class="tick-say" role="status"></div><button type="button" class="tick-btn" aria-label="Tick, the clock character. Press to hear from him."><div class="tk" style="width:100%;height:100%">' +
      global.TickArt.svg(opts.design) + '</div></button>';
    doc.body.appendChild(root);
    doc.documentElement.classList.add("tick-on");
    var tk = root.querySelector(".tk"), say = root.querySelector(".tick-say"), btn = root.querySelector(".tick-btn");
    var pupils = root.querySelectorAll(".t-pupil");
    (WEAR[weather] || []).forEach(function (w) { tk.classList.add("w-" + w); });

    /* ---------- special days ---------- */
    var WISH = {
      newyear: "Happy New Year! Same clock, new year.", birthday: "It is my maker's birthday today. Cake for everyone.",
      valentine: "Happy Valentine's Day. I picked this for you.",
      pongal: "Pongalo Pongal! Mind the pot, it boils over.", diwali: "Happy Diwali! Click the sky for a firework.",
      engineers: "Happy Engineers' Day. Have you tried turning the gears?", halloween: "Boo. Did I scare you? I did not think so.",
      christmas: "Merry Christmas! There is a present by the snowman.",
      piday: "3.14159... I lost count. Happy Pi Day.", environment: "World Environment Day. Water the sapling, please.",
      spaceweek: "Space Week! Click the rocket to launch it."
    };
    var DRESS = { newyear: ["party"], birthday: ["party", "cake"], valentine: ["rose"], pongal: ["cane"], diwali: ["sparkler"], engineers: ["hardhat", "wrench"], halloween: ["witch"], christmas: ["santa"], piday: ["pie"], environment: ["can"], spaceweek: ["helmet"] };
    (DRESS[opts.event] || []).forEach(function (w) {
      if (/party|hardhat|witch|santa|helmet/.test(w)) tk.classList.remove("w-hat", "w-cap", "w-flower");   // one thing on his head
      if (/cake|cane|sparkler|wrench|pie|rose|can$/.test(w)) tk.classList.remove("w-coconut");                   // one thing in his hand
      tk.classList.add("w-" + w);
    });

    /* ---------- night: dozing ---------- */
    var asleep = false, dozeTimer = 0;
    function doze() { asleep = true; face("sleepy"); tk.classList.add("w-zzz"); }
    function wake(ms) {
      if (asleep) { asleep = false; tk.classList.remove("w-zzz"); face("surprised", 700); }
      clearTimeout(dozeTimer); dozeTimer = later(doze, ms || 5000);
    }
    if (opts.night) {
      tk.classList.remove("w-hat", "w-cap", "w-flower", "w-shades", "w-party", "w-hardhat", "w-witch", "w-santa", "w-helmet");   // one thing on his head at a time
      tk.classList.add("w-night");
      doze();
    }

    /* ---------- where he stands ---------- */
    var shift = 0;
    function home() { return global.innerWidth <= 700 ? 8 : 16; }   // the left end; the snowman and the sea have the right
    function place() {
      root.style.left = (home() + shift) + "px";
      var text = doc.querySelector("main h1, main p");
      root.classList.toggle("tight", !!text && text.getBoundingClientRect().left < home() + root.offsetWidth);   // text under him: get smaller
    }

    function later(fn, ms) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(t); return t; }
    var faceTimer = 0;
    function face(name, ms) {
      tk.classList.remove.apply(tk.classList, global.TickArt.FACES);
      clearTimeout(faceTimer);
      if (name) { tk.classList.add(name); if (ms) faceTimer = later(function () { tk.classList.remove(name); }, ms); }
    }
    function flash(cls, ms) { tk.classList.remove(cls); void tk.offsetWidth; tk.classList.add(cls); later(function () { tk.classList.remove(cls); }, ms); }

    /* ---------- things he does on his own: all quiet, all on the spot ---------- */
    var ACTS = {
      blink: function () { flash("blink", 130); },
      phone: function () { face("phone", 3600); later(function () { face(["joy", "surprised", "sad", "think"][Math.floor(rand(0, 4))], 1800); }, 3700); },
      yawn: function () { face("yawn", 1600); },
      wink: function () { face("wink", 900); },
      curious: function () { face("curious", 2200); },
      think: function () { face("think", 2400); },
      joy: function () { face("joy", 1800); },
      sly: function () { face("sly", 1800); },
      love: function () { face("love", 1600); },
      wave: function () { flash("waving", 1600); },
      tap: function () { flash("tapping", 1700); },
      walk: function () {   // a few slow steps along the bottom and no further
        shift = shift ? 0 : 30; tk.classList.add("walking"); place(); later(function () { tk.classList.remove("walking"); }, reduce ? 0 : 2400);
      },
      talk: function () { speak(); }
    };
    var QUIET = ["phone", "phone", "phone", "yawn", "wink", "curious", "think", "joy", "tap", "wave", "sly"];
    function idle() {
      later(function () {
        if (!doc.hidden && !asleep && !tk.classList.contains("seated")) ACTS[Math.random() < 0.06 ? "walk" : QUIET[Math.floor(rand(0, QUIET.length))]]();
        idle();
      }, rand(7000, 14000));
    }
    function blinkLoop() { later(function () { ACTS.blink(); blinkLoop(); }, rand(2600, 5800)); }

    /* ---------- speech, only when asked ---------- */
    var sayTimer = 0;
    function speak() {
      var back = doc.querySelector(".pbar .back"), list = doc.getElementById("projects");
      say.textContent = WISH[opts.event] || (opts.night ? "It is late. Even clocks need sleep." : LINE[weather] || LINE.clear);
      if (opts.night) wake(6000);
      if (back || list) {
        var a = doc.createElement("a");
        a.href = back ? back.getAttribute("href") + "#projects" : "#projects"; a.textContent = back ? "All projects" : "Back to the projects";
        say.appendChild(a);
      }
      say.classList.add("show"); face("joy", 1600); flash("hop", 600);
      clearTimeout(sayTimer); sayTimer = later(function () { say.classList.remove("show"); }, 5000);
    }
    btn.addEventListener("click", speak);

    /* ---------- eyes ---------- */
    function onMove(e) {
      var r = tk.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.44);
      var d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(d / 160, 1) * 3.4;
      if (opts.night && d < 170 && !tk.classList.contains("seated")) wake();
      for (var i = 0; i < pupils.length; i++) pupils[i].setAttribute("transform", "translate(" + (dx / d * k).toFixed(2) + " " + (dy / d * k).toFixed(2) + ")");
    }

    /* ---------- the drive in, once per visit ---------- */
    function parked() { if (opts.onParked) opts.onParked(); }
    function arrive() {
      var seen = false;
      try { seen = global.sessionStorage.getItem("tick-arrived") === "1"; global.sessionStorage.setItem("tick-arrived", "1"); } catch (e) { /* storage blocked */ }
      if (opts.car === "0" || reduce || weather === "rain" || (seen && opts.car !== "1")) { parked(); return; }
      var ride = doc.createElement("div");
      ride.className = "tick-car moving"; ride.innerHTML = car(); doc.body.appendChild(ride);
      ride.style.left = Math.max(0, home() - 24) + "px";
      tk.classList.add("seated"); root.classList.add("seated");
      root.style.bottom = "26px";
      var far = -(home() + 220), drive = { duration: 2600, easing: "cubic-bezier(.2,.7,.3,1)" };
      var frames = [{ transform: "translateX(" + far + "px)" }, { transform: "translateX(0)" }];
      ride.animate(frames, drive); root.animate(frames, drive);
      later(function () {
        ride.classList.remove("moving");
        later(function () {
          tk.classList.remove("seated"); root.classList.remove("seated"); root.style.bottom = ""; flash("hop", 600); face("joy", 1500);
          later(function () {
            ride.classList.add("moving");
            ride.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + far + "px)" }], { duration: 2000, easing: "ease-in", fill: "forwards" })
              .onfinish = function () { ride.remove(); parked(); };
          }, 700);
        }, 400);
      }, 2600);
    }

    global.addEventListener("resize", place);
    place();
    if (!reduce) {
      global.addEventListener("pointermove", onMove, { passive: true });
      blinkLoop(); idle();
    }
    arrive();

    return {
      act: function (name) { if (!ACTS[name]) return; if (opts.night && name !== "blink") wake(); ACTS[name](); },
      destroy: function () {
        dead = true; timers.forEach(clearTimeout);
        global.removeEventListener("resize", place); global.removeEventListener("pointermove", onMove);
        doc.querySelectorAll(".tick-car").forEach(function (c) { c.remove(); });
        root.remove(); style.remove(); doc.documentElement.classList.remove("tick-on");
      }
    };
  }

  global.Tick = { start: start, ACTS: ["talk", "blink", "phone", "yawn", "wink", "curious", "think", "joy", "sly", "love", "wave", "tap", "walk"] };
})(window);
