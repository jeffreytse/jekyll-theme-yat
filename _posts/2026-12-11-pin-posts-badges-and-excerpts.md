---
layout: post
title: Pin posts, badges and excerpts
subtitle: Decide what readers see first on your home page
author: Jeffrey Tse
categories: yat
tags: [yat, home]
excerpt_image: /assets/images/banners/spaceship.svg
---

The home page lists your posts, newest first, each with an excerpt, an image,
the date and the reading time. A few settings change what comes first and how
each post looks. Part of the Yat theme series, after
[[Banners that set the mood]].

## Pin a post

Add `top` to a post's front matter to keep it above the others, with a
**TOP** badge. Posts with a smaller number come first:

```yaml
top: 1
```

On this site, [[Welcome to Jekyll!]] is pinned with `top: 1` and
[[A tour of Jekyll Spaceship]] with `top: 2`.

## The NEW badge

Posts of the last 30 days show a **NEW** badge. It disappears once the post's
link is visited, so returning readers see at a glance what they haven't read.
Change the number of days, or use `0` for no badge:

```yaml title="_config.yml"
new_badge_days: 30
```

The days count back from when the site was built.

## Excerpt images

Each post in the list shows an image: the first image of the post, or the one
you set with `excerpt_image`. This post sets one:

```yaml
excerpt_image: /assets/images/banners/spaceship.svg
```

Use `NO_EXCERPT_IMAGE` for a post that should have no image in the list:

```yaml
excerpt_image: NO_EXCERPT_IMAGE
```

Posts without any image get `excerpt.default_image`.

## The layout of the list

These options change every post in the list:

```yaml title="_config.yml"
excerpt:
  default_image: /assets/images/default-image.jpeg
  image_style: z          # none, left, right, top, z or z-reverse
  image_width: 38.2%
  image_height: 160px
  text_size: 350          # words of the excerpt
```

| `image_style` | Image position                                     |
| :------------ | :------------------------------------------------- |
| `z`           | Alternates right and left, like a Z (the default)  |
| `z-reverse`   | Alternates left and right                          |
| `left`        | Always on the left                                 |
| `right`       | Always on the right                                |
| `top`         | Above the text                                     |
| `none`        | No images                                          |

## Pages of posts

With many posts, split the list into pages. This site shows eight posts a
page:

```yaml title="_config.yml"
paginate: 8
```

## The date format

Dates use `yat.date_format`, with the
[Liquid date format](https://shopify.github.io/liquid/filters/date/):

```yaml title="_config.yml"
yat:
  date_format: "%b %d, %Y"   # Dec 11, 2026
```

Next: [[Night mode, colors and translation]].
