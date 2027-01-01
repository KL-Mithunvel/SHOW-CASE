/* arcade.js: the cabinet Tick pulls in, and its game, Tile Sorter (original): tiles ride a belt under a piston;
   push the cracked ones off and let the good ones through. Nothing moves or opens until the visitor clicks.
   Arcade.start({ weather }) -> { open(), destroy() } */
(function (global) {
  "use strict";
  var W = 480, H = 260, ZONE = 150, HALF = 30, BEST = "tile-sorter-best";

  /* ---------- the rules (no drawing here, so they can be tested) ---------- */
  function game(random) {
    random = random || Math.random;
    var g = { tiles: [], score: 0, lives: 3, over: false, cool: 0, piston: 0, gap: 0 };
    g.speed = function () { return 90 + g.score * 5; };
    g.miss = function () { g.lives--; if (g.lives <= 0) { g.lives = 0; g.over = true; } };
    g.step = function (dt) {
      if (g.over) return;
      g.cool = Math.max(0, g.cool - dt); g.piston = Math.max(0, g.piston - dt * 4);
      g.gap -= g.speed() * dt;
      if (g.gap <= 0) { g.tiles.push({ x: W + 30, y: 0, cracked: random() < 0.42, out: false }); g.gap = 85 + random() * 75; }
      g.tiles.forEach(function (t) {
        if (t.out) { t.y += 420 * dt; return; }
        t.x -= g.speed() * dt;
        if (t.x < ZONE - HALF - 8 && !t.judged) { t.judged = true; if (t.cracked) g.miss(); }
      });
      g.tiles = g.tiles.filter(function (t) { return t.x > -40 && t.y < 140; });
    };
    g.push = function () {
      if (g.over || g.cool > 0) return;
      g.cool = 0.22; g.piston = 1;
      g.tiles.some(function (t) {
        if (t.out || t.judged || Math.abs(t.x - ZONE) > HALF) return false;
        t.out = t.judged = true;
        if (t.cracked) g.score++; else g.miss();
        return true;
      });
    };
    return g;
  }

  if (typeof module === "object" && module.exports) { module.exports = { game: game, ZONE: ZONE }; return; }
  var doc = global.document;

  function best(v) {
    try { if (v === undefined) return +global.localStorage.getItem(BEST) || 0; global.localStorage.setItem(BEST, v); } catch (e) { /* storage blocked */ }
    return 0;
  }

  var css = [
    ".arc-cab{position:fixed;bottom:4px;z-index:9990;width:58px;height:96px;padding:0;border:0;background:none;cursor:pointer}",
    ".arc-cab svg{display:block;width:100%;height:100%;overflow:visible}.arc-cab:focus-visible{outline:3px solid var(--accent,#0b7a6f);outline-offset:2px}",
    "@media(max-width:700px){.arc-cab{width:40px;height:66px}}",
    ".arc-dlg{width:min(520px,94vw);padding:12px;border:2px solid var(--text,#1d1e24);border-radius:14px;background:var(--bg,#fff);color:var(--text,#1d1e24);font:14px/1.4 'Inter',system-ui,sans-serif;z-index:9999}",
    ".arc-dlg::backdrop{background:rgba(0,0,0,.6)}",
    ".arc-dlg canvas{display:block;width:100%;border-radius:8px;touch-action:manipulation;cursor:pointer}",
    ".arc-bar{display:flex;justify-content:space-between;gap:.5rem;align-items:center;margin-bottom:8px}.arc-bar strong{margin-right:auto}",
    ".arc-dlg button{font:inherit;color:inherit;background:none;border:1px solid var(--border,#888);border-radius:8px;padding:.3rem .8rem;cursor:pointer}",
    ".arc-dlg .arc-push{display:block;width:100%;margin-top:8px;padding:.7rem;font-weight:700}",
    /* the cabinet joins the weather: on a raft in the monsoon, on a sled under a cap of snow in winter */
    ".arc-cab .arc-raft,.arc-cab .arc-sled{display:none}.arc-cab.in-rain .arc-raft,.arc-cab.in-snow .arc-sled{display:inline}",
    "@media(prefers-reduced-motion:no-preference){.arc-cab.in-rain svg{animation:arc-bob 2.4s ease-in-out -1.1s infinite;transform-origin:50% 90%}}",
    "@keyframes arc-bob{0%,100%{transform:translateY(1px) rotate(-3deg)}50%{transform:translateY(-4px) rotate(3deg)}}",
    "@media print{.arc-cab{display:none}}"
  ].join("\n");

  var CAB = '<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M8 98 V20 L12 4 H48 L52 20 V44 L58 54 V62 H52 V98 Z" fill="#4b3fa8" stroke="#1a1438" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<rect x="13" y="7" width="34" height="11" rx="2" fill="#ffd23f"/><text x="30" y="15.5" font-size="8" font-weight="800" text-anchor="middle" font-family="system-ui,sans-serif" fill="#2a1a10">PLAY</text>' +
    '<rect x="13" y="23" width="34" height="27" rx="3" fill="#0f1420" stroke="#1a1438" stroke-width="2"/><path d="M16 44 H44" stroke="#8b93a5" stroke-width="3"/><rect x="19" y="35" width="8" height="7" fill="#d9744a"/><rect x="33" y="35" width="8" height="7" fill="#d9744a"/><path d="M35 35 l3 3 -2 4" stroke="#0f1420" stroke-width="1.2" fill="none"/>' +
    '<path d="M8 54 H58" stroke="#1a1438" stroke-width="2.4"/><circle cx="20" cy="58" r="3.4" fill="#ff5a5f"/><circle cx="36" cy="58" r="2.6" fill="#43e0c8"/><circle cx="45" cy="58" r="2.6" fill="#ffd23f"/><rect x="22" y="72" width="16" height="14" rx="2" fill="#1a1438"/>' +
    '<g class="arc-raft"><g fill="#a8672f" stroke="#2a1a10" stroke-width="1.8"><rect x="-6" y="88" width="72" height="9" rx="4.5"/><rect x="-2" y="95" width="64" height="8" rx="4"/></g><path d="M6 88 v15 M54 88 v15" stroke="#e8d5a8" stroke-width="2.4"/>' +
      '<path d="M-12 100 q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 V108 H-12 Z" fill="#3f8fd8" opacity=".75"/></g>' +
    '<g class="arc-sled"><path d="M10 8 Q13 -3 24 1 Q32 -5 42 0 Q52 -2 51 12 Q46 7 42 11 Q37 5 31 9 Q24 5 19 11 Q15 6 10 12 Z" fill="#fff" stroke="#a9b8cc" stroke-width="1.2"/>' +
      '<path d="M50 47 Q56 44 59 53 L50 53 Z" fill="#fff"/><path d="M-4 96 H62" stroke="#c8452f" stroke-width="5" stroke-linecap="round"/><path d="M8 96 V103 M50 96 V103" stroke="#6b3a22" stroke-width="3"/>' +
      '<path d="M-8 103 H58 Q70 103 68 92" fill="none" stroke="#6b3a22" stroke-width="3.4" stroke-linecap="round"/></g></svg>';

  function start(opts) {
    opts = opts || {};
    var reduce = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var style = doc.createElement("style"); style.textContent = css; doc.head.appendChild(style);
    var cab = doc.createElement("button");
    cab.type = "button"; cab.className = "arc-cab" + (opts.weather === "rain" || opts.weather === "snow" ? " in-" + opts.weather : ""); cab.title = "Play Tile Sorter"; cab.setAttribute("aria-label", "Play Tile Sorter"); cab.innerHTML = CAB;
    doc.body.appendChild(cab);
    function place() { var narrow = global.innerWidth <= 700; cab.style.left = (narrow ? 106 : 150) + "px"; }   // beside Tick on the left, clear of the spot he walks to
    function fit() {   // it shows where the left margin has room for it, and otherwise only at the end of the page, so it is not over text
      var end = global.innerHeight + global.scrollY >= doc.documentElement.scrollHeight - 60;
      var text = doc.querySelector("main h1, main p"), room = global.innerWidth > 700 && (!text || text.getBoundingClientRect().left >= 214);
      cab.style.display = room || end ? "" : "none";
    }
    place(); fit(); global.addEventListener("resize", place); global.addEventListener("resize", fit);
    global.addEventListener("scroll", fit, { passive: true });
    var seen = false;
    try { seen = global.sessionStorage.getItem("arcade-in") === "1"; global.sessionStorage.setItem("arcade-in", "1"); } catch (e) { /* storage blocked */ }
    if (!seen && !reduce && cab.animate) cab.animate([{ transform: "translateX(-260px)" }, { transform: "translateX(0)" }], { duration: 3000, easing: "ease-out" });

    var dlg = null, g = null, raf = 0, last = 0, endedAt = 0, ctx = null, playing = false;

    function draw() {
      var x;
      ctx.fillStyle = "#101520"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(67,224,200,.14)"; ctx.fillRect(ZONE - HALF, 40, HALF * 2, 150);
      ctx.fillStyle = "#3a4152"; ctx.fillRect(0, 168, W, 18);
      ctx.fillStyle = "#565f75"; for (x = (g.tiles.length ? g.tiles[0].x : 0) % 30; x < W; x += 30) ctx.fillRect(x, 168, 4, 18);
      g.tiles.forEach(function (t) {
        var y = 128 + t.y;
        ctx.fillStyle = "#d9744a"; ctx.fillRect(t.x - 22, y, 44, 40);
        ctx.strokeStyle = "#8f4325"; ctx.lineWidth = 2; ctx.strokeRect(t.x - 22, y, 44, 40);
        if (t.cracked) { ctx.strokeStyle = "#1c0d07"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(t.x - 6, y); ctx.lineTo(t.x + 5, y + 13); ctx.lineTo(t.x - 4, y + 23); ctx.lineTo(t.x + 8, y + 40); ctx.stroke(); }
      });
      var drop = 40 + g.piston * 74;
      ctx.fillStyle = "#8b93a5"; ctx.fillRect(ZONE - 5, 0, 10, drop); ctx.fillStyle = "#43e0c8"; ctx.fillRect(ZONE - 20, drop, 40, 14);
      ctx.fillStyle = "#e8ecf5"; ctx.font = "700 16px system-ui,sans-serif"; ctx.textAlign = "left";
      ctx.fillText("Score " + g.score + "   Best " + Math.max(best(), g.score), 200, 26);
      ctx.fillText("Lives " + "\u25CF".repeat(g.lives), 200, 50);
      ctx.textAlign = "center"; ctx.font = "600 14px system-ui,sans-serif";
      ctx.fillText("Push the cracked tiles. Let the good ones pass.", W / 2, 220);
      ctx.fillText("Click, tap or Space. Esc closes.", W / 2, 242);
      if (!playing) {
        ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 70, W, 90); ctx.fillStyle = "#fff"; ctx.font = "800 24px system-ui,sans-serif";
        ctx.fillText(g.over ? "Game over: " + g.score : "Tile Sorter", W / 2, 112); ctx.font = "600 14px system-ui,sans-serif"; ctx.fillText("Push to " + (g.over ? "play again" : "start"), W / 2, 140);
      }
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (playing && !doc.hidden) { g.step(dt); if (g.over) { playing = false; endedAt = Date.now(); if (g.score > best()) best(g.score); } }
      draw();
    }
    function act() {
      if (playing) { g.push(); }
      else if (!g.over || Date.now() - endedAt > 600) { g = game(); playing = true; }   // a short pause, so a late press does not skip the score
    }
    function close() {
      cancelAnimationFrame(raf); playing = false;
      if (g && g.score > best()) best(g.score);
      if (dlg) { dlg.remove(); dlg = null; }
    }
    function open() {
      if (dlg) return;
      dlg = doc.createElement("dialog"); dlg.className = "arc-dlg"; dlg.setAttribute("aria-label", "Tile Sorter game");
      dlg.innerHTML = '<div class="arc-bar"><strong>Tile Sorter</strong><button type="button" class="arc-close">Close</button></div>' +
        '<canvas width="' + W + '" height="' + H + '"></canvas><button type="button" class="arc-push">Push</button>';
      doc.body.appendChild(dlg);
      ctx = dlg.querySelector("canvas").getContext("2d");
      g = game(); playing = false; last = 0;
      dlg.addEventListener("close", close);
      dlg.querySelector(".arc-close").addEventListener("click", function () { dlg.close(); });
      [dlg.querySelector("canvas"), dlg.querySelector(".arc-push")].forEach(function (el) {
        el.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); act(); });
      });
      dlg.addEventListener("keydown", function (e) {
        if ((e.code === "Space" || e.code === "Enter") && !e.target.classList.contains("arc-close")) { e.preventDefault(); if (!e.repeat) act(); }
      });
      dlg.showModal();
      dlg.querySelector(".arc-push").focus();
      raf = requestAnimationFrame(frame);
    }
    cab.addEventListener("click", open);

    return {
      open: open,
      destroy: function () { close(); global.removeEventListener("resize", place); global.removeEventListener("resize", fit); global.removeEventListener("scroll", fit); cab.remove(); style.remove(); }
    };
  }

  global.Arcade = { start: start, game: game };
})(typeof window === "object" ? window : this);
