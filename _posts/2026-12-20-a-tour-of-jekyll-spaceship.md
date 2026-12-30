---
layout: post
title: A tour of Jekyll Spaceship
subtitle: Tables, math, diagrams, media, alerts, tabs and more, from plain text
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, overview]
top: 2
banner:
  image: /assets/images/banners/spaceship.svg
  opacity: 0.9
  background: "#0b1026"
  height: "68vh"
  min_height: "38vh"
  heading_style: "font-size: 3.6em; font-weight: bold"
  subheading_style: "color: #ffd7b0"
---

Yat is built to work with [Jekyll Spaceship](https://github.com/jeffreytse/jekyll-spaceship),
a plugin that teaches Jekyll a lot of things it cannot do on its own. You keep
writing plain text in your posts; Spaceship turns it into tables with merged
cells, typeset math, diagrams, embedded players, GitHub-style alerts, tabs and
more, while the site is built.

This series shows each of them on this demo site. Every post shows the source
next to the result, so you can copy what you need.

> [!TIP] Everything here is turned on in this site's `_config.yml`
> Copy the `jekyll-spaceship:` part of it to your own site to get the same
> features. Most of them are on by default.

## The series

| Post | What it shows |
| :--- | :------------ |
| [[Tables that do more]] | Merged cells, multiline cells, alignment, Markdown in cells |
| [[Math with MathJax]] | Inline and display equations |
| [[Diagrams as code]] | Mermaid, PlantUML, Graphviz, D2 and other Kroki diagrams |
| [[Embed media with a link]] | YouTube, Vimeo, Spotify, SoundCloud, Gists, CodePen and plain video and audio |
| [[Alerts, tabs and code titles]] | Callouts, content tabs and titled code blocks |
| [[Small touches]] | Keyboard keys, emoji, highlights, figures, heading links, GitHub references |
| [[Maps and 3D models]] | GeoJSON, TopoJSON and STL rendered in the page |
| [[Search as you type]] | Yat's search box, built from Spaceship's search index |

The links above are wiki links: `[[Tables that do more]]` finds the post by its
title, so links keep working when a post's URL changes.

## Set it up

=== "Gem-based theme"

    ```ruby title="Gemfile"
    gem "jekyll-theme-yat"

    group :jekyll_plugins do
      gem "jekyll-spaceship"
    end
    ```

=== "Remote theme"

    ```ruby title="Gemfile"
    gem "jekyll-remote-theme", group: :jekyll_plugins
    gem "jekyll-spaceship", group: :jekyll_plugins
    ```

    ```yaml title="_config.yml"
    remote_theme: jeffreytse/jekyll-theme-yat
    plugins:
      - jekyll-remote-theme
    ```

Then list the processors you want. The list replaces Spaceship's default one,
so keep the ones you use:

```yaml title="_config.yml"
jekyll-spaceship:
  processors:
    - table-processor
    - mathjax-processor
    - mermaid-processor
    - alert-processor
    - code-processor
    - tabs-processor
    - media-processor
    - emoji-processor
    - search-processor   # turns on Yat's search box
```

> [!IMPORTANT]
> GitHub Pages only builds sites with [its own list of plugins](https://pages.github.com/versions/).
> To use Spaceship there, build the site with
> [jekyll-deploy-action](https://github.com/jeffreytse/jekyll-deploy-action),
> as this demo does.

Ready? Start with [[Tables that do more|the tables]].
