const test = require("node:test");
const assert = require("node:assert/strict");
const { search, ready } = require("./search");
test.before(() => ready);

for (const id of ["bfs", "dfs", "dijkstra", "astar"]) {
  test(id + " comparison matches playback and preserves the board", () => {
    const board = {
      cells: [["empty", "heavy", "empty"], ["empty", "empty", "empty"]],
      start: { row: 0, col: 0 }, goal: { row: 0, col: 2 }
    };
    for (const terrain of ["heavy", "wall"]) {
      board.cells[0][1] = terrain;
      board.cells[1][1] = terrain === "wall" ? "wall" : "empty";
      const before = structuredClone(board);
      const actual = search(board, id, true);
      const result = search(board, id);
      assert.deepEqual(board, before);
      assert.equal(actual.visited, result.visited.length);
      assert.equal(actual.reachable, result.path.length > 0);
      assert.equal(actual.steps, actual.reachable ? result.path.length - 1 : null);
      assert.equal(actual.cost, result.cost);
      assert.ok(Number.isFinite(actual.milliseconds) && actual.milliseconds >= 0);
    }
  });
}
