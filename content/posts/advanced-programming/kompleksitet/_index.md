+++
title = "Kompleksitet"
date = "2026-11-19T22:00:00+01:00"
description = "Assignment on time complexity in Java collections: I timed the same operations on ArrayList, LinkedList, HashSet, TreeSet, PriorityQueue and ArrayDeque and compared the results with Big-O."
summary = "Assignment on time complexity in Java collections: I timed the same operations on ArrayList, LinkedList, HashSet, TreeSet, PriorityQueue and ArrayDeque and compared the results with Big-O."
weight = 2
+++

*Complexity.* The assignment was about the **time complexity** of Java's collections. I ran the same operations on two or three collections, timed them with `System.nanoTime()`, and compared the times with the Big-O of each operation. It has four parts:

1. **ArrayList vs LinkedList**: get, insert and remove in the middle, and adding to the front.
2. **ArrayList vs HashSet**: `contains`.
3. **TreeSet vs HashSet**: add, remove and find, with my own `Student` class.
4. **PriorityQueue vs ArrayDeque**: queue and stack operations.

Code: [`src/main/java/app`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/tree/main/src/main/java/app) in my [AdvancedProgramingComplexity repository](https://github.com/Freddyboi123/AdvancedProgramingComplexity).
