---
layout: post
title: Diagrams as code
subtitle: Mermaid, PlantUML, Graphviz, D2 and more, written as text
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, diagram, mermaid, plantuml]
---

Diagrams written as text live next to your words, are easy to change and
review, and never go out of date as a screenshot does. Spaceship draws
[Mermaid](https://mermaid.js.org/), [PlantUML](https://plantuml.com/) and,
through [Kroki](https://kroki.io/), Graphviz, D2, WaveDrom, Vega-Lite and
twenty more languages. Part of [[A tour of Jekyll Spaceship|the Spaceship tour]].

## Mermaid

Name the code block `mermaid!`:

<div class="language-text highlighter-rouge"><div class="highlight"><pre class="highlight"><code>&#96;&#96;&#96;mermaid!
flowchart LR
  write[Write a post] --&gt; build[jekyll build]
  build --&gt; spaceship([Jekyll Spaceship])
  spaceship --&gt; html[HTML with diagrams]
  html --&gt; deploy[(GitHub Pages)]
&#96;&#96;&#96;
</code></pre></div></div>

```mermaid!
flowchart LR
  write[Write a post] --> build[jekyll build]
  build --> spaceship([Jekyll Spaceship])
  spaceship --> html[HTML with diagrams]
  html --> deploy[(GitHub Pages)]
```

A sequence diagram of a reader searching this site:

```mermaid!
sequenceDiagram
  actor Reader
  participant Page
  participant Index as elastic-search.json
  Reader->>Page: Press "/" and type
  Page->>Index: Load the index (once)
  Index-->>Page: Posts, tags, text
  Page-->>Reader: Results as you type
  Reader->>Page: Enter
  Page-->>Reader: Open the post
```

A plan as a Gantt chart:

```mermaid!
gantt
  title Writing a series
  dateFormat YYYY-MM-DD
  section Draft
    Outline           :done,    a1, 2026-12-01, 3d
    First drafts      :done,    a2, after a1, 7d
  section Polish
    Diagrams and math :active,  b1, 2026-12-11, 5d
    Review            :         b2, after b1, 3d
  section Publish
    One post a day    :         c1, 2026-12-20, 10d
```

And a pie chart:

```mermaid!
pie title Where the words go
  "Prose" : 62
  "Code" : 21
  "Tables" : 9
  "Diagrams" : 8
```

## PlantUML

Wrap PlantUML between `@startuml` and `@enduml`, or name a code block
`plantuml!`:

@startuml
skinparam monochrome true
actor Writer
rectangle "Jekyll" {
  usecase "Render Markdown" as render
  usecase "Run plugins" as plugins
}
rectangle "Jekyll Spaceship" {
  usecase "Tables" as tables
  usecase "Diagrams" as diagrams
  usecase "Search index" as search
}
Writer --> render
render --> plugins
plugins --> tables
plugins --> diagrams
plugins --> search
@enduml

## Graphviz

With the Kroki processor, a `graphviz` (or `dot`) code block becomes a
diagram:

<div class="language-text highlighter-rouge"><div class="highlight"><pre class="highlight"><code>&#96;&#96;&#96;graphviz
digraph gitflow {
  rankdir=LR; node [shape=box, style=rounded];
  feature -&gt; develop [label="pull request"];
  develop -&gt; master [label="release"];
  hotfix -&gt; master;
  master -&gt; develop [label="back-merge"];
}
&#96;&#96;&#96;
</code></pre></div></div>

```graphviz
digraph gitflow {
  rankdir=LR; node [shape=box, style=rounded];
  feature -> develop [label="pull request"];
  develop -> master [label="release"];
  hotfix -> master;
  master -> develop [label="back-merge"];
}
```

## D2

```d2
direction: right
browser: Browser {shape: rectangle}
cdn: CDN {shape: cloud}
site: Static site {shape: page}
browser -> cdn: GET /post.html
cdn -> site: cache miss
site -> cdn: HTML
cdn -> browser: HTML
```

## WaveDrom

Timing diagrams for hardware:

```wavedrom
{ "signal": [
  { "name": "clk",  "wave": "p......." },
  { "name": "req",  "wave": "0.1..0.." },
  { "name": "ack",  "wave": "0..1..0." },
  { "name": "data", "wave": "x..=.x..", "data": ["0xAB"] }
]}
```

## Vega-Lite

Charts from data:

```vegalite
{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "description": "Posts per year on this demo site",
  "data": { "values": [
    { "year": "2015", "posts": 2 }, { "year": "2016", "posts": 4 },
    { "year": "2017", "posts": 6 }, { "year": "2018", "posts": 2 },
    { "year": "2026", "posts": 9 }
  ]},
  "mark": { "type": "bar", "color": "#fc6423" },
  "encoding": {
    "x": { "field": "year", "type": "ordinal", "title": "Year" },
    "y": { "field": "posts", "type": "quantitative", "title": "Posts" }
  }
}
```

> [!TIP]
> Diagrams are drawn by public servers (mermaid.ink, plantuml.com, kroki.io)
> by default. Set `mode: pre-fetch` on a processor to put the SVG in the page
> while building, or point `src` at your own server.

Next: [[Embed media with a link]].
