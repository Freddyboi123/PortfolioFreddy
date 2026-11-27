+++
title = "Backtracking: the first way through a maze"
date = "2026-11-27T16:00:00+01:00"
draft = false
description = "How I solved a 6×6 maze with recursive backtracking in Java, using an int[][] path both to remember the route and to print it, and a call-stack trace that shows every step."
summary = "How I solved a 6×6 maze with recursive backtracking in Java, using an int[][] path both to remember the route and to print it, and a call-stack trace that shows every step."
tags = ["AP", "Backtracking", "Recursion", "Maze", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 7
weight = 1
+++

{{< algorithm-demo name="backtracking" title="Interactive backtracking visualization" caption="Try it: press Play, or step with ← →. Before step 1, click cells to add or remove walls." >}}

This is part 1 of the assignment [**Backtracking**]({{< relref "posts/advanced-programming/backtracking/_index.md" >}}). Part 2 is [finding all solutions]({{< relref "all-solutions.md" >}}).

**Code:** [`MazeExercise.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/mainTask/MazeExercise.java) in my [AdvancedPrograming-backtracking repository](https://github.com/Freddyboi123/AdvancedPrograming-backtracking).

## The task

Find a way from the top-left to the bottom-right corner of a maze with a recursive `solveMaze` method:

- The maze is an `int[][]` where `1` is open and `0` is a wall
- Use an `int[][] path` to remember which cells are on the current route
- Try the directions in the order **down, right, up, left**
- If a direction doesn't lead anywhere, undo the step and try the next one (backtrack)

## How the code is organised

```text
app/
├── Main.java               runs part 1 (this post) and part 2
├── mainTask/
│   └── MazeExercise.java   the assignment version: int[][] path, first solution
├── WithObjects/            part 2: the maze as a graph, all solutions
│   ├── Maze.java
│   ├── MazeNode.java
│   └── Solver.java
└── SolutionPrinter.java    prints the solutions from part 2
```

## The maze

[`MazeExercise.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/mainTask/MazeExercise.java#L21-L28)

```java
int[][] maze = {
        {1, 0, 1, 1, 1, 0},
        {1, 1, 1, 0, 1, 0},
        {0, 0, 1, 0, 1, 1},
        {0, 1, 1, 1, 0, 1},
        {0, 1, 0, 0, 0, 1},
        {0, 1, 1, 1, 1, 1}
};
```

There are two routes from (0,0) to (5,5). Both go through (1,2). From there, one route goes **down** through the middle and the bottom row. The other goes **up** and around the right side. There is also a dead end at (3,3).

## Step 1: The directions as data

Instead of four almost identical `if` blocks, the four directions are stored as row and column offsets in the required order. The loop in `solveMaze` then just goes through the array:

[`MazeExercise.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/mainTask/MazeExercise.java#L13-L15)

```java
// down, right, up, left
static final int[][] DIRECTIONS = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};
static final String[] DIRECTION_NAMES = {"down", "right", "up", "left"};
```

## Step 2: The recursive method

Each call answers one question: *"Is there a way to the goal from this cell?"* It checks if the cell can be used, marks it, and then asks the same question for each of the four neighbours.

[`MazeExercise.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/mainTask/MazeExercise.java#L52-L95)

```java
public static boolean solveMaze(int[][] maze, int row, int col, int[][] path, int step, int depth) {
    // 1. outside the maze?
    if (row < 0 || row >= maze.length || col < 0 || col >= maze[0].length) {
        return false;
    }
    // 2. wall?
    if (maze[row][col] != 1) {
        return false;
    }
    // 3. already part of the current path?
    if (path[row][col] != 0) {
        return false;
    }

    // 4. mark the cell as part of the path
    path[row][col] = step;

    // 5. goal reached?
    if (row == maze.length - 1 && col == maze[0].length - 1) {
        return true;
    }

    // 6. try the four directions one at a time
    for (int i = 0; i < DIRECTIONS.length; i++) {
        int nextRow = row + DIRECTIONS[i][0];
        int nextCol = col + DIRECTIONS[i][1];
        if (solveMaze(maze, nextRow, nextCol, path, step + 1, depth + 1)) {
            return true;
        }
    }

    // 7. no direction worked: backtrack and remove the cell from the path
    path[row][col] = 0;
    return false;
}
```

(The real method also prints a trace line at each step. I've left those lines out here, and the output is shown below.)

| Technique | Where | Why |
|---|---|---|
| **Base cases first** | checks 1–3 | A call can be made with *any* neighbour, including one outside the grid. Checking at the start of the call means the caller doesn't have to. The bounds check must come first, otherwise `maze[row][col]` throws an exception. |
| **One array for two jobs** | `path[row][col] = step` | `path` is both the "visited" check (`!= 0`) and the answer. Storing the step number instead of just `1` means the printed path shows the order of the route. |
| **Only the current path counts as visited** | check 3 | It stops the search from walking in circles. Because cells are removed again in step 7, a cell from a dead end can still be used later by another route. |
| **Stop at the first solution** | `if (solveMaze(...)) return true;` | As soon as one call finds the goal, `true` is passed straight back up through every call, and no more directions are tried. |
| **Backtracking** | `path[row][col] = 0` | If none of the four directions work, the cell is removed from the path before returning `false`. The caller then tries its next direction, with `path` looking exactly as it did before. |

### About the goal

The assignment text checks for the goal with `maze[row][col] == 3`, but there is no `3` in the maze. So I check for the bottom-right corner instead (step 5).

## Result

`Main` prints the maze and then runs `MazeExercise`. The trace is indented by the recursion depth, so it shows the call stack as it grows and shrinks. The interesting part is the dead end:

```text
|  |  |  |  solveMaze(2,2)
|  |  |  |     try down
|  |  |  |  |  solveMaze(3,2)
|  |  |  |  |     try down
|  |  |  |  |  |  solveMaze(4,2)
|  |  |  |  |  |     x wall
|  |  |  |  |     try right
|  |  |  |  |  |  solveMaze(3,3)
|  |  |  |  |  |     try down
|  |  |  |  |  |  |  solveMaze(4,3)
|  |  |  |  |  |  |     x wall
|  |  |  |  |  |     try right
|  |  |  |  |  |  |  solveMaze(3,4)
|  |  |  |  |  |  |     x wall
|  |  |  |  |  |     try up
|  |  |  |  |  |  |  solveMaze(2,3)
|  |  |  |  |  |  |     x wall
|  |  |  |  |  |     try left
|  |  |  |  |  |  |  solveMaze(3,2)
|  |  |  |  |  |  |     x already on path
|  |  |  |  |  |     <- dead end, backtrack from (3,3)
|  |  |  |  |     try up
|  |  |  |  |  |  solveMaze(2,2)
|  |  |  |  |  |     x already on path
|  |  |  |  |     try left
|  |  |  |  |  |  solveMaze(3,1)
...
|  |  |  |  |  |  |  |  |  |  |  |  solveMaze(5,5)
|  |  |  |  |  |  |  |  |  |  |  |     * GOAL reached in 12 steps

Solution found (numbers show the step order):
  1  #  .  .  .  #
  2  3  4  #  .  #
  #  #  5  #  .  .
  #  7  6  .  #  .
  #  8  #  #  #  .
  #  9 10 11 12 13
```

Some details from the run:

- From (3,3), all four directions fail. Three are walls, and the fourth, (3,2), is the cell it came from, which is already on the path. So (3,3) is removed from the path, and (3,2) tries its next direction.
- (3,3) shows as `.` in the final result, not as a number. Backtracking removed it from `path`, so it isn't part of the solution.
- Going **down** is tried first, so the route through the middle is found before the one around the right side. The right side is never explored, because `true` stops the search. [Part 2]({{< relref "all-solutions.md" >}}) finds that route too.

## The visualization

The demo at the top of this post isn't in the repo. I made it for this post in the same style as my [Dijkstra visualization]({{< relref "posts/advanced-programming/grafer-og-korteste-vej/dijkstra.md" >}}). It runs the same algorithm in JavaScript with the same maze, and shows:

| What is shown | Why |
|---|---|
| **The maze**, with the step number in every cell on the current path | It's the `path` array, so you can see the route being built and taken apart again. |
| **Rejected cells** marked with ✗ (wall, already on the path, or outside the maze) | These are the three base cases, the calls that return `false` straight away. |
| **Backtracked cells** in red | They show where the search has been and turned around. |
| **The call stack**, with the direction each call is trying right now | It shows that recursion *is* a stack: each call waits for the one above it, and backtracking is the top call returning. |
| **"What happens"**: one sentence per step | It explains the step in words, like the trace in the console. |

Like the Dijkstra demo, it runs the whole algorithm first and records a snapshot after every step, so you can step **back** as well as forward. Before you start, you can click cells to add or remove walls and see how the search changes. The **Version** menu switches to the all-solutions solver from part 2.

## How to run it

- **Console:** run `app.Main`. Part 1 is printed first. Set `trace = false` in `MazeExercise` to hide the call-stack trace.
- **Visualization:** use the [interactive demo at the top of this post](#the-top).

Next: [Part 2: All solutions]({{< relref "all-solutions.md" >}}).
