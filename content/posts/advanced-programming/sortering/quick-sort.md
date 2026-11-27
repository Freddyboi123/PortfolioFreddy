+++
title = "Quick Sort: partitioning around a pivot"
date = "2026-11-27T17:00:00+01:00"
draft = false
description = "How I implemented Quick Sort in Java with Lomuto partitioning and the last element as the pivot, why it isn't stable, and how already sorted input makes it O(n²)."
summary = "How I implemented Quick Sort in Java with Lomuto partitioning and the last element as the pivot, why it isn't stable, and how already sorted input makes it O(n²)."
tags = ["AP", "Sorting", "Quick Sort", "Recursion", "Divide and conquer", "Stability", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 11
weight = 3
+++

{{< algorithm-demo name="sorting" page="quick.html" height="700" title="Interactive Quick Sort visualization" caption="Try it: press Play, or step with ← →. Pick “Already sorted” to see a bad pivot." >}}

This is part 3 of the assignment [**Sortering**]({{< relref "posts/advanced-programming/sortering/_index.md" >}}). Previous: [Part 2: Merge Sort]({{< relref "merge-sort.md" >}}).

**Code:** [`QuickSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/QuickSort.java) and [`visual/quick.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/quick.html) in my [Sortering repository](https://github.com/Freddyboi123/Sortering).

## The idea

Quick Sort is also divide and conquer, but it does the work **before** the recursion instead of after:

1. Pick a **pivot**. I use the last element.
2. **Partition**: move every product cheaper than the pivot to the left, and put the pivot right after them. The pivot is now in its **final place**.
3. Sort the left part and the right part recursively.

There is nothing to merge afterwards. When both parts are sorted, the whole list is sorted.

## The code

[`QuickSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/QuickSort.java#L19-L55)

```java
private static void quickSort(Product[] a, int lo, int hi) {
    if (lo >= hi) {
        return;
    }
    // PARTITION
    int p = partition(a, lo, hi);

    // TWO RECURSIVE CALLS
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}

private static int partition(Product[] a, int lo, int hi) {
    Product pivot = a[hi];

    int i = lo - 1; // a[lo..i] are smaller than the pivot
    for (int j = lo; j < hi; j++) {
        comparisons++;
        if (a[j].price < pivot.price) {
            i++;
            if (i != j) {
                Main.swap(a, i, j);
                swaps++;
            }
        }
    }
    Main.swap(a, i + 1, hi); // pivot goes to its final place
    swaps++;
    return i + 1;
}
```

| Technique | Where | Why |
|---|---|---|
| **In place** | `lo`, `hi` | Unlike Merge Sort, no new arrays are made. Each call works on the part `a[lo..hi]` of the same array. |
| **Lomuto partitioning** | `i` and `j` | `j` walks through the part. `i` marks the end of the "cheaper than the pivot" area. When `j` finds a cheaper product, the area grows by one and the product is swapped into it. |
| **Skip useless swaps** | `if (i != j)` | When `i` and `j` point to the same place, the swap would do nothing. |
| **Pivot in place** | `swap(a, i + 1, hi)` | Everything left of `i + 1` is cheaper, and everything right of it is not. So that is exactly where the pivot belongs in the sorted list. |

## Why it isn't stable

The swaps in `partition` move products over long distances, past other products with the same price. In the first partition, the pivot is Tørklæde (199). Hue (199) is "not smaller", so it stays on the right. Then Tørklæde is swapped into the middle, **in front of Hue**, even though Hue came first in the dataset. Kasket and Handsker are swapped the same way.

## Result

```text
Part [Hoodie 299, Kasket 99, ..., Shorts 249, Tørklæde 199]: pivot is Tørklæde (199 kr.)
  ...
  Pivot Tørklæde (199 kr.) is now in its final place: [Kasket 99, T-shirt 149, Sokker 49, Skjorte 149, Handsker 99]  Tørklæde  [Jakke 499, Hue 199, Jeans 399, Hoodie 299, Shorts 249, Sneakers 699]
...
Part [Jakke 499, Hue 199, Jeans 399, Hoodie 299, Shorts 249, Sneakers 699]: pivot is Sneakers (699 kr.)
  ...
  Pivot Sneakers (699 kr.) is now in its final place: [Jakke 499, Hue 199, Jeans 399, Hoodie 299, Shorts 249]  Sneakers  []
...
Comparisons: 29, swaps: 14

Final result:
  1. Sokker (49 kr.)
  2. Handsker (99 kr.)
  3. Kasket (99 kr.)
  ...
  6. Tørklæde (199 kr.)
  7. Hue (199 kr.)
```

- **29 comparisons**, the same as Merge Sort, and done in place.
- **The first pivot was good.** Tørklæde split the 12 products into 5 and 6.
- **Sneakers was a bad pivot.** It is the most expensive product, so everything ended up on the left, and the right side was empty. A pivot like that only removes one product from the problem.
- **It's not stable.** Handsker now comes before Kasket, and Tørklæde before Hue.

## The worst case: already sorted input

If the list is already sorted, the last element is always the **most expensive** one. Every partition then looks like the Sneakers step above: n−1 products on one side and nothing on the other. The recursion goes n levels deep instead of log n, and the comparisons add up to 11 + 10 + … + 1 = **66**. That is **O(n²)**, the same as Bubble Sort in its worst case. Choosing the middle element or a random element as the pivot would avoid this.

## The visualization

[`visual/quick.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/quick.html) colours the pivot purple and shows the areas during the partition: cheaper than the pivot (blue), not cheaper (orange), not checked yet (grey), and the product `j` is checking now. Products outside the current part are dimmed, and pivots that have reached their final place turn green.

The **Input** buttons switch between the random dataset and an **already sorted** version. With sorted input, every partition ends with *"BAD pivot: one side is empty!"*, which shows the O(n²) case much more clearly than a formula.

## How to run it

- **Console:** run `sorting.Main` in IntelliJ, or `.\run.ps1`, and choose `3`.
- **Visualization:** use the [demo at the top of this post](#the-top), or open `visual/quick.html` from the repo in a browser.

Next: [Part 4: Heap Sort]({{< relref "heap-sort.md" >}}).
