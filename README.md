# Pathfinding-Visualizer
An interactive pathfinding visualizer using HTML5 Canvas and JavaScript, featuring BFS, DFS, Dijkstra and A* algorithms with performance comparisons.

## Running the visualizer

Open index.html in a browser and select Run BFS. JavaScript handles the canvas and input.
The C++ search in algorithms/bfs.cpp runs as WebAssembly. The compiled module is embedded
in wasm/pathfinding.js so the page also works offline.

## Rebuilding BFS on Windows

Install Emscripten (tested with 7.0.5) and activate the SDK. Set EMSDK to the SDK
directory if it is outside %LOCALAPPDATA%\emsdk. From the project folder run:

    .\build.cmd
    node --test bfs.test.js

Commit the regenerated bundle with C++ changes. Reload the page after rebuilding.
