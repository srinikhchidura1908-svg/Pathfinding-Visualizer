const test = require("node:test");
const assert = require("node:assert/strict");
const { search, ready } = require("./search");
test.before(() => ready);

test("a four-step detour costs less than two steps through heavy terrain", () => {
  const board = {
    cells: [["empty", "heavy", "empty"], ["empty", "empty", "empty"]],
    start: { row: 0, col: 0 }, goal: { row: 0, col: 2 }
  };
  assert.equal(search(board, "bfs").cost, 6);
  const result = search(board, "dijkstra");
  assert.equal(result.cost, 4);
  assert.equal(result.path.length, 5);
  board.cells[1][1] = "wall";
  assert.equal(search(board, "dijkstra").cost, 6);
  board.cells[0][1] = "wall";
  assert.equal(search(board, "dijkstra").cost, null);
});

test("uniform costs preserve BFS tie order", () => {
  const board = {
    cells: Array.from({ length: 3 }, () => Array(3).fill("empty")),
    start: { row: 1, col: 1 }, goal: { row: 0, col: 2 }
  };
  assert.deepEqual(search(board, "dijkstra"), search(board, "bfs"));
});

// Exhaustive relaxation on nine cells gives an independent cost reference.
function reference(costs) {
  const distance = Array(9).fill(Infinity);
  distance[0] = 0;
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < 9; i++) {
      for (const j of [i - 3, i + 3, i - 1, i + 1]) {
        if (j < 0 || j >= 9 || Math.abs(i % 3 - j % 3) > 1) continue;
        distance[j] = Math.min(distance[j], distance[i] + costs[j]);
      }
    }
  }
  return Number.isFinite(distance[8]) ? distance[8] : null;
}

test("minimum costs and valid routes on every 3x3 terrain layout with fixed corners", () => {
  for (let mask = 0; mask < 3 ** 7; mask++) {
    const terrain = Array(9).fill("empty");
    let code = mask;
    for (let i = 1; i <= 7; i++) {
      terrain[i] = ["empty", "heavy", "wall"][code % 3];
      code = Math.floor(code / 3);
    }
    const board = {
      cells: [terrain.slice(0, 3), terrain.slice(3, 6), terrain.slice(6)],
      start: { row: 0, col: 0 }, goal: { row: 2, col: 2 }
    };
    const costs = terrain.map(cell => ({ empty: 1, heavy: 5, wall: Infinity })[cell]);
    const { cost, path, visited } = search(board, "dijkstra");
    assert.equal(cost, reference(costs), "layout " + mask);
    const ids = visited.map(p => p.row * 3 + p.col);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every(id => Number.isFinite(costs[id])));
    if (cost === null) {
      assert.deepEqual(path, []);
      continue;
    }
    assert.deepEqual(path[0], board.start);
    assert.deepEqual(path.at(-1), board.goal);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      assert.equal(Math.abs(a.row - b.row) + Math.abs(a.col - b.col), 1);
    }
  }
});
