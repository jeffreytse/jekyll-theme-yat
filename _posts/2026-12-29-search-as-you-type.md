---
layout: post
title: Search as you type
subtitle: Find any post from the header, with the keyboard or a tap
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, search, yat]
---

Yat has a search box in the header. Results show as you type, with the words
you typed highlighted, and it all runs in the browser: there is no search
server to pay for or keep running. The index is written by Spaceship's search
processor when the site is built. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

## Try it

Press ++slash++ (or ++ctrl+k++, ++cmd+k++ on a Mac) anywhere on this site, or
click the search button in the header, and type `diagram`. Then:

| Key                | What it does                          |
| :----------------- | :------------------------------------ |
| ++up++ ++down++    | Move through the results              |
| ++enter++          | Open the selected post                |
| ++esc++            | Close the search                      |

It is forgiving: `diagarms` finds the diagrams post despite the typo,
`tables` finds `table`, and accents don't matter. When nothing matches, it
suggests a close word ("Did you mean …?") and links to the archives, tags
and categories. Your last searches are kept for next time.

There is also a [search page]({{ "/search/" | relative_url }}) you can link
to, such as [`/search/?q=mathjax`]({{ "/search/?q=mathjax" | relative_url }}).

## Turn it on

Add `search-processor` to Spaceship's processors:

```yaml title="_config.yml"
jekyll-spaceship:
  processors:
    # ... the processors you use
    - search-processor
  search-processor:
    fields: [title, subtitle, date, categories, tags]
    content_limit: 3000   # characters of each post to index, 0 = all
```

The search button then shows in the header. To add the search page, create a
page with the `search` layout:

```yaml title="search.html"
---
layout: search
title: Search
permalink: /search/
search: false   # keeps the search page itself out of results
---
```

## Options

```yaml title="_config.yml"
search:
  enabled: true          # false hides search even when the index exists
  recent: 5              # recent searches to remember, 0 = none
  fuzzy: false           # true loads MiniSearch for stronger typo tolerance
  placeholder: "Search posts, tags, categories"
```

> [!TIP]
> Add `search: false` to the front matter of a post or page to leave it out of
> the results.

That's the end of the tour. Back to [[A tour of Jekyll Spaceship|the start]].
