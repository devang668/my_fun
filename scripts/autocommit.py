#!/usr/bin/env python3
import os
import signal
import subprocess
import sys
import time
from datetime import datetime

POLL_SECONDS = 5
SETTLE_SECONDS = 10
CONFLICT_CODES = {"DD", "AU", "UD", "UA", "DU", "AA", "UU"}

REPO = subprocess.run(
    ["git", "rev-parse", "--show-toplevel"],
    text=True,
    capture_output=True,
).stdout.strip()
LOG = os.path.join(REPO, ".git", "autocommit.log")


def run(*args):
    return subprocess.run(["git", *args], text=True, capture_output=True, cwd=REPO)


def log(message):
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(LOG, "a", encoding="utf-8") as fh:
        fh.write(f"[{stamp}] {message}\n")


def snapshot():
    result = run("status", "--porcelain")
    if result.returncode != 0:
        log(f"git status failed: {result.stderr.strip()}")
        return None
    return result.stdout


def has_conflict(status_text):
    return any(line[:2] in CONFLICT_CODES for line in status_text.splitlines())


def repo_busy():
    git_dir = run("rev-parse", "--git-dir").stdout.strip()
    if not git_dir:
        return True
    if not os.path.isabs(git_dir):
        git_dir = os.path.join(REPO, git_dir)
    markers = (
        "index.lock",
        "rebase-merge",
        "rebase-apply",
        "MERGE_HEAD",
        "CHERRY_PICK_HEAD",
    )
    return any(os.path.exists(os.path.join(git_dir, m)) for m in markers)


def autocommit():
    run("add", "-A")
    message = "chore(auto): 自动提交 " + datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    result = run("commit", "-m", message)
    if result.returncode == 0:
        log("committed: " + result.stdout.strip().splitlines()[0])
        return True
    log("commit skipped: " + (result.stdout + result.stderr).strip())
    return False


def main():
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    log(f"watcher started (poll={POLL_SECONDS}s, settle={SETTLE_SECONDS}s)")

    previous = snapshot() or ""
    changed_at = time.monotonic()
    failed_signature = None

    while True:
        time.sleep(POLL_SECONDS)
        current = snapshot()
        if current is None:
            continue
        if current != previous:
            previous = current
            changed_at = time.monotonic()
            failed_signature = None
            continue
        if not current:
            continue
        if time.monotonic() - changed_at < SETTLE_SECONDS:
            continue
        if has_conflict(current):
            if failed_signature != current:
                log("conflict detected, waiting for manual resolution")
                failed_signature = current
            continue
        if failed_signature == current:
            continue
        if repo_busy():
            continue
        if autocommit():
            previous = snapshot() or ""
            changed_at = time.monotonic()
        else:
            failed_signature = current


if __name__ == "__main__":
    main()