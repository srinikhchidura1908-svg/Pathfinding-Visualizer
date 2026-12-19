const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const source = fs.readFileSync(require.resolve("./playback.js"), "utf8");

function setup(path = [0, 2]) {
  const controls = {};
  let now = 0;
  const frames = new Set();
  const context = {
    board: {}, searchResult: null,
    search: () => ({ visited: [0, 1, 2], path, cost: path.length ? 1 : null }),
    document: {
      querySelector(selector) {
        return controls[selector] ??= {
          value: "1",
          addEventListener(name, handler) { this[name] = handler; }
        };
      }
    },
    renderBoard() {},
    performance: { now: () => now },
    requestAnimationFrame(fn) { frames.add(fn); return fn; },
    cancelAnimationFrame(fn) { frames.delete(fn); }
  };
  vm.runInNewContext(source, context);
  function tick(ms) {
    now += ms;
    for (const fn of [...frames]) {
      frames.delete(fn);
      fn(now);
    }
    return context.searchResult;
  }
  controls["#run"].click();
  return { controls, tick, frames };
}

test("visits precede the route and pause excludes elapsed time", () => {
  const { controls, tick, frames } = setup();
  assert.equal(tick(20).visited.length, 2);
  controls["#pause"].click();
  assert.equal(tick(500).visited.length, 2);
  controls["#pause"].click();
  controls["#speed"].value = "2";
  assert.equal(tick(5).path.length, 0);
  assert.equal(tick(55).path.length, 2);
  assert.equal(frames.size, 0);
  assert.match(controls["#result"].textContent, /1 step · Cost: 1 /);
});

test("restart and clear reject stale callbacks", () => {
  const { controls, tick, frames } = setup();
  const [old] = frames;
  controls["#run"].click();
  old(20);
  assert.equal(frames.size, 1);
  controls["#clear"].click();
  assert.equal(tick(100), null);
  assert.equal(controls.progress.value, 0);
});

test("instant mode finishes unreachable searches", () => {
  const { controls, tick, frames } = setup([]);
  controls["#speed"].value = "0";
  assert.equal(tick(16).visited.length, 3);
  assert.match(controls["#result"].textContent, /No path/);
  assert.equal(frames.size, 0);
});

test("switching to DFS cancels playback and updates the route label", () => {
  const { controls, tick, frames } = setup();
  tick(10);
  controls["#algorithm"].value = "dfs";
  controls["#algorithm"].change();
  assert.equal(frames.size, 0);
  assert.equal(tick(50), null);
  assert.equal(controls["#run"].textContent, "Run DFS");
  controls["#speed"].value = "0";
  controls["#run"].click();
  tick(16);
  assert.match(controls["#result"].textContent, /^DFS path/);
});
