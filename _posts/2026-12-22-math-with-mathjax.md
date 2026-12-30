---
layout: post
title: Math with MathJax
subtitle: Write LaTeX in a post and it is typeset in the browser
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, mathjax]
---

Write math in LaTeX between dollar signs and Spaceship adds
[MathJax](https://www.mathjax.org/) to the page to typeset it. Pages without
math don't load MathJax at all. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

## Inline math

Put inline math between single dollar signs: `$E = mc^2$` gives $E = mc^2$, and
`$\sqrt{a^2 + b^2}$` gives $\sqrt{a^2 + b^2}$. The roots of
$ax^2 + bx + c = 0$ are $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.

## Display math

Double dollar signs put an equation on a line of its own:

```latex
$$
e^{i\pi} + 1 = 0
$$
```

$$
e^{i\pi} + 1 = 0
$$

## Some classics

The Gaussian integral:

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

The Basel problem:

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

Maxwell's equations, aligned on the equals signs:

$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{aligned}
$$

## Matrices and cases

A rotation by an angle $\theta$:

$$
R(\theta) =
\begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}
$$

The absolute value, defined by cases:

$$
|x| =
\begin{cases}
x & \text{if } x \ge 0 \\
-x & \text{if } x < 0
\end{cases}
$$

## Math in tables

Math works in table cells too:

| Function     | Derivative          | Integral                          |
| :----------- | :------------------ | :-------------------------------- |
| $x^n$        | $n x^{n-1}$         | $\frac{x^{n+1}}{n+1} + C$         |
| $e^x$        | $e^x$               | $e^x + C$                         |
| $\sin x$     | $\cos x$            | $-\cos x + C$                     |
| $\ln x$      | $\frac{1}{x}$       | $x \ln x - x + C$                 |

> [!NOTE]
> MathJax is loaded from a CDN by default. Point `mathjax-processor.src` at
> your own copy to host it yourself.

Next: [[Diagrams as code]].
