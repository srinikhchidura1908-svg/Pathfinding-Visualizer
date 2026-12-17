#include <algorithm>
#include <queue>
#include <vector>

// Cells use row-major indices. The caller provides room for one entry per
// cell in each output buffer. A zero path length means the goal is unreachable.
extern "C" int bfs(const int* walls, int rows, int cols, int start, int goal,
                   int* visited, int* path, int* pathLength) {
    std::vector<int> parent(rows * cols, -1);
    std::queue<int> frontier;
    frontier.push(start);
    parent[start] = start;
    int count = 0;
    *pathLength = 0;

    const int dr[] = {-1, 0, 1, 0};
    const int dc[] = {0, 1, 0, -1};
    while (!frontier.empty()) {
        int current = frontier.front();
        frontier.pop();
        visited[count++] = current;

        if (current == goal) {
            int length = 0;
            for (int cell = goal; cell != start; cell = parent[cell]) {
                path[length++] = cell;
            }
            path[length++] = start;
            std::reverse(path, path + length);
            *pathLength = length;
            break;
        }

        for (int i = 0; i < 4; ++i) {
            int row = current / cols + dr[i];
            int col = current % cols + dc[i];
            if (row < 0 || row >= rows || col < 0 || col >= cols) continue;

            int next = row * cols + col;
            if (walls[next] || parent[next] != -1) continue;
            // Mark on discovery so each cell enters the queue only once.
            parent[next] = current;
            frontier.push(next);
        }
    }
    return count;
}
