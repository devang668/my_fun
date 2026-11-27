#!/bin/sh
set -eu

branch=$(git symbolic-ref --short HEAD)
remote="${1:-origin}"

git fetch "$remote" "$branch"
if git rev-parse --verify --quiet "refs/remotes/$remote/$branch" >/dev/null; then
  git pull --rebase --autostash "$remote" "$branch"
fi
git push "$remote" "$branch"