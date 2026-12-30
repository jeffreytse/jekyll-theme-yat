---
layout: post
title: Mathjax Test
subtitle: My first mathjax expression
categories: markdown
tags: [test]
---

> [!TIP]
> More equations, with their source, in [[Math with MathJax]].

* A safe integer is an integer that
  * can be exactly represented as an IEEE-754 double precision number, and
  * whose IEEE-754 representation cannot be the result of rounding any other integer to fit the IEEE-754 representation
* For example, $ 2 ^ {53} - 1 $ is a safe integer:
  * it can be exactly represented as a double, and
  * no other integer rounds to it.
* But $ 2 ^ {53} $ is not: $ 2 ^ {53} + 1 $ rounds to the same double.
