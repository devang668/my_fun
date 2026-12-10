# js-code · 抖音评论总结脚本（修改版）

存放一段 **Tampermonkey 用户脚本**（UserScript）的修改版源码，用于抓取网页评论并调用 AI 进行总结。

## 文件

| 文件 | 说明 |
|------|------|
| `抖音评论.md` | 脚本源码与说明（Markdown 包裹的 `.user.js` 内容） |

## 来源与说明

- 原脚本：`Kerinlin/EchoDistill` 的 `ai-comment-summarizer.user.js`（见文件顶部的致敬链接）。
- 本文件为**修改版**，可扩展到 YouTube / Reddit / Bilibili / 知乎 / 小红书 / X / Hacker News / linux.do / 贴吧 / 抖音等站点，自动抓取页面评论、用 AI 生成 Markdown 总结（主题摘要 + AI 洞察 + 高赞 TOP 等）。

## 使用

1. 复制文件中的脚本正文（从 `// ==UserScript==` 到结尾）。
2. 在 Tampermonkey / Violentmonkey 中新建脚本并粘贴保存。
3. 打开支持的站点页面即可出现总结入口。

> 注意：脚本会调用 AI 接口并请求相关域名（`@connect *`），使用前请自行审阅并按需配置密钥与权限。
