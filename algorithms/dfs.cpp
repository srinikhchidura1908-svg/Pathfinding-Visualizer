#include <stack>
#include <vector>

// Each frame remembers where to resume when a deeper branch ends.
struct Frame {
    int cell;
    int direction;
};

extern "C" int dfs(const int* walls, int rows, int cols, int start, int goal,
                   int* visited, int* path, int* pathLength) {
    const int dr[] = {-1, 0, 1, 0};
    const int dc[] = {0, 1, 0, -1};
    std::vector<bool> seen(rows * cols, false);
    std::stack<Frame> branch;
    branch.push({start, 0});
    seen[start] = true;
    int count = 0;
    *pathLength = 0;

    while (!branch.empty()) {
        Frame& current = branch.top();
        if (current.direction == 0) visited[count++] = current.cell;
        if (current.cell == goal) {
            // The active stack is the route, with the goal on top.
            *pathLength = static_cast<int>(branch.size());
            for (int i = *pathLength - 1; i >= 0; --i) {
                path[i] = branch.top().cell;
                branch.pop();
            }
            break;
        }
        if (current.direction == 4) {
            branch.pop();
            continue;
        }

        const int i = current.direction++;
        const int row = current.cell / cols + dr[i];
        const int col = current.cell % cols + dc[i];
        if (row < 0 || row >= rows || col < 0 || col >= cols) continue;
        const int next = row * cols + col;
        if (walls[next] || seen[next]) continue;
        seen[next] = true;
        branch.push({next, 0});
    }
    return count;
}
