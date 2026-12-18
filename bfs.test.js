const test = require("node:test");
const assert = require("node:assert/strict");
const { search, ready } = require("./search");
test.before(() => ready);

function solve(lines) {
  const board = {};
  board.cells = lines.map((line, row) => [...line].map((symbol, col) => {
    if (symbol === "S") board.start = { row, col };
    if (symbol === "G") board.goal = { row, col };
    return symbol === "#" ? "wall" : "empty";
  }));
  const before = structuredClone(board);
  const { visited, path } = search(board, "bfs");
  assert.deepEqual(board, before);
  assert.equal(new Set(visited.map(c => c.row + "," + c.col)).size, visited.length);
  for (const cell of [...visited, ...path]) assert.equal(board.cells[cell.row][cell.col], "empty");
  if (path.length) {
    assert.deepEqual(path[0], board.start);
    assert.deepEqual(path.at(-1), board.goal);
    for (let i = 1; i < path.length; i++) {
      assert.equal(Math.abs(path[i].row - path[i-1].row) + Math.abs(path[i].col - path[i-1].col), 1);
    }
  }
  return { visited, path };
}

test("adjacent endpoints take one step", () => {
  assert.equal(solve(["SG"]).path.length, 2);
});
test("open board uses Manhattan distance", () => {
  assert.equal(solve(["S...", "....", "...G"]).path.length - 1, 5);
});
test("diagonal gap does not connect regions", () => {
  const result = solve(["S#", "#G"]);
  assert.deepEqual(result.path, []);
  assert.equal(result.visited.length, 1);
});
test("follows a narrow corridor", () => {
  assert.equal(solve(["S#G", ".#.", "..."]).path.length - 1, 6);
});
test("equal routes prefer up before down", () => {
  const { path } = solve(["...", "S#G", "..."]);
  assert.equal(path.length - 1, 4);
  assert.deepEqual(path[1], { row: 0, col: 0 });
});
