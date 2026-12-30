---
layout: post
title: Alerts, tabs and code titles
subtitle: The building blocks of good documentation, in plain text
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, alert, tabs, code]
---

Docs and tutorials need a few things plain Markdown lacks: callouts that stand
out, tabs for each platform, and code blocks that say which file they belong
to. Spaceship uses the same syntax as GitHub, Obsidian and MkDocs, so what you
write elsewhere renders the same here. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

## Alerts

A quote whose first line is `[!TYPE]` becomes an alert, as on GitHub:

```markdown
> [!NOTE]
> Useful information that readers should know, even when skimming.
```

> [!NOTE]
> Useful information that readers should know, even when skimming.

> [!TIP]
> Helpful advice for doing things better or more easily.

> [!IMPORTANT]
> Key information readers need to reach their goal.

> [!WARNING]
> Urgent information that needs attention to avoid problems.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.

### Your own titles

Text after the type replaces the title, and an alert can be only a title:

```markdown
> [!TIP] Rebuild faster with the *cache*
> Spaceship reuses pages that didn't change: `cache: true` is the default.

> [!SUCCESS] The site was deployed
```

> [!TIP] Rebuild faster with the *cache*
> Spaceship reuses pages that didn't change: `cache: true` is the default.

> [!SUCCESS] The site was deployed

### Foldable alerts

A `-` after the type folds the alert, a `+` makes it foldable but open. They
need no JavaScript:

```markdown
> [!FAQ]- Does Yat work on GitHub Pages?
> Yes. To use plugins such as Spaceship, build it with jekyll-deploy-action.

> [!EXAMPLE]+ An open example
> Click the title to fold it.
```

> [!FAQ]- Does Yat work on GitHub Pages?
> Yes. To use plugins such as Spaceship, build it with
> [jekyll-deploy-action](https://github.com/jeffreytse/jekyll-deploy-action).

> [!EXAMPLE]+ An open example
> Click the title to fold it.

### More types

Obsidian's callout types work too: `abstract`, `info`, `todo`, `success`,
`question`, `failure`, `danger`, `bug`, `example` and `quote`.

> [!ABSTRACT] TL;DR
> Alerts make the important parts of a page easy to find.

> [!BUG]
> Search results flickered on slow connections. Fixed in the next release.

> [!QUOTE] Antoine de Saint-Exupéry
> Perfection is achieved, not when there is nothing more to add, but when
> there is nothing left to take away.

## Content tabs

A line `=== "Label"` starts a tab, and its content is indented four spaces.
Tabs switch without JavaScript, and with the arrow keys:

````markdown
=== "macOS"

    ```sh
    brew install ruby
    gem install jekyll bundler
    ```

=== "Ubuntu"

    ```sh
    sudo apt install ruby-full build-essential
    gem install jekyll bundler
    ```
````

=== "macOS"

    ```sh
    brew install ruby
    gem install jekyll bundler
    ```

=== "Ubuntu"

    ```sh
    sudo apt install ruby-full build-essential
    gem install jekyll bundler
    ```

=== "Windows"

    Install Ruby with the [RubyInstaller](https://rubyinstaller.org/) (with
    the DevKit), then:

    ```powershell
    gem install jekyll bundler
    ```

Tabs can hold any content, such as tables or lists. `===+` picks the tab shown
first:

=== "Light"

    | Setting     | Value   |
    | :---------- | :------ |
    | Background  | White   |
    | Text        | #111111 |

===+ "Dark"

    | Setting     | Value   |
    | :---------- | :------ |
    | Background  | #1e1e1e |
    | Text        | #e8e8e8 |

## Code block titles

Add `title="…"` after the language to label a code block with its file name:

````markdown
```yaml title="_config.yml"
theme: jekyll-theme-yat
plugins:
  - jekyll-spaceship
```
````

```yaml title="_config.yml"
theme: jekyll-theme-yat
plugins:
  - jekyll-spaceship
```

```html title="_includes/extra/head.html"
<link rel="preconnect" href="https://fonts.googleapis.com">
```

```sh title="Terminal"
bundle exec jekyll serve --livereload
```

Next: [[Small touches]].
