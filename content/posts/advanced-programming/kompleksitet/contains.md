+++
title = "ArrayList vs HashSet: contains"
date = "2026-11-19T22:00:00+01:00"
draft = false
description = "How I timed contains on an ArrayList and a HashSet with 500,000 numbers, for the first element, the last element and a missing element, and how the results match O(n) vs O(1)."
summary = "How I timed contains on an ArrayList and a HashSet with 500,000 numbers, for the first element, the last element and a missing element, and how the results match O(n) vs O(1)."
tags = ["AP", "Complexity", "Big-O", "ArrayList", "HashSet", "Hashing", "Java"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 4
weight = 2
+++

This is part 2 of the assignment [**Kompleksitet**]({{< relref "posts/advanced-programming/kompleksitet/_index.md" >}}). Previous: [Part 1: ArrayList vs LinkedList]({{< relref "lists.md" >}}).

**Code:** [`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L37-L50) and [`Executor.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Executor.java#L51-L75) in my [AdvancedProgramingComplexity repository](https://github.com/Freddyboi123/AdvancedProgramingComplexity).

## The experiment

An `ArrayList` and a `HashSet` both get the numbers 0 to 499,999. Then I ask both whether they contain three different numbers:

[`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L37-L50)

```java
ArrayList<Integer> arrayList2 = new ArrayList<>();
HashSet<Integer> hashSet = new HashSet<>();

builder.fillList(arrayList2, 500000);
builder.fillSet(hashSet, 500000);

executor.contains(arrayList2,0);        // first element
executor.contains(hashSet,0);

executor.contains(arrayList2,499999);   // last element
executor.contains(hashSet,499999);

executor.contains(arrayList2,1499999);  // not in the collection
executor.contains(hashSet,1499999);
```

I chose the three numbers to get the **best case** (0 is at index 0), the **worst case where the element is found** (499,999 is the last element), and the case where the element **is not there** at all.

`Executor` has two `contains` methods, one for `List` and one for `Set`. Java picks the right one from the type of the argument (overloading):

[`Executor.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Executor.java#L64-L75)

```java
public void contains(Set set , int n){
    long startTime = System.nanoTime();
    System.out.println("Contains Type " + set.getClass());

    if (set.contains(n)){
        System.out.println("Set does contain " + n );
    } else {
        System.out.println("Set does not contain " + n);
    }
    long endTime = System.nanoTime();
    System.out.println("That took: "  + (endTime - startTime) + " nano seconds" + "\n");
}
```

## What Big-O predicts

| | ArrayList | HashSet |
|---|---|---|
| `contains` | **O(n)**: a *linear search* that compares with `equals` from index 0 until it finds a match or reaches the end | **O(1)** on average: computes `hashCode()`, jumps straight to that bucket and only compares with the few elements in it |

For the ArrayList, the search time depends on **where** the element is. For the HashSet, it shouldn't matter at all.

## Results

From the first of three runs (the other two were within the same range):

| `contains(...)` (n = 500,000) | ArrayList | HashSet |
|---|---:|---:|
| `0` (first) | 1.32 ms | 0.10 ms |
| `499999` (last) | **3.78 ms** | **0.04 ms** |
| `1499999` (missing) | 1.66 ms | 0.08 ms |

- **The HashSet is fast in every case.** Whether the number is first, last or missing makes no difference. That is what O(1) means.
- **The last element is the ArrayList's worst case.** 499,999 is about 90 times slower than in the HashSet, because the ArrayList has compared with all 500,000 elements before it finds the match.
- **The first and the missing case are less clean.** `contains(0)` should be almost free, since it's found right away. But it's the first call of the `List` method, so the time includes the JVM loading and linking the printing code, like the `get` result in [part 1]({{< relref "lists.md" >}}). The missing number scans all 500,000 elements like the last one, but by then the JVM has compiled the search loop to faster code, so it is faster than the `499999` call.

So the ArrayList numbers are mixed up with start-up costs, but the overall picture holds: the HashSet doesn't care where the element is, and the ArrayList gets slower the further it has to search.

## Why the HashSet is O(1)

A `HashSet` is an array of *buckets*. To find a number, it calculates the bucket from `hashCode()` and only looks in that one bucket. With a good hash function, there are only zero or one element in each bucket, no matter how many elements the set contains. For `Integer`, `hashCode()` is just the number itself, so the numbers 0 to 499,999 are spread out perfectly.

The price is that a `HashSet` has **no order** and **no index**. You can't ask for "element number 250,000", like you can with a list.

Next: [Part 3: TreeSet vs HashSet]({{< relref "sets.md" >}}).
