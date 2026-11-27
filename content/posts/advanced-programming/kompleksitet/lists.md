+++
title = "ArrayList vs LinkedList: index, insert, remove and add to the front"
date = "2026-11-19T22:00:00+01:00"
draft = false
description = "How I timed get, add, remove and addFirst on an ArrayList and a LinkedList with 500,000 elements, what Big-O predicts, and why one of my measurements turned out the opposite of what I expected."
summary = "How I timed get, add, remove and addFirst on an ArrayList and a LinkedList with 500,000 elements, what Big-O predicts, and why one of my measurements turned out the opposite of what I expected."
tags = ["AP", "Complexity", "Big-O", "ArrayList", "LinkedList", "Java"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 3
weight = 1
+++

This is part 1 of the assignment [**Kompleksitet**]({{< relref "posts/advanced-programming/kompleksitet/_index.md" >}}). Next: [Part 2: ArrayList vs HashSet]({{< relref "contains.md" >}}).

**Code:** [`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java), [`Builder.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Builder.java) and [`Executor.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Executor.java) in my [AdvancedProgramingComplexity repository](https://github.com/Freddyboi123/AdvancedProgramingComplexity).

## How the code is organised

```text
app/
├── Main.java       runs every experiment, one block per part of the assignment
├── Builder.java    fills a collection with n elements
├── Executor.java   one method per operation: runs it once and prints how long it took
└── Student.java    the element type for the TreeSet/HashSet part
```

All four parts use the same pattern. `Builder` fills the collections, and `Executor` runs one operation and times it. Both take the interface (`List`, `Set`, `Queue`, `Deque`) as the parameter, so **the same method runs on both collections**. The only difference between the two measurements is the class behind the interface.

## Step 1: Filling the lists

Both lists get the numbers 0 to 499,999, so element *i* has the value *i*:

[`Builder.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Builder.java#L13-L18)

```java
public List<Integer> fillList(List list, int n){
    for (int i = 0; i < n ; i++){
        list.add(i);
    }
    return list;
}
```

[`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L16-L33)

```java
ArrayList<Integer> arrayList = new ArrayList<>();
LinkedList<Integer> linkedList = new LinkedList<>();

builder.fillList(arrayList,500000);
builder.fillList(linkedList, 500000);

executor.getIndex(arrayList, 250000);
executor.getIndex(linkedList,250000);

executor.add(arrayList,99,250000);
executor.add(linkedList,99,250000);

executor.remove(arrayList, 250000);
executor.remove(linkedList, 250000);

executor.addToFrontLoop(arrayList);
executor.addToFrontLoop(linkedList);
```

I used index 250,000, the middle of the list, on purpose. A `LinkedList` walks from whichever end is closer, so the middle is its worst case.

## Step 2: Timing an operation

Every `Executor` method follows the same pattern: read the clock, do the operation, read the clock again and print the difference.

[`Executor.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Executor.java#L14-L48)

```java
public void getIndex(List list, int index){
    long startTime = System.nanoTime();
    System.out.println("Get index. Type: " + list.getClass());
    System.out.println("index looked up{ " + "index: " + index + "value: " + list.get(index));
    long endTime = System.nanoTime();
    System.out.println("That took: "  + (endTime - startTime) + " nano seconds"+ "\n");
}

public void addToFrontLoop(List list){
    long startTime = System.nanoTime();
    System.out.println("add 10000. Type " + list.getClass());

    for (int i = 0; i < 10000; i ++){
        list.addFirst(90);
    }
    long endTime = System.nanoTime();
    System.out.println("That took: "  + (endTime - startTime) + " nano seconds" + "\n");
}
```

A single `get` takes nanoseconds, which is close to what the clock can resolve. So for "add to the front" I run the operation **10,000 times** inside one measurement. That makes the difference large enough to see clearly.

## What Big-O predicts

| Operation | ArrayList | LinkedList | Why |
|---|---|---|---|
| `get(i)` | **O(1)** | O(n) | ArrayList is an array, so element *i* is at a known address. LinkedList has to follow *i* pointers from one end. |
| `add(i, x)` in the middle | O(n) | O(n) | ArrayList has to shift every element after *i* one place right. LinkedList has to walk to *i* first, but then only relinks two pointers. |
| `remove(i)` in the middle | O(n) | O(n) | The same as `add`, in the other direction. |
| `addFirst(x)` | O(n) | **O(1)** | ArrayList shifts **all** n elements. LinkedList just makes a new head node. |

## Results

I ran the program three times. The numbers are from the first run, and the other two were within the same range.

| Operation (n = 500,000) | ArrayList | LinkedList |
|---|---:|---:|
| `get(250000)` | 6.99 ms | 1.17 ms |
| `add(250000, 99)` | 1.34 ms | 0.77 ms |
| `remove(250000)` | 0.27 ms | 0.73 ms |
| `addFirst` × 10,000 | **265 ms** | **0.78 ms** |

**Add to the front** is the clearest result. ArrayList is about **340 times slower**, because each of the 10,000 calls shifts roughly half a million elements. LinkedList only creates a new head node each time. This is exactly the O(n) vs O(1) difference from the table.

**`remove` in the middle** also goes the way you might expect. Both are O(n), but ArrayList's shift is one fast `System.arraycopy` over memory that sits next to each other. LinkedList has to follow 250,000 pointers spread around the heap to find the node.

**`get` is the surprise.** Big-O says ArrayList should win easily, but my measurement shows the opposite. The reason is *what* I timed: the timer includes the `System.out.println` calls. The first time a method runs, the JVM also has to load and link the code for that string concatenation and printing. `getIndex` is always called on the ArrayList first, so the ArrayList measurement pays that one-time cost. The `get` itself is a tiny part of the 7 ms. The same thing happens for `add`, where ArrayList also runs first.

## What I learned

- Big-O describes how the time **grows** with n. It only shows up clearly in a measurement when the operation is repeated enough, as in the `addFirst` loop.
- A measurement of a single fast operation mostly measures everything around it. To measure `get` itself, I should move the `println` outside the timer, run the operation many times, and do a warm-up run first so that the first measurement doesn't pay for the JVM's start-up work.

Next: [Part 2: ArrayList vs HashSet]({{< relref "contains.md" >}}).
