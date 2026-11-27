+++
title = "Heap Sort: a max-heap inside the array"
date = "2026-11-27T17:00:00+01:00"
draft = false
description = "How I implemented Heap Sort in Java by building a max-heap directly in the array (children at 2i+1 and 2i+2), and how the visualization draws the tree and the array side by side."
summary = "How I implemented Heap Sort in Java by building a max-heap directly in the array (children at 2i+1 and 2i+2), and how the visualization draws the tree and the array side by side."
tags = ["AP", "Sorting", "Heap Sort", "Heap", "Stability", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 12
weight = 4
+++

{{< algorithm-demo name="sorting" page="heap.html" height="900" title="Interactive Heap Sort visualization" caption="Try it: press Play, or step with ← →. The tree and the bars are the same array." >}}

This is part 4 of the assignment [**Sortering**]({{< relref "posts/advanced-programming/sortering/_index.md" >}}). Previous: [Part 3: Quick Sort]({{< relref "quick-sort.md" >}}).

**Code:** [`HeapSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/HeapSort.java) and [`visual/heap.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/heap.html) in my [Sortering repository](https://github.com/Freddyboi123/Sortering).

## The idea

A **max-heap** is a binary tree where every parent is at least as expensive as its children. So the most expensive product is always at the root. Heap Sort uses that in two phases:

1. **Build** a max-heap from the list.
2. Again and again: swap the root (the most expensive product) to the **end**, shrink the heap by one, and repair it.

The heap doesn't need any extra objects. **The array is the tree**:

| | Index |
|---|---|
| left child of *i* | 2i + 1 |
| right child of *i* | 2i + 2 |
| parent of *i* | (i − 1) / 2 |

## Step 1: Sift down

Both phases use the same helper. It moves a product down the tree until it is more expensive than both its children:

[`HeapSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/HeapSort.java#L35-L59)

```java
private static void siftDown(Product[] a, int i, int size) {
    while (true) {
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        int largest = i;
        if (left < size) {
            comparisons++;
            if (a[left].price > a[largest].price) {
                largest = left;
            }
        }
        if (right < size) {
            comparisons++;
            if (a[right].price > a[largest].price) {
                largest = right;
            }
        }
        if (largest == i) {
            return;
        }
        Main.swap(a, i, largest);
        i = largest;
    }
}
```

`size` is the size of the heap, not of the array. In phase 2, the sorted products at the end of the array are still there, but `siftDown` doesn't look at them.

## Step 2: The two phases

[`HeapSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/HeapSort.java#L11-L32)

```java
// PHASE 1: build the max-heap (sift down from the last parent back to the root)
for (int i = n / 2 - 1; i >= 0; i--) {
    siftDown(a, i, n);
}

// PHASE 2: swap the root with the last element, then repair the heap
for (int end = n - 1; end > 0; end--) {
    Main.swap(a, 0, end);
    siftDown(a, 0, end); // the heap is now a[0..end-1]
}
```

| Technique | Where | Why |
|---|---|---|
| **Start at the last parent** | `i = n / 2 - 1` | The products after index n/2 − 1 are leaves, and a single leaf is already a valid heap. Sifting down from the last parent back to the root builds the heap from the bottom up, in **O(n)**. |
| **Sorted part grows from the end** | `swap(a, 0, end)` | The root is the most expensive product left, so its final place is the end of the heap. The sorted part grows from the right, as in Bubble Sort. |
| **Repair from the root** | `siftDown(a, 0, end)` | After the swap, a cheap product sits at the root. Sifting it down takes at most log₂ n swaps. Doing that n times gives **O(n log n)**, no matter the input. |
| **In place** | no new arrays | Unlike Merge Sort, Heap Sort only needs O(1) extra memory. |

## Result

After phase 1, the console prints the heap level by level:

```text
Max-heap built. Largest element in the root: Sneakers (699 kr.)
    Level 0: [0] Sneakers 699
    Level 1: [1] Jakke 499 (parent 0)   [2] Hoodie 299 (parent 0)
    Level 2: [3] Jeans 399 (parent 1)   [4] Shorts 249 (parent 1)   [5] Tørklæde 199 (parent 2)   [6] Skjorte 149 (parent 2)
    Level 3: [7] Hue 199 (parent 3)   [8] Kasket 99 (parent 3)   [9] Handsker 99 (parent 4)   [10] Sokker 49 (parent 4)   [11] T-shirt 149 (parent 5)
Phase 2: move the root to the end, again and again
Root Sneakers (699 kr.) swaps with T-shirt (149 kr.) and is now in its final place
  T-shirt (149 kr.) is smaller than its largest child Jakke (499 kr.) and moves one level down
  ...
Comparisons: 52
```

- Every parent is at least as expensive as its children. For example, Jakke (499) is above Jeans (399) and Shorts (249). But the heap isn't sorted: Hoodie (299) on level 1 is cheaper than Jeans on level 2. A heap only promises that the root is the largest.
- **52 comparisons**: more than Merge Sort and Quick Sort, because every level of a sift-down compares with *both* children.
- **It's not stable.** Handsker comes before Kasket, Skjorte before T-shirt, and Tørklæde before Hue, so all three pairs swapped order. The long jumps between the root and the end don't care about the original order.

## The visualization

[`visual/heap.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/heap.html) draws the array **twice**: as a tree at the top and as bars at the bottom. The index under each node is the same as the index under each bar. When a parent is compared with its children, or two products swap, they light up in **both** drawings at once. That shows the point of the heap better than anything else: the tree and the array are the same data, and the parent/child links are just the index calculation.

In phase 2, the sorted products turn green and the tree lines to them become dashed, so you can see the heap shrink.

## How to run it

- **Console:** run `sorting.Main` in IntelliJ, or `.\run.ps1`, and choose `4`.
- **Visualization:** use the [demo at the top of this post](#the-top), or open `visual/heap.html` from the repo in a browser.

Back to the assignment: [Sortering]({{< relref "posts/advanced-programming/sortering/_index.md" >}}) · Previous: [Part 3: Quick Sort]({{< relref "quick-sort.md" >}}).
