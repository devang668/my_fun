# web · 学习笔记阅读器

一个纯前端 + 后端接口的 Markdown 学习笔记阅读页，标题「学习笔记（十三哥）」。
使用 `marked.min.js` 渲染 Markdown，通过仓库根目录 `server.py` 的 `/api/note`、`/api/version` 接口**实时加载并自动刷新**笔记内容。

- 笔记来源：`Bei-ming/note.md`（成长课笔记），干净正文 + 自动轮询更新。
- 顶部导航链接到：本页（学习笔记）、`/skills/index.html`（项目技能）、`/ielts/index.html`（雅思口语笔记）。

## 文件

| 文件 | 说明 |
|------|------|
| `index.html` | 笔记阅读页（含样式、渲染逻辑、自动刷新） |
| `marked.min.js` | Markdown 解析库 |

## 使用

必须由仓库根目录的 `server.py` 提供服务（端口 8000），否则 `/api/note` 不可用：

```bash
# 在仓库根目录
python3 server.py
# 打开 http://localhost:8000/web/index.html
```

`server.py` 中的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 用于换取读取 token，默认账号见该文件顶部。
