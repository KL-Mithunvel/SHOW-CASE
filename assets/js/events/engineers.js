/* Engineers' Day (15 September): a small gear train turns in the bottom right corner. Click it to spin it faster. */
Scenes.register("engineers", function (env) {
  "use strict";
  var angle = 0, rush = 0;
  function gear(ctx, x, y, teeth, a, color) {
    var r = teeth * 2.6, i, k;
    ctx.fillStyle = color; ctx.strokeStyle = "rgba(20,20,30,.6)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i < teeth * 4; i++) { k = a + i * Math.PI / (teeth * 2); var rr = i % 4 < 2 ? r + 4 : r - 3; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(k) * rr, y + Math.sin(k) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(20,20,30,.55)"; ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, 7); ctx.fill();
    for (i = 0; i < 4; i++) { k = a + i * Math.PI / 2; ctx.beginPath(); ctx.arc(x + Math.cos(k) * r * 0.55, y + Math.sin(k) * r * 0.55, r * 0.13, 0, 7); ctx.fill(); }
  }
  function cx() { return env.W - (env.mobile ? 110 : 190); }
  return {
    click: function (x, y) { if (Math.abs(x - cx()) < 110 && y > env.H - 110) rush = 3; },
    update: function (dt) { rush = Math.max(0, rush - dt); angle += dt * (0.6 + rush * 2); },
    draw: function (ctx) {
      var x = cx(), y = env.H - 40;   // meshing gears turn opposite ways, at speeds set by their tooth counts
      gear(ctx, x, y, 14, angle, "#d9a23a");
      gear(ctx, x + 60.5, y + 6, 9, -angle * 14 / 9 + 0.17, "#8b93a5");
      gear(ctx, x - 52, y + 14, 6, -angle * 14 / 6, "#c8603a");
      ctx.font = "800 13px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = env.dark ? "#ffd23f" : "#8a5a10"; ctx.fillText("Happy Engineers' Day", x, env.H - 88);
    }
  };
});
