# scripts · 仓库自动化工具链

本仓库的自动提交 / 自动同步脚本，让每次改动都能自动 commit 并 push 到 `origin`（这样即使开发环境随时销毁，代码也已推到 GitHub）。

## 文件

| 文件 | 说明 |
|------|------|
| `autocommit.py` | 后台轮询工作区，检测到改动后自动 `git add -A` + commit；运行日志写入 `.git/autocommit.log` |
| `git-sync.sh` | 手动同步：`fetch` + `pull --rebase --autostash` + `push` |
| `install-git-hooks.sh` | 安装 git hook：把 `core.hooksPath` 指到 `.githooks/`，使每次提交后由 `post-commit` 自动推送 |

## 工作方式

1. `autocommit.py` 每隔数秒检查 `git status`；有改动、且仓库不处于冲突/rebase/lock 状态时，自动提交。
2. 提交后由 `.githooks/post-commit` 钩子触发 `git-sync.sh`，自动 fetch + rebase + push。
3. 同步日志：`.git/auto-sync.log`；自动提交日志：`.git/autocommit.log`。

## 安装（新环境）

```bash
# 1. 安装并启用 git hooks
sh scripts/install-git-hooks.sh

# 2. 后台启动自动提交（或由平台的后台终端管理）
python3 scripts/autocommit.py
```

手动同步一次：

```bash
sh scripts/git-sync.sh origin
```
