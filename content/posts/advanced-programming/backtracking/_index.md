+++
title = "Backtracking"
date = "2026-11-27T16:00:00+01:00"
description = "Assignment on recursion and backtracking: find a way through a 6×6 maze. First the assignment version that stops at the first solution, then an extension that finds every solution. Both have a step-by-step visualization."
summary = "Assignment on recursion and backtracking: find a way through a 6×6 maze. First the assignment version that stops at the first solution, then an extension that finds every solution. Both have a step-by-step visualization."
weight = 3
+++

*Backtracking.* The assignment was to find a way through a maze with a recursive **backtracking** algorithm: try a direction, and if it leads to a dead end, go back and try the next one. The maze is a 6×6 grid of `1` (open) and `0` (wall), from the top-left to the bottom-right corner.

1. **The assignment version**: an `int[][] path` that remembers the route, the directions in the order down, right, up, left, and a stop at the first solution.
2. **Extension, all solutions**: the maze as a graph of `MazeNode` objects, and a solver that keeps going after the first solution and finds all of them.

Code: [`src/main/java/app`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/tree/main/src/main/java/app) in my [AdvancedPrograming-backtracking repository](https://github.com/Freddyboi123/AdvancedPrograming-backtracking).
