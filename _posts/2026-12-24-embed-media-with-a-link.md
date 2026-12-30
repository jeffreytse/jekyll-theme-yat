---
layout: post
title: Embed media with a link
subtitle: Videos, music, podcasts, code and recordings, with image syntax
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, media, video]
---

Paste a link to a video, a song or a code playground with the image syntax,
`![](link)`, and Spaceship puts the right player in its place. No embed codes
to copy, and your text stays readable. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

```markdown
![](https://www.youtube.com/watch?v=Ptk_1Dc2iPY)
```

Add `?width=…&height=…` to the link to size a player.

## Video

YouTube:

![](https://www.youtube.com/watch?v=Ptk_1Dc2iPY)

Vimeo:

![](https://vimeo.com/263856289)

A video file, with a poster image:

![](https://vjs.zencdn.net/v/oceans.mp4?poster=https://vjs.zencdn.net/v/oceans.png&width=600)

## Music and podcasts

Spotify:

![](https://open.spotify.com/track/4Dg5moVCTqxAb7Wr8Dq2T5)

SoundCloud:

![](https://soundcloud.com/aviciiofficial/preview-avicii-vs-lenny)

An audio file:

![](https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3)

## Code

A GitHub Gist:

![](https://gist.github.com/octocat/6cad326836d38bd3a7ae)

A CodePen, showing the result next to the HTML:

![](https://codepen.io/chriscoyier/pen/gfdDu?default-tab=html,result&height=400)

A terminal session recorded with asciinema:

![](https://asciinema.org/a/335480)

> [!NOTE]
> Spaceship also embeds DailyMotion, Spotify podcasts, CodeSandbox, Loom and
> Bilibili links. See the
> [media usage](https://github.com/jeffreytse/jekyll-spaceship#5-media-usage)
> for all of them.

Next: [[Alerts, tabs and code titles]].
