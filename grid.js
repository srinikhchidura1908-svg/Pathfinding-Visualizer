"use strict";

function createBoard(rows, columns) {
  const row = Math.floor(rows / 2);
  const inset = Math.floor(columns / 5);
  return {
    rows, columns,
    cells: Array.from({ length: rows }, () => Array(columns).fill("empty")),
    start: { row, col: inset },
    goal: { row, col: columns - 1 - inset }
  };
}

function drawGrid(canvas, board, result) {
  const { rows, columns, start, goal } = board;
  const ratio = window.devicePixelRatio || 1;
  const bounds = canvas.getBoundingClientRect();
  const pixelWidth = Math.round(bounds.width * ratio);
  const pixelHeight = Math.round(bounds.height * ratio);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d");
  const styles = getComputedStyle(canvas);
  const color = name => styles.getPropertyValue("--" + name).trim();
  const width = canvas.width / columns;
  const height = canvas.height / rows;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color("wall");
  board.cells.forEach((cells, row) => {
    cells.forEach((cell, col) => {
      if (cell === "wall") ctx.fillRect(col * width, row * height, width, height);
    });
  });

  if (result) {
    for (const layer of ["visited", "path"]) {
      ctx.fillStyle = color(layer);
      for (const { row, col } of result[layer]) {
        if (row === start.row && col === start.col) continue;
        if (row === goal.row && col === goal.col) continue;
        ctx.fillRect(col * width, row * height, width, height);
      }
    }
  }

  // Keep heavy terrain visible on top of visited and route colors.
  ctx.fillStyle = color("heavy");
  ctx.strokeStyle = color("cell");
  ctx.lineWidth = Math.max(1, width * 0.05);
  board.cells.forEach((cells, row) => {
    cells.forEach((cell, col) => {
      if (cell !== "heavy") return;
      const x = (col + 0.5) * width;
      const y = (row + 0.5) * height;
      const r = Math.min(width, height) * 0.32;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  });

  ctx.fillStyle = color("line");
  for (let col = 1; col < columns; col++) {
    ctx.fillRect(Math.round(col * width), 0, 1, canvas.height);
  }
  for (let row = 1; row < rows; row++) {
    ctx.fillRect(0, Math.round(row * height), canvas.width, 1);
  }

  function circle(cell, radius, fill) {
    ctx.beginPath();
    ctx.arc((cell.col + 0.5) * width, (cell.row + 0.5) * height,
      radius * Math.min(width, height), 0, 2 * Math.PI);
    ctx.fillStyle = color(fill);
    ctx.fill();
  }
  circle(start, 0.36, "start");
  circle(goal, 0.39, "goal");
  circle(goal, 0.26, "cell");
  circle(goal, 0.13, "goal");
}

// Keep logical coordinates independent of the canvas backing resolution.
const board = createBoard(17, 35);
const canvas = document.querySelector("canvas");
canvas.style.aspectRatio = board.columns + " / " + board.rows;
document.querySelector("#size").textContent = board.columns + " × " + board.rows;
const position = cell => "row " + (cell.row + 1) + ", column " + (cell.col + 1);
function renderBoard() {
  drawGrid(canvas, board, searchResult);
  document.querySelector("#description").textContent =
    "Start at " + position(board.start) + ". Goal at " + position(board.goal) + ".";
}
let searchResult = null;
new ResizeObserver(renderBoard).observe(canvas);
