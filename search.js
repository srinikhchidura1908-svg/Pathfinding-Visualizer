"use strict";

// The browser loads the generated bundle first. Node tests use the same build.
let engine;
const ready = (typeof module === "undefined"
  ? createPathfinding()
  : require("./wasm/pathfinding.js")()).then(instance => { engine = instance; });

const entryCost = cell => cell === "wall" ? 0 : cell === "heavy" ? 5 : 1;

function search({ cells, start, goal }, algorithm, benchmark = false) {
  const rows = cells.length;
  const cols = cells[0].length;
  const size = rows * cols;
  const index = cell => cell.row * cols + cell.col;
  const point = id => ({ row: Math.floor(id / cols), col: id % cols });

  // One allocation for terrain, visits, path, and the path length (32-bit ints).
  const bytes = size * Int32Array.BYTES_PER_ELEMENT;
  const terrain = engine._malloc(3 * bytes + 4);
  if (!terrain) throw new Error("Cannot allocate search buffers");
  try {
    const visits = terrain + bytes;
    const path = visits + bytes;
    const length = path + bytes;
    const heap = engine.HEAP32;
    // BFS and DFS take a wall mask. Dijkstra and A* take positive costs and zero for walls.
    const encode = ["dijkstra", "astar"].includes(algorithm) ? entryCost : cell => Number(cell === "wall");
    heap.set(cells.flat().map(encode), terrain / 4);
    const execute = { bfs: engine._bfs, dfs: engine._dfs, dijkstra: engine._dijkstra, astar: engine._astar }[algorithm];
    const run = () => execute(terrain, rows, cols, index(start), index(goal),
      visits, path, length);
    const count = run();
    let milliseconds;
    if (benchmark) {
      // Batch calls to reduce timer rounding. Exclude conversion and rendering.
      const samples = [];
      for (let sample = 0; sample < 7; sample++) {
        const begin = performance.now();
        for (let i = 0; i < 25; i++) run();
        samples.push((performance.now() - begin) / 25);
      }
      milliseconds = samples.sort((a, b) => a - b)[3];
    }
    const read = (ptr, n) => Array.from(heap.subarray(ptr / 4, ptr / 4 + n), point);
    const route = read(path, heap[length / 4]);
    // Charge only for entering cells, never for the starting cell.
    const cost = route.length ? route.slice(1).reduce((sum, { row, col }) =>
      sum + entryCost(cells[row][col]), 0) : null;
    if (benchmark) {
      return { visited: count, reachable: route.length > 0,
        steps: route.length ? route.length - 1 : null, cost, milliseconds };
    }
    return { visited: read(visits, count), path: route, cost };
  } finally {
    engine._free(terrain);
  }
}

if (typeof module !== "undefined") {
  module.exports = { search, ready };
} else {
  ready.then(() => {
    document.querySelector("#run").disabled = false;
    document.querySelector("#compare").disabled = false;
  }).catch(error => {
    document.querySelector("#result").textContent = "Search could not load. Reload the page to retry.";
    console.error(error);
  });
}
