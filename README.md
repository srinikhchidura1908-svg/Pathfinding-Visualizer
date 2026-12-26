# Pathfinding-Visualizer
An interactive pathfinding visualizer using HTML5 Canvas and JavaScript, with BFS, DFS, Dijkstra and A* implemented in C++ and compiled to WebAssembly.

## Running the visualizer

Open index.html in a browser and choose BFS, DFS, Dijkstra or A* from the Algorithm menu. BFS minimizes steps. DFS explores one branch at a time. Dijkstra and A* minimize total cost. A* estimates remaining steps using Manhattan distance. DFS may find a longer path. Switching algorithms keeps walls and endpoints. JavaScript handles the canvas and input.
The compiled module is embedded
in wasm/pathfinding.js so the page also works offline.

Try painting three heavy cells across the middle of the direct route on the default board. BFS takes 20 steps at cost 32. Dijkstra takes 22 steps at cost 22 by going around them. Entering normal cells costs 1 and heavy cells costs 5. The starting cell is free.

## Rebuilding the searches on Windows

Install Emscripten (tested with 7.0.5) and activate the SDK. Set EMSDK to the SDK
directory if it is outside %LOCALAPPDATA%\emsdk. From the project folder run:

    .\build.cmd
    node --test

Commit the regenerated bundle with C++ changes. Reload the page after rebuilding.

## Comparing searches

Select Compare all to run all four algorithms on a snapshot of the current board. The table shows reachability, expanded cells, steps, route cost and time. Edits invalidate the results. The browser measures seven batches of 25 WebAssembly calls after a warm-up and reports the median per-call time. The measurement excludes board conversion, drawing and animation. Timing varies with browser and device.
