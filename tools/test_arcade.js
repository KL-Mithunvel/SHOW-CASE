/* Checks the Tile Sorter rules. Run from the repo root: node tools/test_arcade.js */
const assert = require("assert");
const { game, ZONE } = require("../assets/js/arcade.js");
const put = (g, cracked, x = ZONE) => { g.tiles = [{ x, y: 0, cracked, out: false }]; g.gap = 1e9; g.cool = 0; };
let g = game();
put(g, true); g.push(); assert.strictEqual(g.score, 1); assert.strictEqual(g.lives, 3);
put(g, false); g.push(); assert.strictEqual(g.lives, 2, "pushing a good tile costs a life");
put(g, true, ZONE - 37); g.step(0.05); assert.strictEqual(g.lives, 1, "a cracked tile that gets through costs a life");
put(g, false, ZONE - 37); g.step(0.05); assert.strictEqual(g.lives, 1, "a good tile may pass");
put(g, true, ZONE + 100); g.push(); assert.strictEqual(g.score, 1, "nothing happens outside the zone");
put(g, false); g.push(); assert.ok(g.over); g.push(); assert.strictEqual(g.score, 1);
console.log("all Tile Sorter checks passed");
