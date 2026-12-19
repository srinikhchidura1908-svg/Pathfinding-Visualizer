"use strict";

const statusLine = document.querySelector("#result");
const pauseButton = document.querySelector("#pause");
const clearButton = document.querySelector("#clear");
const speed = document.querySelector("#speed");
const progress = document.querySelector("progress");
const algorithm = document.querySelector("#algorithm");
const runButton = document.querySelector("#run");
const pathLabel = document.querySelector("#path-label");
let playback = null;

function stopPlayback() {
  if (playback) cancelAnimationFrame(playback.frame);
  playback = null;
  pauseButton.disabled = true;
  pauseButton.textContent = "Pause";
}

function clearResult() {
  stopPlayback();
  searchResult = null;
  clearButton.disabled = true;
  progress.value = 0;
  const isDFS = algorithm.value === "dfs";
  runButton.textContent = isDFS ? "Run DFS" : "Run BFS";
  pathLabel.textContent = isDFS ? "DFS path" : "Fewest steps";
  statusLine.textContent = isDFS
    ? "Depth-first search follows one branch at a time. Its route may be longer."
    : "Breadth-first search finds a route with the fewest steps.";
}

function scheduleFrame(run) {
  run.frame = requestAnimationFrame(now => {
    if (run !== playback || run.paused) return;
    const elapsed = Math.min(100, now - run.last);
    run.last = now;
    const rate = Number(speed.value);
    run.time = rate ? run.time + elapsed * rate : Infinity;

    const { visited, path } = run.result;
    const visits = Math.min(visited.length, Math.floor(run.time / 10));
    const pathTime = Math.max(0, run.time - visited.length * 10);
    const steps = Math.min(path.length, Math.floor(pathTime / 55));
    searchResult = { visited: visited.slice(0, visits), path: path.slice(0, steps) };
    progress.value = visits + steps;
    renderBoard();

    if (visits === visited.length && steps === path.length) {
      stopPlayback();
      const distance = path.length - 1;
      const summary = distance < 0 ? "No path" :
        pathLabel.textContent + ": " + distance + (distance === 1 ? " step" : " steps");
      statusLine.textContent = summary + (distance < 0 ? "" : " · Cost: " + run.result.cost) + " · Visited: " + visits;
      return;
    }
    const phase = visits < visited.length ? "Exploring cells…" : "Tracing path…";
    if (statusLine.textContent !== phase) statusLine.textContent = phase;
    scheduleFrame(run);
  });
}

runButton.addEventListener("click", () => {
  clearResult();
  renderBoard();
  const result = search(board, algorithm.value);
  progress.max = result.visited.length + result.path.length;
  playback = { result, time: 0, last: performance.now(), paused: false };
  pauseButton.disabled = false;
  clearButton.disabled = false;
  statusLine.textContent = "Exploring cells…";
  scheduleFrame(playback);
});

pauseButton.addEventListener("click", () => {
  if (!playback) return;
  playback.paused = !playback.paused;
  if (playback.paused) {
    cancelAnimationFrame(playback.frame);
    pauseButton.textContent = "Resume";
    statusLine.textContent = "Paused";
  } else {
    pauseButton.textContent = "Pause";
    playback.last = performance.now();
    scheduleFrame(playback);
  }
});

algorithm.addEventListener("change", () => {
  clearResult();
  renderBoard();
});

clearButton.addEventListener("click", () => {
  clearResult();
  renderBoard();
});

clearResult();
