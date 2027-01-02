---
layout: post
title: Night mode, colors and translation
subtitle: Make the theme yours, and readable for everyone
author: Jeffrey Tse
categories: yat
tags: [yat, night-mode, color]
---

Yat looks good out of the box, and a few settings make it match your brand.
Part of the Yat theme series, after [[Pin posts, badges and excerpts]].

## Night mode

Click the sun or moon in the header to switch between light and dark. By
default, the site follows the light or dark setting of the reader's system, and
a reader's choice wins for the rest of the visit:

```yaml title="_config.yml"
night_mode: "auto"   # auto, clock, manual, on or off
```

| Value    | Behavior                                                            |
| :------- | :------------------------------------------------------------------ |
| `auto`   | Follows the reader's system; their choice here lasts for the visit  |
| `clock`  | Dark from 19:00 to 07:00; the reader's choice lasts for the visit   |
| `manual` | Starts light; the reader's choice is remembered on every visit      |
| `on`     | Starts dark                                                         |
| `off`    | Starts light                                                        |

## Colors

The brand color is used for links, buttons and highlights. Pick one of three,
or any color:

```yaml title="_config.yml"
brand_color: orangered   # orangered (#ff5100), greatgold (#f2cb05),
                         # greenblue (#389092), or e.g. "#1a8e42"
```

Text in the brand color, such as links, gets a darker or lighter shade of it
when it would be hard to read on the background.

The theme color is the background of the page:

```yaml title="_config.yml"
theme_color: snowwhite   # snowwhite, spacegrey, coolblack, or e.g. "#882250"
```

Also change how selected text looks:

```yaml title="_config.yml"
selection:
  color: "#ffffff"
  background_color: "#ff5100"
```

## Code badges

Code blocks show their language in a badge at the top right, as in the blocks
on this page. It has the brand color, unless you choose another:

```yaml title="_config.yml"
code_badge:
  enabled: "true"
  color: "#fff"
  background_color: "#d04200"
  text_transform: "uppercase"   # uppercase, lowercase or capitalize
```

## Translation

The flag in the header translates the page with Google Translate. Choose the
languages:

```yaml title="_config.yml"
lang: "en"   # the language your posts are written in
translate_langs:
  - lang: en
    img: https://flagcdn.io/flags/4x3/us.svg
    text: English
  - lang: fr
    img: https://flagcdn.io/flags/4x3/fr.svg
    text: French
  - lang: zh-CN
    img: https://flagcdn.io/flags/4x3/cn.svg
    text: Chinese (Simplified)
```

Language codes are those of
[Google Translate](https://cloud.google.com/translate/docs/languages).

## Header and width

```yaml title="_config.yml"
header_transparent: true   # false for a solid header over banners
content_width: "920px"     # width of the text column
header_pages:              # the pages linked in the header, in order
  - index.html
  - archives.html
  - categories.html
  - tags.html
  - about.html
```

Next: [[Comments and other options]].
