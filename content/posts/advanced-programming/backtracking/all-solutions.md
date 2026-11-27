+++
title = "Backtracking: every way through the maze"
date = "2026-11-27T16:30:00+01:00"
draft = false
description = "How I extended the maze solver to find all solutions: the maze as a graph of MazeNode objects, a prev map that is both the visited set and the route, and a snapshot of the route every time the goal is reached."
summary = "How I extended the maze solver to find all solutions: the maze as a graph of MazeNode objects, a prev map that is both the visited set and the route, and a snapshot of the route every time the goal is reached."
tags = ["AP", "Backtracking", "Recursion", "Maze", "Graphs", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 8
weight = 2
+++

{{< algorithm-demo name="backtracking" page="?mode=all" title="Interactive backtracking visualization, all solutions" caption="Try it: press Play, or step with ← →. At the end, click a solution to show it on the maze." >}}

This is part 2 of the assignment [**Backtracking**]({{< relref "posts/advanced-programming/backtracking/_index.md" >}}). Part 1 is [the first way through the maze]({{< relref "first-solution.md" >}}), and this part builds on it.

**Code:** [`WithObjects`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/tree/main/src/main/java/app/WithObjects) and [`SolutionPrinter.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/SolutionPrinter.java) in my [AdvancedPrograming-backtracking repository](https://github.com/Freddyboi123/AdvancedPrograming-backtracking).

## The idea

The version in part 1 stops as soon as it reaches the goal, so it only ever finds the route that comes first in the order down, right, up, left. The extension finds **every** route. It also models the maze in a different way: as a graph, like the road networks in [Dijkstra]({{< relref "posts/advanced-programming/grafer-og-korteste-vej/dijkstra.md" >}}) and [A\*]({{< relref "posts/advanced-programming/grafer-og-korteste-vej/astar.md" >}}).

## Step 1: The maze as a graph

Each open cell becomes a `MazeNode` with a list of its open neighbours. Walls just become `null`, so they never end up in the graph.

[`MazeNode.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/WithObjects/MazeNode.java)

```java
public class MazeNode {
    private int row;
    private int col;
    private List<MazeNode> neighbors;

    public void addNeighbor(MazeNode neighbor) {
        neighbors.add(neighbor);
    }
}
```

[`Maze.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/WithObjects/Maze.java#L28-L41)

```java
// down, right, up, left (the order required by the assignment)
static int[][] directions = {{1,0},{0,1},{-1,0},{0,-1}};

public static void addNeighbors(MazeNode[][] mazeNodes){
    for (int r = 0; r < ROWS ; r++){
        for (int c = 0 ; c < COLS ; c++){
            if (mazeNodes[r][c] == null) continue;
            for(int[]d:directions){
                int nr = r + d[0], nc = c + d[1];
                if(nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && mazeNodes[nr][nc] != null){
                    mazeNodes[r][c].addNeighbor(mazeNodes[nr][nc]);
                }
            }
        }
    }
}
```

This moves two of the three checks from part 1 out of the recursion. "Outside the maze" and "wall" are now handled **once**, when the graph is built. The solver only ever sees real neighbours. The neighbours are still added in the order down, right, up, left, so the search order is the same as in part 1.

## Step 2: The solver

[`Solver.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/WithObjects/Solver.java#L22-L38)

```java
public static HashMap<MazeNode ,MazeNode> prev = new HashMap<>();

static public HashSet<HashMap<MazeNode, MazeNode>> solveMaze(MazeNode currentNode) {
    HashSet<HashMap<MazeNode, MazeNode>> solutions = new HashSet<>();

    if (currentNode == goal) {
        solutions.add(new HashMap<>(prev));   // snapshot
        return solutions;
    }

    for (MazeNode node : currentNode.getNeighbors()) {
        if (!prev.containsKey(node)) {
            prev.put(node, currentNode);      // remember where we came from
            solutions.addAll(solveMaze(node)); // keep the child's results
            prev.remove(node);                 // backtrack
        }
    }
    return solutions;
}
```

| Technique | Where | Why |
|---|---|---|
| **`prev` map as the path** | `prev.put(node, currentNode)` | It stores, for each cell on the current route, the cell it came from. That is the same idea as `prev` in my Dijkstra solution. `containsKey` replaces `path[row][col] != 0` as the "already on the path" check. |
| **Keep searching** | no `return` after a recursive call | The method returns a *set of solutions* instead of a `boolean`. Each call collects the solutions from all its neighbours with `addAll` and passes them up. So finding the goal doesn't stop the other directions from being tried. |
| **Snapshot at the goal** | `new HashMap<>(prev)` | `prev` keeps changing as the search goes on. Without the copy, every saved "solution" would be the same map object, and by the time it is printed it would have been changed back again. |
| **Backtracking** | `prev.remove(node)` | Exactly like `path[row][col] = 0` in part 1: the cell is taken off the route before the next neighbour is tried. |

The start is put in the map first with `prev.put(start, null)`, and `prev.clear()` resets it so the solver can be run more than once.

## Step 3: Rebuilding the route

Each solution is a `prev` map, so the route is rebuilt backwards from the goal, the same way as in Dijkstra:

[`SolutionPrinter.java`](https://github.com/Freddyboi123/AdvancedPrograming-backtracking/blob/main/src/main/java/app/SolutionPrinter.java#L15-L22)

```java
public static List<MazeNode> buildPath(Map<MazeNode, MazeNode> prev, MazeNode goal) {
    List<MazeNode> path = new ArrayList<>();
    for (MazeNode node = goal; node != null; node = prev.get(node)) {
        path.add(node);
    }
    Collections.reverse(path);
    return path;
}
```

The loop stops at the start, because `prev.get(start)` is `null`.

## Result

```text
2 solution(s) found
Solution 1 (12 steps):
S # * * * #
* * * # * #
# # . # * *
# . . . # *
# . # # # *
# . . . . G
(0,0) -> (1,0) -> (1,1) -> (1,2) -> (0,2) -> (0,3) -> (0,4) -> (1,4) -> (2,4) -> (2,5) -> (3,5) -> (4,5) -> (5,5)

Solution 2 (12 steps):
S # . . . #
* * * # . #
# # * # . .
# * * . # .
# * # # # .
# * * * * G
(0,0) -> (1,0) -> (1,1) -> (1,2) -> (2,2) -> (3,2) -> (3,1) -> (4,1) -> (5,1) -> (5,2) -> (5,3) -> (5,4) -> (5,5)
```

- It finds **both** routes. Solution 2 is the one part 1 found. Solution 1 goes up and around the right side, which part 1 never got to try.
- Both routes are 12 steps, so in this maze it doesn't matter which one you take. In a maze where they have different lengths, you could pick the shortest from the set.
- The order of the solutions isn't the search order, because they are stored in a `HashSet`. In the visualization, which follows the search order, the route through the middle is found first.

## Part 1 vs part 2

| | Part 1: `MazeExercise` | Part 2: `Solver` |
|---|---|---|
| Maze | `int[][]` | graph of `MazeNode` |
| Wall and bounds checks | in every call | once, when the graph is built |
| "On the path" | `path[row][col] != 0` | `prev.containsKey(node)` |
| Returns | `boolean`: stop at the first solution | `Set` of every solution |
| Work | stops early | always explores every route |

Finding every route is much more work in a bigger maze. The number of routes can grow exponentially with the size of the maze, and this solver has to walk all of them. For "one way through", part 1 is enough. For the **shortest** way, a breadth-first search or Dijkstra would be better than trying every route.

## The visualization

The demo at the top of this post is the same one as in [part 1]({{< relref "first-solution.md" >}}), with **Version** set to *All solutions (Solver)*. It follows `Solver.solveMaze`: every `prev.put` adds a cell to the path, every `prev.remove` is shown as a backtrack, and neighbours that are already in `prev` are marked as skipped. The **Solutions found** list grows each time the goal is reached. At the last step, you can click a solution to show it on the maze.

## How to run it

- **Console:** run `app.Main`. Part 2 is printed after part 1.
- **Visualization:** use the [interactive demo at the top of this post](#the-top).

Back to the assignment: [Backtracking]({{< relref "posts/advanced-programming/backtracking/_index.md" >}}) · Previous: [Part 1: The first way through]({{< relref "first-solution.md" >}}).
