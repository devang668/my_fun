# 环境归档备份 (env-backup)

此目录用于在开发环境（可能随时休眠/销毁）过期前，保留无法进入主仓库的本地文件。
归档时间：2026-12-10（UTC+8）。

## 内容

| 路径 | 来源 | 说明 |
|------|------|------|
| `opencode-config/opencode.json` | `/root/.config/opencode/opencode.json` | opencode 配置。已确认不含字面密钥，仅含 baseURL。 |
| `opencode-deps/package.json` | `/root/.config/opencode/package.json` | 全局 opencode 插件依赖清单 |
| `opencode-deps/package-lock.json` | `/root/.config/opencode/package-lock.json` | 锁定文件 |
| `opencode-deps/workspace-opencode*.json` | `/workspace/.opencode/*` | 工作区 opencode 依赖清单与 .gitignore（原本被忽略，未入库） |
| `ai-ready/` | `/root/.codingmatrix/project-tpl/.ai-ready/` | 平台规则(rules)、技能(skills)、插件(plugins)。已排除 `__pycache__`/`*.pyc`。 |
| `git-remotes/` | `/tmp/opencode/git-backup/` | 两个子模块(shan-shui-inf, svg-mcp)的原始裸 git 备份 |

## 安全说明

- **未归档**任何凭证：`/root/.local/share/opencode/auth.json` 等含密钥文件均未复制，禁止入库。
- `opencode.json` 已人工核对，不含 API Key 字面值。
- 如需恢复凭证，请在目标环境自行重新登录/配置，不要从此仓库期望获得密钥。

## 恢复方式

- 配置：将 `opencode-config/opencode.json` 放回 `~/.config/opencode/`。
- 依赖：在对应目录执行 `npm install`（清单已提供，node_modules 未归档）。
- 平台规则/技能：将 `ai-ready/` 放回 `/root/.codingmatrix/project-tpl/.ai-ready/`。
- 子模块历史：`git clone git-remotes/<name>.git <dest>`。
