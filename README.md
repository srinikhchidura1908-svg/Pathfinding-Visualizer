# Pathfinding-Visualizer
An interactive pathfinding visualizer using HTML5 Canvas and JavaScript, with BFS and DFS implemented in C++ and compiled to WebAssembly.

## Running the visualizer

Open index.html in a browser and choose BFS or DFS from the Algorithm menu. Select Run BFS for a shortest route or Run DFS to explore one branch at a time. DFS may find a longer path. Switching algorithms keeps walls and endpoints. JavaScript handles the canvas and input.
The compiled module is embedded
in wasm/pathfinding.js so the page also works offline.

## Rebuilding the searches on Windows

Install Emscripten (tested with 7.0.5) and activate the SDK. Set EMSDK to the SDK
directory if it is outside %LOCALAPPDATA%\emsdk. From the project folder run:

    .\build.cmd
    node --test

Commit the regenerated bundle with C++ changes. Reload the page after rebuilding.
