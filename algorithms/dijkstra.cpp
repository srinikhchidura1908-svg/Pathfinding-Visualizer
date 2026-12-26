#include "weighted_search.h"

extern "C" int dijkstra(const int* costs, int rows, int cols, int start, int goal,
                        int* visited, int* path, int* pathLength) {
    return weightedSearch(costs, rows, cols, start, goal, visited, path, pathLength,
                          [](int) { return 0; });
}
