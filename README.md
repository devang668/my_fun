# my_fun

> 一个记录各种好玩东西的仓库：程序化绘画 / 写实渲染、音乐、学习笔记、小工具。
> 本文件是仓库的**主索引（you and me）**，用来告诉你每个文件夹里有什么、分别属于哪个项目。

远程仓库：<https://github.com/devang668/my_fun>（分支 `main`）

---

## 目录总览

| 目录 | 所属项目 | 类型 | 一句话说明 |
|------|----------|------|-----------|
| `arts/shan-shui-inf/` | {Shan, Shui}* | 第三方导入 | 程序化生成、可无限滚动的中式山水画（浏览器 SVG） |
| `tools/svg-mcp/` | svg-mcp | 第三方导入 | 面向 LLM 的 FastMCP SVG 创作服务器 |
| `renders/` | 程序化地形渲染 | 自建 | 用代码物理渲染的写实「海滩 / 星空」照片和迭代稿 |
| `soft/` | 音乐收藏 | 自建 | 收藏的歌曲 + GitHub 音频播放器页面 |
| `sc/` | 本地音乐播放器 | 自建 | 用 Flask 播放本地 / GitHub 音乐目录的脚本 |
| `web/` | 学习笔记 | 自建 | Markdown 学习笔记网页（十三哥） |
| `ielts/` | 雅思口语笔记 | 自建 | 雅思口语答题思路整理网页 |
| `js-code/` | 抖音评论总结 | 自建 | 基于 AI 的抖音评论总结脚本修改版 |
| `Bei-ming/` | 成长课笔记 | 自建 | 读书 / 成长课笔记 |
| `skills/` | 项目技能注册表 | 自建 | 项目可用技能的清单网页与构建脚本 |
| `scripts/` | 仓库工具链 | 自建 | 自动提交 / Git 同步等自动化脚本 |
| `README/` | 根文档配图 | 资源 | 本 README 引用的截图 |
| `_archive/` | 环境归档 | 备份 | 开发环境过期前的本地/配置文件备份 |

每个项目文件夹内都有各自的 `README.md`，说明更详细的用法与来源。

---

## 根目录文件

| 文件 | 说明 |
|------|------|
| `index.html` | 入口页，自动跳转到 `web/index.html`（学习笔记） |
| `beach.html` / `stars.html` | 渲染作品展示页（下载、反馈、查看原图） |
| `server.py` | 本地 HTTP 服务器（默认端口 8000），带反馈 API、文件读取权限控制 |
| `self-check.html` | 服务自检报告页 |
| `git_comands.exe`、`._cache_git_comands.exe` | 疑似误传的二进制 / 资源分叉文件，无实际用途，可清理 |

---

## 快速开始

浏览学习笔记（最简方式）：

```bash
# 在仓库根目录启动本地服务器（端口 8000）
python3 server.py
# 浏览器打开 http://localhost:8000/ ，会跳转到学习笔记
```

查看渲染作品：启动 `server.py` 后访问 `/beach.html` 和 `/stars.html`。

---

## 说明

- 结算 / 提交：仓库内置自动提交工具（见 `scripts/`），改动会自动 commit 并 push 到 `origin/main`。
- 第三方项目（`arts/shan-shui-inf`、`tools/svg-mcp`）版权归原作者，细节见各自目录内的 `README.md` 与 `LICENSE`。
- `_archive/` 中的文件用于环境迁移，**不含任何密钥**，详见 `_archive/env-backup/README.md`。

## 截图

![image-20260123150357378](./README/image-20260123150357378.png)

![image-20260123150409517](./README/image-20260123150409517.png)

![image-20260123150421200](./README/image-20260123150421200.png)

![image-20260123150429881](./README/image-20260123150429881.png)

![image-20260123151301197](./README/image-20260123151301197.png)
