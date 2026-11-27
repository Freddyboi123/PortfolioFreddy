+++
title = "PriorityQueue vs ArrayDeque: queue and stack operations"
date = "2026-11-19T22:00:00+01:00"
draft = false
description = "How I timed offer, poll, push and pop on a PriorityQueue and an ArrayDeque with 500,000 elements, filled in the worst-case order for the heap, and how the results show O(log n) vs O(1)."
summary = "How I timed offer, poll, push and pop on a PriorityQueue and an ArrayDeque with 500,000 elements, filled in the worst-case order for the heap, and how the results show O(log n) vs O(1)."
tags = ["AP", "Complexity", "Big-O", "PriorityQueue", "ArrayDeque", "Heap", "Stack", "Queue", "Java"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 6
weight = 4
+++

This is part 4 of the assignment [**Kompleksitet**]({{< relref "posts/advanced-programming/kompleksitet/_index.md" >}}). Previous: [Part 3: TreeSet vs HashSet]({{< relref "sets.md" >}}).

**Code:** [`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L77-L112), [`Builder.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Builder.java) and [`Executor.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Executor.java#L110-L188) in my [AdvancedProgramingComplexity repository](https://github.com/Freddyboi123/AdvancedProgramingComplexity).

## Three collections, three ways out

| Collection | Used as | Put in | Take out | Which element comes out |
|---|---|---|---|---|
| `PriorityQueue` | priority queue | `offer` | `poll` | the **smallest** |
| `ArrayDeque` | queue (FIFO) | `offer` (at the tail) | `poll` (from the head) | the **oldest** |
| `ArrayDeque` | stack (LIFO) | `push` (at the head) | `pop` (from the head) | the **newest** |

`ArrayDeque` is a circular array with a head and a tail index, so both ends can be reached directly. `PriorityQueue` is a **binary min-heap** stored in an array, the same kind of structure I used in the [Dijkstra solution]({{< relref "posts/advanced-programming/grafer-og-korteste-vej/dijkstra.md" >}}).

## Step 1: Filling in the worst-case order

All three get 500,000 numbers, but in **descending** order:

[`Builder.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Builder.java)

```java
// fills in descending order, so every new element in a PriorityQueue is the new smallest
// and has to bubble all the way up to the root (worst case for insert)
public Queue<Integer> fillQueue(Queue queue, int n){
    for (int i = n; i > 0 ; i--){
        queue.offer(i);
    }
    return queue;
}
```

When a number is added to a heap, it goes in at the bottom and is swapped upwards ("sift up") as long as it is smaller than its parent. When every new number is the smallest so far, it has to go **all the way to the root**. That is about log₂(500,000) ≈ 19 swaps, which is the worst case. For the `ArrayDeque`, the order doesn't matter.

## Step 2: The experiment

[`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L85-L112)

```java
// O(log n) - new element is sifted up the heap
executor.offer(priorityQueue, -1);
// O(1) amortized - put at the tail
executor.offer(arrayDequeQueue, -1);
// O(1) amortized - put at the head
executor.push(arrayDequeStack, -1);

// O(log n) - last element moved to the root and sifted down
executor.poll(priorityQueue);
// O(1) - taken from the head
executor.poll(arrayDequeQueue);
// O(1) - taken from the head
executor.pop(arrayDequeStack);

// 10000 x O(log n)
executor.offerLoop(priorityQueue);
// ... and the same for the two ArrayDeques, then pollLoop / popLoop
```

`offerLoop` adds `-i` for i = 0 to 9,999, so again every new number is the new smallest. As in [part 1]({{< relref "lists.md" >}}), the loops run each operation 10,000 times, so the measurement isn't dominated by the printing and the JVM start-up costs.

The output also confirms which element comes out of each collection:

```text
offer. Type class java.util.PriorityQueue
inserted -1. Next to be taken out: -1
offer. Type class java.util.ArrayDeque
inserted -1. Next to be taken out: 500000
push. Type class java.util.ArrayDeque
pushed -1. Next to be taken out: -1
```

The heap puts -1 first because it's the smallest. The queue still has 500,000 first, because that was added first. The stack has -1 first, because it was added last.

## What Big-O predicts

| | PriorityQueue | ArrayDeque |
|---|---|---|
| `offer` / `push` | O(log n): sift up | O(1) amortized: write at the head or tail. Sometimes the array has to grow, but that is rare enough to average out |
| `poll` / `pop` | O(log n): move the last element to the root and sift it down | O(1): read at the head |
| `peek` | O(1): the smallest is always at the root | O(1) |

## Results

From the first of three runs (the other two were within the same range):

| Operation (n = 500,000) | PriorityQueue | ArrayDeque (queue) | ArrayDeque (stack) |
|---|---:|---:|---:|
| one `offer` / `push` | 0.30 ms | 0.04 ms | 0.11 ms |
| one `poll` / `pop` | 1.35 ms | 0.03 ms | 0.07 ms |
| `offer` / `push` × 10,000 | 1.55 ms | 0.45 ms | 0.91 ms |
| `poll` / `pop` × 10,000 | **3.54 ms** | **0.47 ms** | **0.43 ms** |

- **The heap is slower at everything.** The ArrayDeque only writes or reads one array slot. The PriorityQueue makes up to about 19 comparisons and swaps on the way up or down the tree.
- **`poll` is the heap's most expensive operation.** 10,000 polls take 3.5 ms, which is about 7–8 times slower than the ArrayDeque. Sift down is more work than sift up: at every level, the element has to be compared with *both* children to find the smaller one. Sift up only compares with the parent.
- **The ArrayDeque has the same speed as a queue and as a stack.** Head and tail are both O(1), so which end you use doesn't matter.

With O(log n), going from 500,000 to 1,000,000 elements would only add one more level to the heap. So the PriorityQueue is still fast. It's just doing more work than the ArrayDeque on every call, and that is the price for always having the smallest element at the front.

## When to use which

- **ArrayDeque** for an ordinary queue or stack. It's also what the Java documentation recommends instead of the old `Stack` class and instead of `LinkedList` as a queue.
- **PriorityQueue** when the order should be decided by the *value* rather than by when the element was added, for example in Dijkstra and A\*, where the next node is always the one with the smallest distance.

Back to the assignment: [Kompleksitet]({{< relref "posts/advanced-programming/kompleksitet/_index.md" >}}) · Previous: [Part 3: TreeSet vs HashSet]({{< relref "sets.md" >}}).
