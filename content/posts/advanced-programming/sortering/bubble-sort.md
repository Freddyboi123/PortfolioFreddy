+++
title = "Bubble Sort: swapping neighbours, with early exit"
date = "2026-11-27T17:00:00+01:00"
draft = false
description = "How I implemented Bubble Sort in Java on 12 webshop products, with early exit and a > comparison that keeps it stable, and how the program pauses at every step so the sort can be followed."
summary = "How I implemented Bubble Sort in Java on 12 webshop products, with early exit and a > comparison that keeps it stable, and how the program pauses at every step so the sort can be followed."
tags = ["AP", "Sorting", "Bubble Sort", "Stability", "Java", "Visualization"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 9
weight = 1
+++

{{< algorithm-demo name="sorting" page="bubble.html" height="640" title="Interactive Bubble Sort visualization" caption="Try it: press Play, or step with ← →." >}}

This is part 1 of the assignment [**Sortering**]({{< relref "posts/advanced-programming/sortering/_index.md" >}}). Next: [Part 2: Merge Sort]({{< relref "merge-sort.md" >}}).

**Code:** [`BubbleSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/BubbleSort.java) and [`visual/bubble.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/bubble.html) in my [Sortering repository](https://github.com/Freddyboi123/Sortering).

## How the code is organised

All four sorting posts use the same project:

```text
sortering/
├── src/sorting/
│   ├── Product.java      a product (name + price) and the dataset
│   ├── Main.java         menu, step-by-step pauses and small helpers (swap, list)
│   ├── BubbleSort.java
│   ├── MergeSort.java
│   ├── QuickSort.java
│   └── HeapSort.java
├── visual/               one HTML page per algorithm (the demos in these posts)
└── run.ps1               compiles and runs the program
```

## Step 1: The dataset

Every algorithm sorts the same 12 products. Three pairs have the same price, so stability can be tested:

[`Product.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/Product.java)

```java
public static Product[] dataset() {
    return new Product[] {
        new Product("Hoodie", 299),
        new Product("Kasket", 99),      // same price as Handsker
        new Product("T-shirt", 149),    // same price as Skjorte
        new Product("Jakke", 499),
        new Product("Sokker", 49),
        new Product("Sneakers", 699),
        new Product("Skjorte", 149),
        new Product("Hue", 199),        // same price as Tørklæde
        new Product("Jeans", 399),
        new Product("Handsker", 99),
        new Product("Shorts", 249),
        new Product("Tørklæde", 199),
    };
}
```

`dataset()` creates a new array every time, so each algorithm starts from the same unsorted order.

## Step 2: Following the sort step by step

`Main` shows a menu where you pick the algorithm. The sorting methods call `Main.step(...)` whenever something happens. It prints the message and waits for **Enter**, so the sort can be followed one step at a time. Typing `a` runs the rest of the sort without pauses.

[`Main.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/Main.java#L50-L60)

```java
static void step(String message) {
    System.out.println(message);
    if (skipPauses) {
        return;
    }
    String line = in.nextLine();
    if (line.trim().equalsIgnoreCase("a")) {
        skipPauses = true;
    }
}
```

## Step 3: Bubble Sort

Bubble Sort compares each pair of neighbours and swaps them if they are in the wrong order. After one pass, the most expensive product has "bubbled" up to the end. The next pass can then stop one place earlier.

[`BubbleSort.java`](https://github.com/Freddyboi123/Sortering/blob/main/src/sorting/BubbleSort.java#L9-L40)

```java
for (int pass = 1; pass < n; pass++) {
    boolean swapped = false;

    // After each pass the largest remaining element has "bubbled" to the end,
    // so each pass can stop one position earlier.
    for (int j = 0; j < n - pass; j++) {
        comparisons++;
        if (a[j].price > a[j + 1].price) { // '>' (not '>=') -> equal prices never swap -> STABLE
            Main.swap(a, j, j + 1);
            swaps++;
            swapped = true;
        }
    }

    if (!swapped) { // EARLY EXIT
        break;
    }
}
```

| Technique | Where | Why |
|---|---|---|
| **Shrinking inner loop** | `j < n - pass` | After pass *k*, the last *k* products are in their final place, so they don't need to be compared again. |
| **Early exit** | `if (!swapped) break;` | If a whole pass makes no swaps, every neighbour pair is in order, so the list is sorted. On a list that is already sorted, this makes Bubble Sort **O(n)**: one pass, and done. |
| **`>` instead of `>=`** | the comparison | Two products with the same price are never swapped. They can only move past *other* products, so they keep their original order. That makes Bubble Sort **stable**. |

## Result

```text
After pass 1: [Kasket 99, T-shirt 149, Hoodie 299, Sokker 49, Jakke 499, ...] | [Sneakers 699]
After pass 2: [Kasket 99, T-shirt 149, Sokker 49, Hoodie 299, ...] | [Jakke 499, Sneakers 699]
...
After pass 8: [Sokker 49, Kasket 99, Handsker 99, T-shirt 149] | [Skjorte 149, Hue 199, ..., Sneakers 699]
No swaps in pass 8 -> the list is sorted, stop early
Comparisons: 60, swaps: 30
```

- **Early exit saved 3 passes.** Without it, 12 products take 11 passes and 66 comparisons. Pass 8 made no swaps, so the sort stopped after 60 comparisons.
- **30 swaps** is the number of pairs that started in the wrong order. Bubble Sort only swaps neighbours, so it has to fix them one at a time.
- **It's stable.** Kasket comes before Handsker, T-shirt before Skjorte, and Hue before Tørklæde, in the same order as in the dataset.

## The visualization

[`visual/bubble.html`](https://github.com/Freddyboi123/Sortering/blob/main/visual/bubble.html) is the demo at the top of this post. Each product is a bar whose height is its price. The pair being compared lights up, a swap is shown in red, and the sorted tail turns green after each pass. The message line says what happens in each step, in the same words as the console.

All four pages use the same `common.js`. The algorithm runs once at the start, and a `recorder` stores a snapshot of the array, the colours and the message after every step. **Prev / Next / Play** then just show snapshot number *i*, so stepping backwards works without undoing anything.

## How to run it

- **Console:** run `sorting.Main` in IntelliJ, or `.\run.ps1`, and choose `1`.
- **Visualization:** use the [demo at the top of this post](#the-top), or open `visual/index.html` from the repo in a browser.

Next: [Part 2: Merge Sort]({{< relref "merge-sort.md" >}}).
