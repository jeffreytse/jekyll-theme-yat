---
layout: post
title: Banners that set the mood
subtitle: An image, a looping video or a color, at the top of any page
author: Jeffrey Tse
categories: yat
tags: [yat, banner]
banner:
  video: https://vjs.zencdn.net/v/oceans.mp4
  image: https://vjs.zencdn.net/v/oceans.png
  loop: true
  volume: 0
  start_at: 2
  opacity: 0.75
  background: "#000"
  height: "72vh"
  min_height: "38vh"
  heading_style: "font-size: 3.4em; font-weight: bold"
  subheading_style: "color: #9fe3ff"
  info: "Sample video from Video.js"
  info_link: https://videojs.com
---

The banner above is a muted, looping video, with its first frame as the image
shown while it loads. Any page or post can have a banner, and every part of it
can be set in the front matter. This post is part of the Yat theme series,
which starts with [[Banners that set the mood|banners]] and goes on with
[[Pin posts, badges and excerpts]], [[Night mode, colors and translation]] and
[[Comments and other options]].

## An image banner

The simplest banner is an image. The home page of this site has one:

```yaml title="index.html"
---
layout: home
title: Home
banner: "/assets/images/banners/home.jpeg"
---
```

## A video banner

Give a video, and an image for the time before it plays:

```yaml title="_posts/2026-12-10-banners-that-set-the-mood.md"
banner:
  video: https://vjs.zencdn.net/v/oceans.mp4
  image: https://vjs.zencdn.net/v/oceans.png   # shown until the video plays
  loop: true        # play again at the end
  volume: 0         # no sound
  start_at: 2       # start two seconds in
```

The video always starts muted, and a button in the corner of the banner lets
visitors turn the sound on and off. Set `volume`, from 0 to 1, to choose how
loud it is. To hide the button and keep the video silent, e.g. because it has
no sound, use:

```yaml
banner:
  mute_button: false
```

A `volume` of 0 hides the button too, as in this post.

## Say where it comes from

Add `info` to explain or credit the image or video. It shows in the
bottom-right corner of the banner, and `info_link` makes it a link:

```yaml
banner:
  info: "Sample video from Video.js"
  info_link: https://videojs.com   # optional
```

A page with its own image or video never shows the `info` of the default
banner in `_config.yml`, so a credit stays with its picture.

## Style it

| Option             | What it does                                         | Default              |
| :----------------- | :--------------------------------------------------- | :------------------- |
| `opacity`          | Opacity of the image or video, from 0 to 1           | `1.0`                |
| `background`       | Color (or image) behind it, seen through the opacity | `rgba(0, 0, 0, 0.8)` |
| `height`           | Height of the banner                                 | `640px`              |
| `min_height`       | Smallest height, e.g. on small screens               | none                 |
| `heading_style`    | CSS for the title                                    | none                 |
| `subheading_style` | CSS for the subtitle                                 | none                 |
| `info`             | Text that explains or credits the banner             | none                 |
| `info_link`        | Link of the info text                                | none                 |
| `info_style`       | CSS for the info text                                | none                 |

The banner of this post uses:

```yaml
banner:
  opacity: 0.75
  background: "#000"
  height: "72vh"
  min_height: "38vh"
  heading_style: "font-size: 3.4em; font-weight: bold"
  subheading_style: "color: #9fe3ff"
```

The [[A tour of Jekyll Spaceship|Spaceship tour]] has another example: an SVG
image over a dark blue background.

## A default for every page

Set `banner` in `_config.yml` to give every page the same banner, then change
it where you want in the front matter:

```yaml title="_config.yml"
banner:
  image: /assets/images/banners/home.jpeg
  opacity: 0.8
  height: "480px"
```

> [!TIP]
> Keep the heading readable: a darker `background` with an `opacity` below 1
> makes white text stand out on a busy photo.

Next: [[Pin posts, badges and excerpts]].
