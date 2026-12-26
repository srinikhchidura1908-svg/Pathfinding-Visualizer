"use strict";

let stroke = null;

function cellAt(event) {
  const rect = canvas.getBoundingClientRect();
  const col = Math.floor((event.clientX - rect.left) * board.columns / rect.width);
  const row = Math.floor((event.clientY - rect.top) * board.rows / rect.height);
  if (row >= 0 && row < board.rows && col >= 0 && col < board.columns) {
    return { row, col };
  }
  return null;
}

function sameCell(a, b) {
  return a && b && a.row === b.row && a.col === b.col;
}

function markerAt(cell) {
  return ["start", "goal"].find(name => sameCell(board[name], cell));
}

// Fill skipped cells when the pointer moves faster than the event rate.
function paintLine(from, to, terrain) {
  const dx = to.col - from.col;
  const dy = to.row - from.row;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const col = Math.round(from.col + dx * i / steps);
    const row = Math.round(from.row + dy * i / steps);
    if (!markerAt({ row, col })) board.cells[row][col] = terrain;
  }
}

function extendStroke(cell) {
  if (sameCell(cell, stroke.last)) return;
  if (cell) {
    if (stroke.marker) {
      if (!markerAt(cell) && board.cells[cell.row][cell.col] === "empty") {
        invalidateBoardResults();
        board[stroke.marker] = cell;
      }
    } else {
      invalidateBoardResults();
      paintLine(stroke.last || cell, cell, stroke.terrain);
    }
    renderBoard();
  }
  stroke.last = cell;
}

canvas.addEventListener("pointerdown", event => {
  if (stroke || event.button !== 0 || !event.isPrimary) return;
  const cell = cellAt(event);
  if (!cell) return;
  const brush = document.querySelector("#brush").value;
  canvas.setPointerCapture(event.pointerId);
  stroke = {
    id: event.pointerId,
    marker: markerAt(cell),
    terrain: board.cells[cell.row][cell.col] === brush ? "empty" : brush
  };
  extendStroke(cell);
});

canvas.addEventListener("pointermove", event => {
  const cell = cellAt(event);
  if (stroke?.id === event.pointerId) extendStroke(cell);
  canvas.style.cursor = stroke?.marker ? "grabbing" : markerAt(cell) ? "grab" : "crosshair";
});

canvas.addEventListener("pointerup", event => {
  if (stroke?.id === event.pointerId) {
    extendStroke(cellAt(event));
    stroke = null;
  }
});

for (const type of ["pointercancel", "lostpointercapture"]) {
  canvas.addEventListener(type, event => {
    if (stroke?.id === event.pointerId) stroke = null;
    canvas.style.cursor = "crosshair";
  });
}

document.querySelector("#reset").addEventListener("click", () => {
  stroke = null;
  invalidateBoardResults();
  Object.assign(board, createBoard(board.rows, board.columns));
  renderBoard();
});

function invalidateBoardResults() {
  clearResult();
  if (!comparison.hidden) hideComparison();
}
