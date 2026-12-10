# ielts · 雅思口语笔记

雅思口语答题整理，形式为一页网页 + 源 Markdown 笔记。

## 文件

| 文件 | 说明 |
|------|------|
| `index.html` | 雅思口语笔记阅读页（标题「雅思口语笔记」） |
| `notes.md` | 笔记源文，每道题按「题目 / 中文思路 / 高分表达 / 参考回答」四块整理，未写完的标记「待补充」 |

## 当前内容

- Part 3 · 交通出行
  - Q1：你认为以后开车会越来越普遍吗
  - Q2：公司对于……（题目待补全）

## 使用

`index.html` 通过仓库根目录的 `server.py` 读取 `ielts/notes.md`（该文件在 `server.py` 的 `ALLOWED_FILES` 白名单中）。

```bash
# 仓库根目录
python3 server.py
# 打开 http://localhost:8000/ielts/index.html
```
