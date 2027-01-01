/* Pi Day (14 March): the digits of pi drift up the margins, and a pi sits in the corner. */
Scenes.register("piday", function (env) {
  "use strict";
  var PI = "3.14159265358979323846264338327950288419716939937510", next = 0, wait = 0.3, digits = [];
  function add(y) {
    var side = next % 2;
    digits.push({ x: env.W * (side ? env.rnd(0.82, 0.97) : env.rnd(0.03, 0.18)), y: y, t: PI[next % PI.length], v: env.rnd(22, 38), s: env.rnd(15, 28) });
    next++;
  }
  return {
    still: function () { for (var i = 0; i < 8; i++) add(env.H * (0.2 + i * 0.08)); },
    update: function (dt) {
      wait -= dt * Math.min(3, env.speed);
      if (wait <= 0) { add(env.H + 20); wait = 0.8; }
      digits.forEach(function (d) { d.y -= d.v * dt; });
      digits = digits.filter(function (d) { return d.y > -30; });
    },
    draw: function (ctx) {
      ctx.textAlign = "center"; ctx.fillStyle = env.dark ? "#43e0c8" : "#0b7a6f";
      digits.forEach(function (d) { ctx.globalAlpha = 0.65; ctx.font = "700 " + d.s.toFixed(0) + "px ui-monospace,monospace"; ctx.fillText(d.t, d.x, d.y); });
      ctx.globalAlpha = 0.9; ctx.font = "800 " + (env.mobile ? 44 : 72) + "px Georgia,serif"; ctx.fillText("\u03c0", env.W - (env.mobile ? 110 : 170), env.H - 16);
      ctx.globalAlpha = 1;
    }
  };
});
