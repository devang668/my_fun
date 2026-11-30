# User Instruction Memory

This file records user instructions, preferences, and teachings for reference in future interactions.

## Format

### User Instruction Entry
[User Instruction Summary]
- Date: [YYYY-MM-DD]
- Context: [Mentioned scenario or time]
- Instructions:
  - [Content of user teaching or instruction, described line by line]

### Project Knowledge Entry
[Project Knowledge Summary]
- Date: [YYYY-MM-DD]
- Context: Discovered by Agent while performing [specific task description]
- Category: [Operations & Deployment|Build Methods|Testing Methods|Troubleshooting & Debugging|Workflow & Collaboration|Environment Configuration]
- Instructions:
  - [Specific knowledge points, described line by line]

## Deduplication Strategy
- Before adding a new entry, check for similar or identical instructions.
- If a duplicate is found, skip the new entry or merge it with the existing one.
- When merging, update the context or date information.
- This helps avoid redundant entries and keeps the memory file tidy.

## Entries

[User Instruction Summary]
- Date: 2026-11-18
- Context: 用户要求把学习笔记持续写入仓库，并说明"每一次都应该推送"
- Category: Workflow & Collaboration
- Instructions:
  - 每次更新笔记（Bei-ming/note.md）或其他文件后，都要立即 git commit 并 push 到 origin/main，不需要用户再次提醒。

[Project Knowledge Summary]
- Date: 2026-11-19
- Context: Discovered by Agent while building the notes web viewer
- Category: Build Methods
- Instructions:
  - 站点必须用 `cd /workspace && python3 server.py` 启动（不是 `python3 -m http.server`），因为编辑保存依赖 server.py 提供的 /api/login、/api/note 接口。
  - 服务端口固定 8000；修改 server.py 后需重启后台终端才生效。
  - 页面入口：/web/index.html（学习笔记）、/ielts/index.html（雅思口语）。
  - server.py 中的 admin/123456 仅为本地预览用的演示账号，不能用于生产环境。
[Project Knowledge Summary]
- Date: 2026-11-20
- Context: Discovered by Agent while installing the self-check skill into the project
- Category: Operations & Deployment
- Instructions:
  - 项目技能安装于 `.opencode/skills/self-check/`，入口页为 `/skills/index.html`，自检报告页为 `/self-check.html`。
  - 扫描命令：`python3 .opencode/skills/self-check/scripts/selfcheck_scan.py`；报告服务器：`python3 .opencode/skills/self-check/scripts/serve_report.py --port 8930 --dir /workspace`。
  - 扫描会跳过 8930 和 >=32768 的动态端口，避免把临时端口计入服务清单。
  - 新增 opencode 技能或修改 `.opencode/` 下的文件后，需要重启 opencode 才能加载。

[Project Knowledge Summary]
- Date: 2026-11-20
- Context: Discovered by Agent while mirroring the self-check skill to the platform skill directory
- Category: Environment Configuration
- Instructions:
  - 平台级技能目录为 `/root/.codingmatrix/project-tpl/.ai-ready/skills/<name>/`，每个技能含 `SKILL.md`、可选 `scripts/`，以及 `.agent-resource-version` 版本标记文件。
  - self-check 技能已同时安装到平台目录，脚本路径为 `/root/.codingmatrix/project-tpl/.ai-ready/skills/self-check/scripts/`。

[User Instruction Summary]
- Date: 2026-11-20
- Context: 用户要求安装 SkillHub 商店并确认设为优先技能安装源
- Category: Environment Configuration
- Instructions:
  - SkillHub CLI 已安装于 `/root/.local/bin/skillhub`（版本 2026.8.5），PATH 需包含 `/root/.local/bin`。
  - 已确认将 SkillHub 设为优先技能安装源：技能搜索/安装/升级时优先 `skillhub`，不可用或无匹配再回退 `clawhub`，安装前先汇总来源、版本与风险供用户确认。
  - 项目技能目录为 `/workspace/.opencode/skills`，安装命令示例：`skillhub install <name> --dir /workspace/.opencode/skills`。
  - 已安装技能：`find-skills`、`skillhub-preference`（另有本地 self-check）。

[Project Knowledge Summary]
- Date: 2026-11-20
- Context: Discovered by Agent while installing github-download skill from SkillHub
- Category: Environment Configuration
- Instructions:
  - SkillHub 会按命名空间安装到 `.opencode/skills/<namespace>/<slug>`，opencode 需要扁平目录，安装后把 `<slug>` 移动到 `.opencode/skills/` 根下并删掉空命名空间目录。
  - github-download 技能位于 `.opencode/skills/github-download/`：Linux 用 `scripts/download.sh <user/repo> [输出目录]`，技能装用 `scripts/install.sh`，Windows 用对应 `.ps1`。
  - 该技能默认把下载结果放在当前目录，下载大仓库（>50MB）时会回退 `git clone --depth 1`。

[Project Knowledge Summary]
- Date: 2026-11-20
- Context: Discovered by Agent while installing art/creative skills from GitHub via github-download
- Category: Environment Configuration
- Instructions:
  - 第三方技能统一装到 `/root/.claude/skills/<name>/`（opencode 会自动加载外部技能），避免把大体积仓库提交进 git。
  - 已安装：claude-drawing、ink-wash-restyle、watercolor-svg、procedural-painting、procedural-realism、procedural-terrain-art。
  - 依赖：`numpy>=1.24`、`Pillow>=10.0`，已用 `pip install --break-system-packages` 装好；缺 CJK 字体时水墨技能会跳过标题与印章。
  - GitHub API 在该环境返回 403，github-download 的 `download.sh` 会因探测分支失败而静默退出；改用 `git clone --depth 1` 下载。
  - 非技能项目 `arts/shan-shui-inf`、`tools/svg-mcp` 已纳入版本库（.gitignore 用 `arts/*`+`!arts/shan-shui-inf/`、`tools/*`+`!tools/svg-mcp/` 只放行这两个）；克隆时先 `mv` 掉内层 `.git`，否则会被当作 gitlink。

[Project Knowledge Summary]
- Date: 2026-11-20
- Context: Discovered by Agent while building the skill registry page
- Category: Workflow & Collaboration
- Instructions:
  - 安装/卸载技能后运行 `python3 skills/build_registry.py` 重新生成 `skills/registry.json`，技能页 `/skills/index.html` 会自动读取并展示。
  - 页面入口：`/skills/index.html`（技能登记 + self-check 说明）、`/self-check.html`（自检报告）。

[Project Knowledge Summary]
- Date: 2026-11-27
- Context: Discovered by Agent while wiring automatic git sync for the repository
- Category: Workflow & Collaboration
- Instructions:
  - 提交后自动同步由 `.githooks/post-commit` 完成：fetch → `pull --rebase --autostash` → push，日志写入 `.git/auto-sync.log`。
  - 钩子依赖本地配置 `core.hooksPath=.githooks`；环境重置或换机器后先执行 `sh scripts/install-git-hooks.sh` 恢复。
  - rebase 冲突时钩子会跳过 push，处理完冲突后执行 `sh scripts/git-sync.sh` 手动完成拉取与推送。

[Project Knowledge Summary]
- Date: 2026-11-27
- Context: Discovered by Agent while installing ClawHub skills without the openclaw CLI
- Category: Workflow & Collaboration
- Instructions:
  - ClawHub 技能可直接用 HTTP 下载，无需安装 openclaw：`curl -L "https://clawhub.ai/api/v1/download?slug=<slug>&ownerHandle=<owner>[&version=<ver>]" -o x.zip`，解压到 `.opencode/skills/<slug>/`。
  - 技能元数据查询：`https://clawhub.ai/api/v1/skills/<slug>`；搜索：`https://clawhub.ai/api/v1/search?q=<kw>`。
  - `shan-shui-inf`、`svg-mcp` 放在 `arts/`、`tools/` 并已提交入库；svg-mcp 需要 Python>=3.12 与 uv（用 `uv python install 3.12`，见 2026-11-29 条目）。
  - 绘图类技能依赖 `numpy`、`Pillow`，环境重置后需重新执行 `pip3 install --break-system-packages numpy pillow`。

[Project Knowledge Summary]
- Date: 2026-11-29
- Context: Discovered by Agent while setting up the svg-mcp runtime
- Category: Build Methods
- Instructions:
  - uv 已通过 `pip3 install --break-system-packages uv` 全局安装到 `/usr/local/bin/uv`；Python 3.12.16 由 `uv python install 3.12` 提供。
  - svg-mcp 环境在 `/workspace/tools/svg-mcp/.venv`（Python 3.12），运行：`.venv/bin/svg-mcp --transport streamable-http --host 127.0.0.1 --port 7731`，健康检查 `GET /health`。
  - Debian 12 的 glib 版本过低，`uv sync --frozen` 会因 pygobject 3.56 构建失败；改用逐个安装依赖 + `uv pip install --no-deps inkex==1.4.1` + `uv pip install --no-deps -e .`，经测试 import 与 MCP initialize 均正常。

[Project Knowledge Summary]
- Date: 2026-11-30
- Context: 用户要求"每一次改动都 commit 并推送"，由 Agent 落地为钩子 + 文件监视器
- Category: Workflow & Collaboration
- Instructions:
  - 推送层：`sh scripts/install-git-hooks.sh` 设定 `core.hooksPath=.githooks`；`.githooks/post-commit` 在每次提交后自动 fetch → pull --rebase --autostash → push，日志 `.git/auto-sync.log`。环境重置后必须重跑该脚本。
  - 提交层：`python3 scripts/autocommit.py` 常驻轮询 `git status`（5 秒），改动静置 10 秒后自动 `git add -A` + commit，日志 `.git/autocommit.log`；遇到冲突或 rebase/merge/index.lock 时跳过并等待人工处理。
  - 监视器需用 background terminal 常驻运行，不要用 `&` 或 `nohup` 脱离管理；需要停用时用终端 ID 关闭。
  - 用户明确选择"全部改动直接提交"，不做大文件或敏感内容的过滤。
