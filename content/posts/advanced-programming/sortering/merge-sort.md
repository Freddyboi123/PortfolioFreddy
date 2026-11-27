+++
title = "Merge Sort: divide, solve recursively, merge"
date = "2026-11-27T17:00:00+01:00"
draft = false
description = "How I implemented recursive Merge Sort in Java on 12 webshop products, with indentation that shows the recursion depth and a <= comparison that keeps it stable."
summary = "How I implemented recursive Merge Sort in Java on 12 webshop products, with indentation that shows the recursion depth and a <= comparison that keeps it stable."
tags = ["AP", "Sorting", "Merge Sort", "Recursion", "Divide and conquer", "Stability", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 10
weight = 2
+++

{{< algorithm-demo name="sorting" page="merge.html" height="720" title="Interactive Merge Sort visualization" caption="Try it: press Play, or step with ← →. Watch the “Waiting calls” box." >}}

This is part 2 of the assignment [**Sortering**]({{< relref "posts/advanced-programming/sortering/_index.md" >}}). Previous: [Part 1: Bubble Sort]({{< relref "bubble-sort.md" >}}).

**Code:** [`MergeSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/MergeSort.java) and [`visual/merge.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/merge.html) in my [Sortering repository](https://github.com/Freddyboi123/Sortering).

## The idea

Merge Sort is *divide and conquer*:

1. **Divide** the list into two halves.
2. **Solve** each half recursively. A list with one element is already sorted (the base case).
3. **Merge** the two sorted halves into one sorted list.

The work happens in the merge. Two lists that are already sorted can be combined in one pass, by repeatedly taking the cheaper of the two front elements.

## The code

[`MergeSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/MergeSort.java#L19-L54)

```java
private static Product[] mergeSort(Product[] list, String indent) {
    if (list.length <= 1) {
        return list;
    }

    // 1. DIVIDE
    int mid = list.length / 2;
    Product[] left = Arrays.copyOfRange(list, 0, mid);
    Product[] right = Arrays.copyOfRange(list, mid, list.length);

    // 2. SOLVE RECURSIVELY (the left half is finished completely before the right half starts)
    left = mergeSort(left, indent + "    ");
    right = mergeSort(right, indent + "    ");

    // 3. COMBINE (MERGE)
    Product[] result = new Product[list.length];
    int i = 0, j = 0, k = 0;
    while (i < left.length && j < right.length) {
        comparisons++;
        if (left[i].price <= right[j].price) { // '<=' -> on equal price take LEFT first -> STABLE
            result[k++] = left[i++];
        } else {
            result[k++] = right[j++];
        }
    }
    while (i < left.length) {
        result[k++] = left[i++];
    }
    while (j < right.length) {
        result[k++] = right[j++];
    }
    return result;
}
```

| Technique | Where | Why |
|---|---|---|
| **Base case** | `list.length <= 1` | A list with zero or one element is sorted. This is where the recursion stops. |
| **Three pointers** | `i`, `j`, `k` | `i` and `j` point to the next product in each half, and `k` to the next free place in `result`. Each comparison moves one product into `result`, so the merge is O(n). |
| **Copy the rest** | the two `while` loops at the end | When one half runs out, the rest of the other half is already sorted and can be copied without comparing. |
| **`<=` instead of `<`** | the comparison | On equal price, the product from the **left** half is taken first. The left half came first in the original list, so equal products keep their order. That makes Merge Sort **stable**. |
| **Indentation** | `indent + "    "` | Each recursive call adds four spaces to the console output, so the printout shows how deep in the recursion each step is. |

## Why it is always O(n log n)

The list is halved again and again, so there are about log₂ n levels: 12 → 6 → 3 → 1–2 → 1. On each level, all n products are merged once. That is **O(n log n)**, and it doesn't depend on the order of the input. The price is the extra memory: `copyOfRange` and `result` make new arrays, so Merge Sort uses **O(n)** extra space.

## Result

```text
Split [Hoodie 299, Kasket 99, T-shirt 149, Jakke 499, Sokker 49, Sneakers 699, Skjorte 149, ...] into [...] and [...]
    Split [Hoodie 299, Kasket 99, T-shirt 149, Jakke 499, Sokker 49, Sneakers 699] into [Hoodie 299, Kasket 99, T-shirt 149] and [Jakke 499, Sokker 49, Sneakers 699]
        Split [Hoodie 299, Kasket 99, T-shirt 149] into [Hoodie 299] and [Kasket 99, T-shirt 149]
            [Hoodie 299] has one element and is already sorted
            Split [Kasket 99, T-shirt 149] into [Kasket 99] and [T-shirt 149]
                [Kasket 99] has one element and is already sorted
                [T-shirt 149] has one element and is already sorted
            Merge [Kasket 99] and [T-shirt 149] -> [Kasket 99, T-shirt 149]
        Merge [Hoodie 299] and [Kasket 99, T-shirt 149] -> [Kasket 99, T-shirt 149, Hoodie 299]
        ...
Merge [Sokker 49, Kasket 99, T-shirt 149, Hoodie 299, Jakke 499, Sneakers 699] and [Handsker 99, Skjorte 149, Hue 199, Tørklæde 199, Shorts 249, Jeans 399]
   -> [Sokker 49, Kasket 99, Handsker 99, T-shirt 149, Skjorte 149, Hue 199, Tørklæde 199, Shorts 249, Hoodie 299, Jeans 399, Jakke 499, Sneakers 699]
Comparisons: 29
```

- **29 comparisons**, less than half of Bubble Sort's 60.
- The indentation shows the order of the recursion: the whole left half (Hoodie to Sneakers) is split and merged before the right half is touched.
- **It's stable.** In the last merge, Kasket (left) and Handsker (right) both cost 99, and Kasket is taken first because of `<=`.

## The visualization

[`visual/merge.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/merge.html) colours the left half blue and the right half orange in each split, and dims every product that isn't part of the current call. The two products being compared in a merge light up, and the merged part turns green.

The **Waiting calls** box is a small call stack. When a call starts on its left half, the right half is pushed onto the box, and it is popped when it's the right half's turn. It shows that the left half is finished completely before the right half starts, which is the hardest part of the recursion to see in the console.

## How to run it

- **Console:** run `sorting.Main` in IntelliJ, or `.\run.ps1`, and choose `2`.
- **Visualization:** use the [demo at the top of this post](#the-top), or open `visual/merge.html` from the repo in a browser.

Next: [Part 3: Quick Sort]({{< relref "quick-sort.md" >}}).
