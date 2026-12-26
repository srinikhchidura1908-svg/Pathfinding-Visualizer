"use strict";

const compareButton = document.querySelector("#compare");
const comparison = document.querySelector("#comparison");

function hideComparison() {
  comparison.hidden = true;
  compareButton.textContent = "Compare all";
  compareButton.setAttribute("aria-expanded", "false");
}

compareButton.addEventListener("click", () => {
  if (!comparison.hidden) return hideComparison();
  const snapshot = structuredClone(board);
  const body = comparison.querySelector("tbody");
  body.replaceChildren();
  for (const id of ["bfs", "dfs", "dijkstra", "astar"]) {
    const result = search(snapshot, id, true);
    const row = body.insertRow();
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = algorithms[id].name;
    row.append(label);
    const time = result.milliseconds < 0.001 ? "<0.001" : result.milliseconds.toFixed(3);
    for (const value of [result.reachable ? "Found" : "No path", result.visited,
      result.steps ?? "—", result.cost ?? "—", time]) {
      row.insertCell().textContent = value;
    }
  }
  comparison.hidden = false;
  comparison.scrollIntoView({ block: "nearest" });
  compareButton.textContent = "Hide results";
  compareButton.setAttribute("aria-expanded", "true");
});
