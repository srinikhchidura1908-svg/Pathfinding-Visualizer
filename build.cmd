@echo off
setlocal
cd /d "%~dp0"
if not defined EMSDK set "EMSDK=%LOCALAPPDATA%\emsdk"
if not exist "%EMSDK%\emsdk_env.bat" set "EMSDK=%LOCALAPPDATA%\Packages\OpenAI.Codex_2p2nqsd0c76g0\LocalCache\Local\emsdk"
call "%EMSDK%\emsdk_env.bat" || exit /b 1
if not exist wasm mkdir wasm
call em++ algorithms/bfs.cpp algorithms/dfs.cpp algorithms/dijkstra.cpp algorithms/astar.cpp -std=c++17 -O2 --no-entry ^
  -sSINGLE_FILE -sMODULARIZE -sEXPORT_NAME=createPathfinding ^
  -sWASM_ASYNC_COMPILATION=0 -sEXPORTED_FUNCTIONS=_bfs,_dfs,_dijkstra,_astar,_malloc,_free ^
  -sEXPORTED_RUNTIME_METHODS=HEAP32 -o wasm/pathfinding.js
exit /b %errorlevel%
