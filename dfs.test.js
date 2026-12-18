const test = require("node:test");
const assert = require("node:assert/strict");
const { search, ready } = require("./search");
test.before(() => ready);

test("DFS backtracks out of a dead end and excludes it from the path", () => {
  const board = {
    cells: [["empty", "wall"], ["empty", "empty"]],
    start: { row: 1, col: 0 }, goal: { row: 1, col: 1 }
  };
  const { visited, path } = search(board, "dfs");
  assert.deepEqual(visited, [board.start, { row: 0, col: 0 }, board.goal]);
  assert.deepEqual(path, [board.start, board.goal]);
});

test("DFS can take a longer branch than BFS", () => {
  const board = {
    cells: [["empty", "empty"], ["empty", "empty"]],
    start: { row: 1, col: 0 }, goal: { row: 1, col: 1 }
  };
  assert.equal(search(board, "dfs").path.length, 4);
  assert.equal(search(board, "bfs").path.length, 2);
});

test("DFS and BFS agree on reachability across all 3x3 corner-to-corner layouts", () => {
  for (let mask = 0; mask < 128; mask++) {
    const cells = Array.from({ length: 3 }, () => Array(3).fill("empty"));
    for (let i = 1; i <= 7; i++) {
      if (mask & (1 << (i - 1))) cells[Math.floor(i / 3)][i % 3] = "wall";
    }
    const board = { cells, start: { row: 0, col: 0 }, goal: { row: 2, col: 2 } };
    const { visited, path } = search(board, "dfs");
    assert.equal(!!path.length, !!search(board, "bfs").path.length);
    const ids = list => new Set(list.map(p => p.row * 3 + p.col));
    assert.equal(ids(visited).size, visited.length);
    assert.equal(ids(path).size, path.length);
    for (const cell of [...visited, ...path]) assert.equal(cells[cell.row][cell.col], "empty");
    if (!path.length) continue;
    assert.deepEqual(path[0], board.start);
    assert.deepEqual(path.at(-1), board.goal);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      assert.equal(Math.abs(a.row - b.row) + Math.abs(a.col - b.col), 1);
    }
  }
});
