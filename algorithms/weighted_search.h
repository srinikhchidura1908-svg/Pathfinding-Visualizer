#pragma once
#include <algorithm>
#include <functional>
#include <limits>
#include <queue>
#include <tuple>
#include <vector>

// Each cell stores its entry cost. Zero marks an impassable wall.
template<class Heuristic>
int weightedSearch(const int* costs, int rows, int cols, int start, int goal,
                   int* visited, int* path, int* pathLength, Heuristic estimate) {
    // Prefer lower estimated remaining cost, then earlier discovery.
    using Entry = std::tuple<int, int, int, int>; // f, h, insertion order, cell
    std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> frontier;
    std::vector<int> distance(rows * cols, std::numeric_limits<int>::max());
    std::vector<int> parent(rows * cols, -1);
    const int dr[] = {-1, 0, 1, 0};
    const int dc[] = {0, 1, 0, -1};
    int order = 0;
    int count = 0;
    *pathLength = 0;
    distance[start] = 0;
    frontier.emplace(estimate(start), estimate(start), order++, start);

    while (!frontier.empty()) {
        const auto [priority, remaining, sequence, cell] = frontier.top();
        frontier.pop();
        const int cost = priority - remaining;
        if (cost != distance[cell]) continue;
        visited[count++] = cell;

        if (cell == goal) {
            int length = 0;
            for (int at = goal; at != -1; at = parent[at]) {
                path[length++] = at;
            }
            std::reverse(path, path + length);
            *pathLength = length;
            break;
        }

        for (int i = 0; i < 4; ++i) {
            const int row = cell / cols + dr[i];
            const int col = cell % cols + dc[i];
            if (row < 0 || row >= rows || col < 0 || col >= cols) continue;
            const int next = row * cols + col;
            if (costs[next] == 0) continue;
            const int candidate = cost + costs[next];
            if (candidate >= distance[next]) continue;
            distance[next] = candidate;
            parent[next] = cell;
            const int h = estimate(next);
            frontier.emplace(candidate + h, h, order++, next);
        }
    }
    return count;
}
