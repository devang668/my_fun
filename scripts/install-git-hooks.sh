#!/bin/sh
set -eu

repo_root=$(git rev-parse --show-toplevel)
cd "$repo_root"

chmod +x .githooks/post-commit scripts/git-sync.sh
git config core.hooksPath .githooks

echo "core.hooksPath -> .githooks"
echo "post-commit 将在每次提交后自动 fetch + pull --rebase + push"