#!/bin/sh
# Checks that a commit message follows Conventional Commits:
#   <type>[(scope)][!]: <subject>    e.g. "fix(search): keep focus in the field"
# usage: check_commit_message.sh <file with the message>
# CI runs it on every commit of a pull request (.github/workflows/pr-title.yml).
# Merge and revert commits pass; fixup!/squash! commits fail, as they should
# be squashed before merging. See CONTRIBUTING.md.

types='feat|fix|perf|revert|docs|ci|test|refactor|style|build|chore'

# The subject: the first line that isn't a comment
subject=$(sed -n '/^[^#]/{p;q;}' "$1")

case $subject in
  '') echo 'error: the commit message is empty.' >&2; exit 1 ;;
  'Merge '*|'Revert "'*) exit 0 ;;
  'fixup! '*|'squash! '*|'amend! '*)
    echo "error: \"$subject\" should be squashed into the commit it fixes before merging." >&2
    exit 1 ;;
esac

if printf '%s\n' "$subject" | grep -Eqx "($types)(\([a-z0-9._/-]+\))?!?: [^ ].*"; then
  exit 0
fi

cat >&2 <<MSG
error: the commit message doesn't follow Conventional Commits:

  $subject

Write it as <type>[(scope)][!]: <subject>, with type one of
${types}, for example:

  fix(search): keep focus in the field after closing results

See CONTRIBUTING.md.
MSG
exit 1
