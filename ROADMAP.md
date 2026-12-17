# Pathfinding Visualizer roadmap

The first release lets someone draw a map, watch a search, then compare four algorithms on the same map. Use HTML5 Canvas and JavaScript for the interface and C++ compiled to WebAssembly for search algorithms. Keep search functions independent of rendering so they can be tested without a browser.

## Feature branches in merge order

| Branch | What to build | Ready to merge when |
| --- | --- | --- |
| feature/canvas-grid | Responsive canvas, grid model, start and goal markers, legend | Resizing preserves the board and cell positions |
| feature/board-editor | Draw and erase walls, drag endpoints, reset board | Mouse and touch work. Endpoints stay distinct and clear of walls |
| feature/bfs | Four-way neighbors, path reconstruction, BFS and a Run button | An open board returns a shortest path. A blocked goal shows No path |
| feature/search-playback | Animate visits then the path, pause, resume, speed, clear search | Clearing cancels playback and preserves the map. A new run never replays stale steps |
| feature/dfs | Algorithm selector and iterative DFS | DFS visits each reachable cell at most once and returns a valid route when possible |
| feature/weighted-terrain | Paint and erase heavy cells, show costs in the legend | Terrain survives clear search. BFS and DFS explain that they ignore weights when choosing a route |
| feature/dijkstra | Priority queue and minimum-cost search | A longer cheap detour wins over a short expensive crossing |
| feature/astar | A* with Manhattan distance | Route cost matches Dijkstra on open, weighted and obstructed fixtures |
| feature/comparison | Run all four on a board snapshot and display results | Results show reachability, visited count, steps, cost and search time. Editing invalidates old results |
| feature/accessibility | Keyboard editing, accessible status, reduced motion, small-screen controls | A keyboard user can edit, run and clear. Controls fit a phone screen |
| docs/usage | Launch steps, controls, algorithm guarantees, screenshots and test instructions | A fresh checkout can be run and tested using the README |

## Shared rules

- Move up, right, down, left without diagonals. Use a consistent tie order for repeatable playback.
- Entering a normal cell costs 1 and heavy terrain costs 5. The start costs zero. Walls are impassable.
- Each search returns ordered unique visits and a path including both endpoints. An empty path means unreachable. Steps count edges. Compute displayed cost from the same terrain for every algorithm.
- Count visits when expanding a cell. Measure search time with performance.now() excluding rendering and playback. Use the median of repeated runs and label timings as browser-dependent.
- Add tests alongside each algorithm. Cover adjacent endpoints, an unreachable goal, a narrow corridor and equal-cost alternatives. Add weighted detours once terrain exists.

## Git workflow

1. Start each branch from updated main after the preceding feature merges. Create only the branch currently in use.
2. Keep each commit focused and runnable. Include related tests in the same change. Example commit message — "Find shortest routes on an unweighted grid".
3. Check the diff, run tests and record a manual browser check in the pull request. Keep unrelated cleanup separate.
4. Squash work-in-progress commits into one descriptive commit per feature on main. Delete merged branches. Avoid rewriting shared history.

## Later ideas

Maze generation, saved maps and side-by-side playback can follow the first release.
