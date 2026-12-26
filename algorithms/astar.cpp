#include "weighted_search.h"
#include <cstdlib>

extern "C" int astar(const int* costs, int rows, int cols, int start, int goal,
                        int* visited, int* path, int* pathLength) {
    // Four-way moves cost at least one, so Manhattan distance is a lower bound.
    const auto manhattan = [cols, goal](int cell) {
        return std::abs(cell / cols - goal / cols) + std::abs(cell % cols - goal % cols);
    };
    return weightedSearch(costs, rows, cols, start, goal, visited, path, pathLength, manhattan);
}
