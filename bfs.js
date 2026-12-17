"use strict";

// The browser loads the generated bundle first. Node tests use the same build.
let engine;
const ready = (typeof module === "undefined"
  ? createPathfinding()
  : require("./wasm/pathfinding.js")()).then(instance => { engine = instance; });

function bfs({ cells, start, goal }) {
  const rows = cells.length;
  const cols = cells[0].length;
  const size = rows * cols;
  const index = cell => cell.row * cols + cell.col;
  const point = id => ({ row: Math.floor(id / cols), col: id % cols });

  // One allocation for walls, visits, path, and the path length (32-bit ints).
  const bytes = size * Int32Array.BYTES_PER_ELEMENT;
  const walls = engine._malloc(3 * bytes + 4);
  if (!walls) throw new Error("Cannot allocate search buffers");
  try {
    const visits = walls + bytes;
    const path = visits + bytes;
    const length = path + bytes;
    const heap = engine.HEAP32;
    heap.set(cells.flat().map(cell => Number(cell === "wall")), walls / 4);
    const count = engine._bfs(walls, rows, cols, index(start), index(goal),
      visits, path, length);
    const read = (ptr, n) => Array.from(heap.subarray(ptr / 4, ptr / 4 + n), point);
    return { visited: read(visits, count), path: read(path, heap[length / 4]) };
  } finally {
    engine._free(walls);
  }
}

if (typeof module !== "undefined") {
  module.exports = { bfs, ready };
} else {
  ready.then(() => {
    document.querySelector("#run").disabled = false;
  }).catch(error => {
    document.querySelector("#result").textContent = "BFS could not load. Reload the page to retry.";
    console.error(error);
  });
}
