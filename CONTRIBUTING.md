# Contributing

Issues and pull requests are greatly appreciated. See the
[README](README.md#-contributing) for setting up the theme and running the
tests.

## Branches

The project follows gitflow:

- `develop` is where work is merged. Branch from it (`feature/<name>` for a
  feature or a fix) and open your pull request against `develop`.
- `master` holds the released theme, and the live demo is deployed from it.
  It changes only when a release is made, or for a hotfix.
- A hotfix for a released version is branched from `master`
  (`hotfix/<name>`), merged into `master` by pull request and released
  (see [Releasing](#releasing), from step 2); the release merges it back into
  `develop`.

With [git-flow](https://github.com/nvie/gitflow) installed, `git flow init -d`
sets these names up (then `git config gitflow.prefix.versiontag v`), and
`git flow feature start <name>` starts a feature branch from `develop`.
Finish features with a pull request rather than `git flow feature finish`.

## Commit messages

Commit messages and pull request titles follow
[Conventional Commits](https://www.conventionalcommits.org/):
`<type>[(scope)][!]: <subject>`, for example `feat(search): search posts as
you type` or `fix: keep the post nav on one line`. The types are `feat`,
`fix`, `perf`, `revert`, `docs`, `ci`, `test`, `refactor`, `style`, `build`
and `chore`; add `!` (or a `BREAKING CHANGE:` footer) for a breaking change.
Both are checked on every pull request: its title, because a squash-merged
pull request's title becomes its commit message, and each of its commits,
because a rebase-merged one keeps them. Squash `fixup!` commits before
merging.

These messages make the changelog: `feat`, `fix`, `perf` and `revert`
commits are listed in `CHANGELOG.md` and pick the next version (`feat` a
minor version, `fix` and `perf` a patch, a breaking change a major one).

## Releasing

Releases are made by [release-please](https://github.com/googleapis/release-please),
only when a maintainer decides to release: nothing opens a release pull
request on its own.

1. **Merge `develop` into `master`.** Open a pull request from `develop` to
   `master` titled `chore: release`, and merge it with a merge commit (not
   squash), so every commit, with its message, reaches `master`.
2. **Open the release pull request.** Run the workflow by hand
   (Actions → release-please → Run workflow, or
   `gh workflow run release-please.yml`). It opens, or updates, a pull
   request titled `chore(master): release X.Y.Z` with:
   - the next version, worked out from the commits since the last release,
     or the one given in the workflow's **version** field (for example
     `2.0.0`; `gh workflow run release-please.yml -f version=2.0.0`), which
     adds an empty `chore: release X.Y.Z` commit with a `Release-As` footer
     to `master`;
   - the new section of `CHANGELOG.md`, listing those commits;
   - the bump of `spec.version` in `jekyll-theme-yat.gemspec` (the line
     marked `x-release-please-version`).
3. **Merge the release pull request.** Right after:
   - the `vX.Y.Z` tag and the GitHub release, with the changelog as its
     notes, are created;
   - the gem is pushed to [RubyGems](https://rubygems.org/gems/jekyll-theme-yat);
   - `master` is merged back into `develop`, so `develop` has the new
     version and changelog;
   - the live demo is deployed from `master`.

Don't edit `CHANGELOG.md` or the gemspec version by hand: release-please
would overwrite them.

The release pull request is opened with `GITHUB_TOKEN`, which doesn't start
other workflows, so the tests don't run on it. Add a `RELEASE_PLEASE_TOKEN`
secret (a token that can write contents and pull requests) to have them run,
or run them by hand before merging.

### Release notes

The workflow rewrites the notes of each new GitHub release
(`.github/scripts/release_notes.py`): a `# 🚀 Release vX.Y.Z` title and an
introduction; the `✨ Features`, `🐛 Bug Fixes` and `⚡ Performance` sections
with `(#PR) (sha)` references; then `### 🔑 Highlights`, a line recommending
the upgrade, and the **Full Changelog** link. Then edit the release to polish
them: rewrite the introduction and the highlights, and group many fixes by
area. Only the GitHub release is edited; `CHANGELOG.md` keeps the generated
text.

To change the changelog line of a merged pull request, add this to that pull
request's description; the release pull request picks it up when the
workflow is next run by hand:

```text
BEGIN_COMMIT_OVERRIDE
fix: the corrected message
END_COMMIT_OVERRIDE
```

### Publishing the gem

The gem is pushed with RubyGems
[trusted publishing](https://guides.rubygems.org/trusted-publishing/), so no
API key is stored in the repository. It needs a trusted publisher, set up
once by a gem owner on RubyGems.org (the gem → Trusted publishers → Create),
with:

- repository owner: `jeffreytse`
- repository name: `jekyll-theme-yat`
- workflow filename: `release-please.yml`
- environment: leave empty

Without it the `gem` job fails, and the gem can be pushed by hand from the
release tag: `gem build jekyll-theme-yat.gemspec` then
`gem push jekyll-theme-yat-X.Y.Z.gem`.
