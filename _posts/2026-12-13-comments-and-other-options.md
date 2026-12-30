---
layout: post
title: Comments and other options
subtitle: Comments, analytics, a photo viewer and the footer
author: Jeffrey Tse
categories: yat
tags: [yat, comments]
---

The last post of the Yat theme series, after
[[Night mode, colors and translation]]. Scroll to the end of this post to see
the comments, powered by [Utterances](https://utteranc.es/).

## Comments

Yat supports three comment systems. Set up one of them in `_config.yml`:

=== "Utterances"

    Comments are GitHub issues of a public repository, so readers sign in
    with GitHub and there is no database. Install the
    [utterances app](https://github.com/apps/utterances) on the repository
    first. This site uses:

    ```yaml title="_config.yml"
    utterances:
      repo: "jeffreytse/jekyll-theme-yat"
      issue_term: "pathname"   # one issue per page
      label: "utterances comment"
      theme: "github-light"
      follow_site_theme: true  # dark comments in night mode
    ```

=== "Disqus"

    ```yaml title="_config.yml"
    disqus:
      shortname: "your-disqus-shortname"
      enable_comments: true
      enable_recommendations: false   # posts recommended by Disqus
    ```

=== "Gitment"

    ```yaml title="_config.yml"
    gitment:
      username: "your GitHub username"
      repo: "the repository to store comments"
      client_id: "your OAuth app client ID"
      client_secret: "your OAuth app client secret"
    ```

Turn comments off for one post in its front matter:

```yaml
comments: false
```

## Photo viewer

Click an image in a post to see it full screen, with
[PhotoSwipe](https://photoswipe.com/). Try it:

![A starry sky with a ringed planet]({{ "/assets/images/banners/spaceship.svg" | relative_url }})

Its options:

```yaml title="_config.yml"
photo_previewer:
  gallery: "section.main"
  children: "a.photo-swipe"
  bgOpacity: 0.8
```

## Analytics

Add your Google Analytics 4 measurement ID:

```yaml title="_config.yml"
google_analytics: G-XXXXXXXXXX
```

## Footer

The copyright line can use placeholders:

```yaml title="_config.yml"
copyright: "Copyright (c) 2017-{currentYear} {author}"
```

`{currentYear}` is the year the site is built and `{author}` is `site.author`.

## Back to top

The arrow at the bottom right scrolls back to the top. Change its colors:

```yaml title="_config.yml"
click_to_top:
  light:
    background_color: "white"
    color: "#454545"
  dark:
    background_color: "#34323d"
    color: "#bbb"
```

## Hide parts of a post

A post can hide its header, navigator (previous and next posts) or comments:

```yaml
hidden: [navigator, comments]
```

And `sidebar: []` removes the sidebar with the table of contents.

That's the end of the series. Back to [[Banners that set the mood|the start]],
or see what [[A tour of Jekyll Spaceship|Jekyll Spaceship]] adds.
