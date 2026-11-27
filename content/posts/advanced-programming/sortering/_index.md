+++
title = "Sortering"
date = "2026-11-27T17:00:00+01:00"
description = "Assignment on sorting: Bubble Sort, Merge Sort, Quick Sort and Heap Sort in Java on the same 12 webshop products, with a step-by-step console mode and a visualization for each one."
summary = "Assignment on sorting: Bubble Sort, Merge Sort, Quick Sort and Heap Sort in Java on the same 12 webshop products, with a step-by-step console mode and a visualization for each one."
weight = 4
+++

*Sorting.* I implemented four sorting algorithms in Java and ran them on **the same dataset**: 12 products from a webshop, sorted by price. For each one there is a step-by-step mode in the console and a visualization in the browser.

1. **Bubble Sort**: swap neighbours, with early exit.
2. **Merge Sort**: divide, solve recursively, merge.
3. **Quick Sort**: partition around a pivot.
4. **Heap Sort**: a max-heap built inside the array.

Three pairs of products have the **same price** (Kasket/Handsker 99, T-shirt/Skjorte 149, Hue/Tørklæde 199). That makes it possible to see which algorithms are **stable**, meaning they keep equal elements in their original order.

| | Comparisons (12 products) | Best / worst | Stable |
|---|---:|---|---|
| Bubble Sort | 60 | O(n) / O(n²) | yes |
| Merge Sort | 29 | O(n log n) / O(n log n) | yes |
| Quick Sort | 29 | O(n log n) / O(n²) | no |
| Heap Sort | 52 | O(n log n) / O(n log n) | no |

Code: [`src/sorting`](https://github.com/Freddyboi123/Sortering/tree/main/src/sorting) and [`visual`](https://github.com/Freddyboi123/Sortering/tree/main/visual) in my [Sortering repository](https://github.com/Freddyboi123/Sortering).
