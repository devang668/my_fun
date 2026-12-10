# skills · 项目技能注册表

把当前可用的「技能（skills）」汇总成一个可视化的清单网页，方便浏览每个技能的名称、来源、描述与是否有脚本。

## 文件

| 文件 | 说明 |
|------|------|
| `registry.json` | 技能清单数据（由构建脚本生成，当前共 11 个技能） |
| `build_registry.py` | 扫描项目技能目录（`.opencode/skills`、`/root/.claude/skills`）并生成 `registry.json` |
| `index.html` | 技能清单网页（标题「项目技能」），读取 `registry.json` 展示 |

## 重新生成清单

```bash
python3 skills/build_registry.py
# 生成/更新 skills/registry.json
```

网页访问：启动根目录 `server.py` 后打开 `http://localhost:8000/skills/index.html`
（`web/` 学习笔记页顶部导航也链接到这里）。
