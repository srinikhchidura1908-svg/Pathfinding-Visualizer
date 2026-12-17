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

function drawGrid(canvas, board) {
  const { rows, columns, start, goal } = board;
  const ratio = window.devicePixelRatio || 1;
  const bounds = canvas.getBoundingClientRect();
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const ctx = canvas.getContext("2d");
  const styles = getComputedStyle(canvas);
  const color = name => styles.getPropertyValue("--" + name).trim();
  const width = canvas.width / columns;
  const height = canvas.height / rows;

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
document.querySelector("#description").textContent =
  "Start at " + position(board.start) + ". Goal at " + position(board.goal) + ".";
new ResizeObserver(() => drawGrid(canvas, board)).observe(canvas);
