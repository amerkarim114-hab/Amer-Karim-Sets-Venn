<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim — Sets and Venn Diagrams

Two and three set Venn diagrams with the count in every region, the four set operations, subsets,
equality and power set sizes. Built by **Amer Karim** for Thanawiya algebra.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Sets-Venn/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Sets-Venn

## What it answers

| Panel | Question | What it shows |
|---|---|---|
| 1 | Two sets | A only, in both, B only, and in neither when you give a universal set; the diagram draws the three or four counts, and it says whether the regions add up to the universal set |
| 2 | Three sets | the seven regions (each circle alone, the three pairs, all three) plus "in none of them", drawn on the diagram, with the same add-up check |
| 3 | One operation | A ∪ B, A ∩ B, A − B or A △ B |
| 4 | Relations and sizes | is A inside B, are they equal, do they share a member, the sizes of the union, the intersection and the symmetric difference, and how many subsets A has |

Members are typed separated by commas, with or without braces; duplicates are dropped and the order
you typed is kept. Comparison is exact, so `2` and `02` are different members.

## Run it in four languages

```bash
node cli.mjs union 1,2,3 3,4,5
python3 sets.py union 1,2,3 3,4,5
g++ -std=c++17 -O2 sets.cpp -o sets && ./sets union 1,2,3 3,4,5
java Sets.java union 1,2,3 3,4,5
```

Modes: `union|inter|diff|sym <A> <B>`, `count2 <A> <B> [U]`, `count3 <A> <B> <C> [U]`,
`rel <A> <B>`, `power <A>`. A set argument is its members joined by commas; `-` means the empty set.
Set answers print `OK 1,2,3` or `OK {}`; count answers print `OK 2 2 1 5`; refused input prints
`ERROR INVALID_INPUT` or `ERROR UNKNOWN_MODE`.

## Tests

```bash
npm test            # node --test: 8 tests against lib.js
python3 verify.py   # the stored fixtures in all four languages, compared as exact text
```

The tests use the page's own defaults and check the regions by hand: A = {1,2,3,4} and B = {3,4,5}
give A only {1,2}, both {3,4}, B only {5}; with U = {1..6} the fourth region is {6} and the four add
up to 6 of 6. With C = {4,5,6} and U = {1..8} the seven regions are 2, 0, 1, 1, 0, 1, 1 and two
members sit outside all three, so 8 of 8.

## What it refuses instead of answering

- An operation with the wrong number of sets.
- An unknown operation or mode.

An empty set is not an error: it is a set with no members.

## Layout

```
index.html     the four panels and the two canvases
style.css      the styling
app.mjs        reads the fields, calls lib.js, prints the regions and draws the circles
lib.js         the set maths (browser global SetsLib, or require in Node)
cli.mjs        the same maths from a terminal
sets.py        Python version
sets.cpp       C++ version
Sets.java      Java version
cases.json     the shared fixtures, as exact expected lines
verify.py      runs the fixtures in four languages
sets.test.mjs  the node:test suite
```

## Limits

- Members are compared as text, so `2` and `02` differ, and case matters.
- The diagram shows counts, not the members themselves.
- Three sets at most.

By Amer Karim.
