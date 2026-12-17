"use strict";

function bfs({ cells, start, goal }) {
  const visited = [];
  const queue = [start];
  const parents = cells.map(row => new Array(row.length));
  parents[start.row][start.col] = null;
  const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    visited.push(current);
    if (current.row === goal.row && current.col === goal.col) {
      const path = [];
      for (let cell = current; cell; cell = parents[cell.row][cell.col]) {
        path.push(cell);
      }
      return { visited, path: path.reverse() };
    }

    for (const [dr, dc] of directions) {
      const row = current.row + dr;
      const col = current.col + dc;
      if (cells[row]?.[col] === undefined || cells[row][col] === "wall") continue;
      // Record discovery on enqueue so each cell enters the queue once.
      if (parents[row][col] !== undefined) continue;
      parents[row][col] = current;
      queue.push({ row, col });
    }
  }
  return { visited, path: [] };
}

if (typeof module !== "undefined") module.exports = bfs;
