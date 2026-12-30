---
layout: post
title: Small touches
subtitle: Keyboard keys, emoji, highlights, figures, heading links and GitHub references
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, emoji, keys]
---

None of these is big on its own, but together they make a page nicer to read.
Part of [[A tour of Jekyll Spaceship|the Spaceship tour]].

## Keyboard keys

Write keys between `++`, as in MkDocs:

```markdown
Press ++slash++ or ++ctrl+k++ to search, and ++esc++ to close it.
On a Mac, copy with ++cmd+c++ and paste with ++cmd+v++.
```

Press ++slash++ or ++ctrl+k++ to search, and ++esc++ to close it.
On a Mac, copy with ++cmd+c++ and paste with ++cmd+v++.

## Emoji

GitHub's emoji codes work: `:rocket:` `:sparkles:` `:tada:` give
:rocket: :sparkles: :tada:, and `:+1:` gives :+1:.

## Highlights

`==text==` highlights text:

```markdown
The deadline moved to ==Friday==, so ==**bring the slides**== on Thursday.
```

The deadline moved to ==Friday==, so ==**bring the slides**== on Thursday.

## Lists that are not lists

A line starting with a number and a dot becomes a list in Markdown, even when
it should not. Escape the dot's number with `\`:

```markdown
\1984. A great year for home computers.
```

\1984. A great year for home computers.

## Figures with captions

An image with a title, alone in its paragraph, becomes a figure with a
caption:

```markdown
![A starry sky with a ringed planet](/assets/images/banners/spaceship.svg "The banner of this series, drawn in SVG")
```

![A starry sky with a ringed planet]({{ "/assets/images/banners/spaceship.svg" | relative_url }} "The banner of this series, drawn in SVG")

Local images also get their `width` and `height` set while the site is
built, so the page doesn't jump while they load, and images further down a
page load only when the reader gets near them.

## Links to headings

Hover a heading on this page: a `#` appears next to it. It links to that
section, so you can copy a link to share. On phones it is always shown.

## GitHub references

Release notes and project news often mention issues, pull requests, people
and commits. They are linked as GitHub does:

```markdown
Search was asked for in #32 and added in #194 (4b176ac), by @jeffreytse.
It builds on jekyll-spaceship's search index from jeffreytse/jekyll-spaceship#114.
```

Search was asked for in #32 and added in #194 (4b176ac), by @jeffreytse.
It builds on jekyll-spaceship's search index from jeffreytse/jekyll-spaceship#114.

## Wiki links

Link another post or page by its title with `[[…]]`, as in Obsidian:
`[[About]]` gives [[About]], and `[[Math with MathJax|the math post]]` gives
[[Math with MathJax|the math post]]. A link to a heading works too:
[[Tables that do more#Merge cells]].

## Markdown inside HTML

Add `markdown="1"` to an HTML element and the Markdown inside it is rendered:

```html
<details markdown="1">
<summary>What's inside?</summary>

A table, a list and *emphasis*, all in Markdown.
</details>
```

<details markdown="1">
<summary>What's inside?</summary>

| Inside   | Works |
| :------- | :---- |
| Tables   | Yes   |
| Lists    | Yes   |

* and *emphasis*, all in Markdown.
</details>

Next: [[Maps and 3D models]].
