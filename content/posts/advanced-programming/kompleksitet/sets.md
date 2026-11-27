+++
title = "TreeSet vs HashSet: add, remove and find with my own Student class"
date = "2026-11-19T22:00:00+01:00"
draft = false
description = "How I made a Student class that works in both a TreeSet (compareTo) and a HashSet (equals and hashCode), and what the timings and the print order show about O(log n) vs O(1)."
summary = "How I made a Student class that works in both a TreeSet (compareTo) and a HashSet (equals and hashCode), and what the timings and the print order show about O(log n) vs O(1)."
tags = ["AP", "Complexity", "Big-O", "TreeSet", "HashSet", "Comparable", "Java"]
categories = ["Advanced Programming"]
series = ["Advanced Programming"]
series_order = 5
weight = 3
+++

This is part 3 of the assignment [**Kompleksitet**]({{< relref "posts/advanced-programming/kompleksitet/_index.md" >}}). Previous: [Part 2: ArrayList vs HashSet]({{< relref "contains.md" >}}).

**Code:** [`Student.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Student.java) and [`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L54-L73) in my [AdvancedProgramingComplexity repository](https://github.com/Freddyboi123/AdvancedProgramingComplexity).

## Step 1: A class that works in both sets

The two sets find elements in different ways, so `Student` needs to support both:

- A **`TreeSet`** is a sorted, balanced binary tree (a red-black tree). It finds an element by comparing it with the nodes on the way down, so it needs **`compareTo`**.
- A **`HashSet`** finds the bucket with **`hashCode`** and then checks the elements in it with **`equals`**.

[`Student.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Student.java)

```java
public class Student implements Comparable<Student> {
    private String name;
    private int id;

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (!(obj instanceof Student other)) {
            return false;
        }
        return id == other.id && Objects.equals(name, other.name);
    }

    @Override
    public int compareTo(Student other) {
        return Integer.compare(this.id, other.id);
    }

    @Override
    public int hashCode(){
        return Objects.hash(name, id);
    }
}
```

`equals` and `hashCode` use the **same fields** (name and id). That is the rule for a `HashSet`: two students that are `equals` must have the same `hashCode`, or the set looks in the wrong bucket. Without these two methods, Java compares objects by identity, so `remove(new Student("Frederik", 1))` would never find the Frederik that is already in the set. My test depends on that, because it always creates a **new** `Student` object to remove or find.

`compareTo` sorts by id. That decides the order in the `TreeSet`.

## Step 2: The experiment

Both sets get the same six students. Then I remove one, add one, and look one up:

[`Main.java`](https://github.com/Freddyboi123/AdvancedProgramingComplexity/blob/main/src/main/java/app/Main.java#L54-L73)

```java
TreeSet<Student> treeSet = new TreeSet<>();
HashSet<Student> hashSet2 = new HashSet<>();

builder.fillSetWithStudents(treeSet);
builder.fillSetWithStudents(hashSet2);

// O(log n)
executor.remove(treeSet,new Student("Frederik",1));
// O(1)
executor.remove(hashSet2,new Student("Frederik", 1));

// O(log n)
executor.add(treeSet, new Student("Mette", 7));
// O(1)
executor.add(hashSet2, new Student("Mette", 7));

// O(log n)
executor.find(treeSet, new Student("Mette", 7));
// O(1)
executor.find(hashSet2, new Student("Mette", 7));
```

The `Executor` methods print the set before and after the operation, so I can also check that it worked.

## What Big-O predicts

| Operation | TreeSet | HashSet |
|---|---|---|
| `add`, `remove`, `contains` | O(log n): one comparison per level of a balanced tree | O(1) on average: one hash, one bucket |
| Order when iterating | **sorted** by `compareTo` | no fixed order |

## Results

From the first of three runs (the other two were within the same range):

| Operation (6 students) | TreeSet | HashSet |
|---|---:|---:|
| `remove(Frederik)` | 61 µs | 36 µs |
| `add(Mette)` | 42 µs | 16 µs |
| `contains(Mette)` | 609 µs | 36 µs |

The HashSet is faster every time, but with only six students these numbers don't say much about Big-O. log₂(6) is between 2 and 3, so the tree only makes two or three comparisons. The `contains` result of 609 µs is not the tree search either. It's the same one-time JVM cost as in [part 1]({{< relref "lists.md" >}}): `find` runs on the TreeSet first, and the TreeSet pays for loading and linking the new `println` line in that method.

The **printed sets** show the real difference more clearly than the times:

```text
TreeSet: [name: Emil ID: 2, name: Luke ID: 3, name: Daniel ID: 4, name: Oliver ID: 5, name: Snorre ID: 6, name: Mette ID: 7]
HashSet: [name: Mette ID: 7, name: Luke ID: 3, name: Emil ID: 2, name: Oliver ID: 5, name: Snorre ID: 6, name: Daniel ID: 4]
```

The TreeSet is always **sorted by id**, because `compareTo` decides where each student goes in the tree. The HashSet order comes from the hash codes, so Mette (id 7) ends up first. That is the trade-off: the TreeSet's O(log n) pays for keeping the elements in order.

## When to use which

- **HashSet** when you only need to know *if* something is in the set. It's the fastest.
- **TreeSet** when you also need the order, for example the student with the lowest id (`first()`), or all students between id 2 and 5 (`subSet`).

Next: [Part 4: PriorityQueue vs ArrayDeque]({{< relref "queues.md" >}}).
