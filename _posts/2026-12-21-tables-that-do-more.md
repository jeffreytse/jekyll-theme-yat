---
layout: post
title: Tables that do more
subtitle: Merged cells, multiline cells and Markdown inside cells
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, table]
---

Plain Markdown tables have one line per row and one value per cell. With
Spaceship's table processor you can merge cells across rows and columns, write
cells over several lines, align each cell and put any Markdown in them. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

## Merge cells

`^^` merges a cell with the one above it, and an empty cell (`||`) merges it
with the cell on its left:

```markdown
| Stage              | Direct products | ATP yields |
| -----------------: | --------------: | ---------: |
| Glycolysis         | 2 ATP                       ||
| ^^                 | 2 NADH          | 3–5 ATP    |
| Pyruvate oxidation | 2 NADH          | 5 ATP      |
| Citric acid cycle  | 2 ATP                       ||
| ^^                 | 6 NADH          | 15 ATP     |
| ^^                 | 2 FADH          | 3 ATP      |
| 30–32 ATP                                       |||
```

| Stage              | Direct products | ATP yields |
| -----------------: | --------------: | ---------: |
| Glycolysis         | 2 ATP                       ||
| ^^                 | 2 NADH          | 3–5 ATP    |
| Pyruvate oxidation | 2 NADH          | 5 ATP      |
| Citric acid cycle  | 2 ATP                       ||
| ^^                 | 6 NADH          | 15 ATP     |
| ^^                 | 2 FADH          | 3 ATP      |
| 30–32 ATP                                       |||

## Write a row over several lines

End a line with `\` and the next line continues the same row:

```markdown
| Feature    | Free plan               | Pro plan                  |
| :--------- | :---------------------- | :------------------------ |
| Storage    | 5 GB                    | 1 TB                      |
| Support    | Community forum         | Email, within one day     \
|            | Docs and guides         | Phone, on weekdays        \
|            |                         | A named account manager   |
| Price      | Free                    | $12 a month               |
```

| Feature    | Free plan               | Pro plan                  |
| :--------- | :---------------------- | :------------------------ |
| Storage    | 5 GB                    | 1 TB                      |
| Support    | Community forum         | Email, within one day     \
|            | Docs and guides         | Phone, on weekdays        \
|            |                         | A named account manager   |
| Price      | Free                    | $12 a month               |

## Tables without a header

Start with the divider row and there is no header. Here, the opening moves of
the Italian Game:

```markdown
|--|--|--|--|--|--|--|--|
|♜|  |♝|♛|♚|♝|♞|♜|
|♟|♟|♟|♟|  |♟|♟|♟|
|  |  |♞|  |  |  |  |  |
|  |  |  |  |♟|  |  |  |
|  |  |♗|  |♙|  |  |  |
|  |  |  |  |  |♘|  |  |
|♙|♙|♙|♙|  |♙|♙|♙|
|♖|♘|♗|♕|♔|  |  |♖|
```

|--|--|--|--|--|--|--|--|
|♜|  |♝|♛|♚|♝|♞|♜|
|♟|♟|♟|♟|  |♟|♟|♟|
|  |  |♞|  |  |  |  |  |
|  |  |  |  |♟|  |  |  |
|  |  |♗|  |♙|  |  |  |
|  |  |  |  |  |♘|  |  |
|♙|♙|♙|♙|  |♙|♙|♙|
|♖|♘|♗|♕|♔|  |  |♖|

## Align each cell

Besides aligning a column in the divider row, put `:` at the start, the end or
both sides of a cell's text to align that cell alone:

```markdown
| :          Weekly plan          : |||
| :--------- | :--------- | :--------- |
| Monday     | : Rest :   | Tuesday    |
| :       Long run on Sunday       : |||
| Swim       | Bike       | Run :      |
```

| :          Weekly plan          : |||
| :--------- | :--------- | :--------- |
| Monday     | : Rest :   | Tuesday    |
| :       Long run on Sunday       : |||
| Swim       | Bike       | Run :      |

## Markdown in cells

Cells can hold lists, emphasis, links, images and math:

```markdown
| Planet  | Facts                                   | Gravity          |
| :------ | :-------------------------------------- | :--------------- |
| Mercury | * Closest to the Sun                    \
|         | * A year lasts **88 days**              | $3.7\ m/s^2$     |
| Earth   | * The only one with [known life][life]  \
|         | * Has one moon :new_moon:               | $9.8\ m/s^2$     |
| Jupiter | * The largest planet                    \
|         | * At least *95* moons                   | $24.8\ m/s^2$    |

[life]: https://en.wikipedia.org/wiki/Life
```

| Planet  | Facts                                   | Gravity          |
| :------ | :-------------------------------------- | :--------------- |
| Mercury | * Closest to the Sun                    \
|         | * A year lasts **88 days**              | $3.7\ m/s^2$     |
| Earth   | * The only one with [known life][life]  \
|         | * Has one moon :new_moon:               | $9.8\ m/s^2$     |
| Jupiter | * The largest planet                    \
|         | * At least *95* moons                   | $24.8\ m/s^2$    |

[life]: https://en.wikipedia.org/wiki/Life

## Style a cell

An inline attribute list (`{: … }`) at the end of a cell sets its class, id or
style:

```markdown
| Build    | Status                                                     |
| :------- | :--------------------------------------------------------- |
| main     | Passing {: style="background: #2da44e; color: #fff" }      |
| develop  | Running {: style="background: #bf8700; color: #fff" }      |
| feature  | Failing {: style="background: #cf222e; color: #fff" }      |
```

| Build    | Status                                                     |
| :------- | :--------------------------------------------------------- |
| main     | Passing {: style="background: #2da44e; color: #fff" }      |
| develop  | Running {: style="background: #bf8700; color: #fff" }      |
| feature  | Failing {: style="background: #cf222e; color: #fff" }      |

Next: [[Math with MathJax]].
