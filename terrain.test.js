const test = require("node:test");
const assert = require("node:assert/strict");
const { search, ready } = require("./search");
test.before(() => ready);

for (const algorithm of ["bfs", "dfs"]) {
  test(algorithm + " ignores weights during search and charges for entering heavy cells", () => {
    const board = {
      cells: [["empty", "empty", "empty"], ["empty", "empty", "empty"]],
      start: { row: 0, col: 0 }, goal: { row: 0, col: 2 }
    };
    const normal = search(board, algorithm);
    assert.equal(normal.cost, 2);
    board.cells[0][1] = "heavy";
    const weighted = search(board, algorithm);
    assert.deepEqual(weighted.path, normal.path);
    assert.deepEqual(weighted.visited, normal.visited);
    assert.equal(weighted.cost, 6);
    board.cells[0][1] = "wall";
    assert.equal(search(board, algorithm).cost, 4);
    board.cells[1][1] = "wall";
    assert.equal(search(board, algorithm).cost, null);
  });
}
