# watercolor-svg

用纯 SVG 生成手绘水彩质感的画：纸纹、湿边、颗粒沉淀、断续干边、放射笔触。确定性生成——同一个 seed 永远得到同一张图。

[English](README.md)

![六种花型与六套色板](examples/overview.jpg)

打包成 [Claude Code](https://claude.com/claude-code) 的 Agent Skill，但生成器本身是**零依赖的 Node 脚本**，不装任何 AI 工具也能单独用。

## 快速开始

```bash
node scripts/watercolor.js --list
node scripts/watercolor.js --form hibiscus --palette indigo --seed 20863 --out flower.svg
scripts/render.sh flower.svg flower.png 1200      # 可选：导出 PNG
```

挑不定 seed 就一次出几个再选：

```bash
node scripts/watercolor.js --seeds 7,41,4174,20863 --out f.svg
```

## 装成 Claude Code skill

```bash
git clone https://github.com/ABYR1206/watercolor-svg.git ~/.claude/skills/watercolor-svg
```

之后直接说"画一张水彩"就会自动触发。

## 它为什么像水彩

九个图层，每层还原一个真实的物理现象。

| # | 步骤 | 解决什么 |
|---|------|---------|
| 1 | 带锥缩的椭圆花瓣轮廓 | 花瓣形状，根部收尖 |
| 2 | **分形边界形变** | 递归插中点 + 沿法线高斯位移、逐级衰减 → 自相似边缘。平滑贝塞尔永远不像湿的。 |
| 3 | 扇贝波瓣 | 沿周长叠整数频率正弦 → 圆润缺刻 |
| 4 | **15–20 层低透明叠色** | `alpha ≈ 0.03` 配 `mix-blend-mode: multiply`，颜料一层层积在纸上 |
| 5 | 瓣内水洼 | 以瓣轴上随机点为中心收缩轮廓、偏向花心 → 中心浓外缘淡 |
| 6 | **弧段式边缘沉积** | 最关键的一步，见下 |
| 7 | 放射笔触 + 纸面留白 | 锥形笔触被径向遮罩渐隐；笔触间是没上色的纸 |
| 8 | 雄蕊柱 | 贝塞尔骨架挤出锥管，颗粒沿曲线散布 |
| 9 | 纸与颗粒 | `feTurbulence`+`feDiffuseLighting` 打纸纹，`feDisplacementMap` 加纸纤维级抖动 |

### 第 6 步：成败在此

真实的干边是**一段一段**的——分段沉积、两端渐隐、深浅不一。均匀的 inset 环带叠几层就是一条"钢笔描边"，一眼假。

解法：用窗函数控制内轮廓的内缩量。窗口之外内外轮廓重合，`fill-rule="evenodd"` 自动抵消，线条自然就断了。

```js
function arcWin(t, start, span){
  let u = t - start; u -= Math.floor(u);
  if (u > span) return 0;
  return Math.pow(Math.sin(Math.PI * u / span), 1.15);
}
```

## 验收清单

这里每个参数都是看着渲染结果调出来的，不是推导出来的。改动之后照这张表核对输出——它才是结果稳定的保障。

| 要看到 | 不合格的样子 |
|---|---|
| 边缘线**断续**、两端渐隐、深浅不一 | 一圈均匀的"钢笔描边" |
| 花心深但**有透明感** | 一坨死黑墨团 |
| 笔触止于瓣长 ~70% | 射满全长 → 像羽毛球 |
| 纸色留白**含蓄** | 刺眼的白色辐条 |
| 至少**两个可辨的色层** | 通片一个色 |
| 纸纹和颗粒沉淀肉眼可见 | 光滑得像填充图形 |
| 花占画面 60–75% | 撑满出血 / 缩成小点 |

症状 → 调什么：

| 症状 | 参数 |
|---|---|
| 花太大 / 太小 | `--scale 0.85` / `1.1` |
| 太深、发脏 | 该环的 `wash.alpha`、`center.alpha` 降 20% |
| 中心黑洞 | `center.count`↓ `center.alpha`↓ `veinN`↓ |
| 星芒太长太密 | `veinLen:[0.25,0.5]`、`veinN:[4,6]` |
| 边缘像描边 | `rim` 数量↑而 `rimAlpha`↓，靠叠加不靠加深 |
| 想更"湿" | `wash.bleed`↑ `spread`↑ |

完整参数表见 [references/tuning.md](references/tuning.md)。

## 花型与色板

**花型** `hibiscus` 木槿（5 瓣 + 长蕊柱）· `poppy` 虞美人（4 褶皱大瓣）· `peony` 牡丹（三层密瓣）· `cosmos` 波斯菊（8 窄瓣）· `magnolia` 玉兰（9 长瓣）· `abstract` 自由色斑（作背景）

**色板** `indigo` 靛蓝 · `rose` 粉紫暖黄 · `celadon` 青瓷 · `ink` 水墨 · `plum` 梅紫 · `amber` 琥珀

想要新色系不必新建色板，`--config` 里直接传：

```json
{ "palette": {
    "paper":"#f8f5ef", "halo":"#b6c6d8", "ink":"#3d4d68",
    "back":["#9cc2ca","#aec6de"],
    "main":["#93a9d0","#7b93c4","#5d76ac"],
    "core":"#2d4574", "stem":"#1f3350", "grain":"#132238", "vein":"#4d689a",
    "gran":[0.16,0.22,0.36] } }
```

全部经 `multiply` 叠加，呈现比色值淡得多——**选中等明度，别选浅色**。`gran`（颗粒沉淀）要跟主色同色系，否则灰色会泛橄榄绿。

## 依赖

- **Node.js** —— 生成器本体，零依赖
- **Chromium 内核浏览器** —— 只在导出 PNG 时需要。`render.sh` 会自动找 Chrome / Chromium / Edge / Brave / Vivaldi，也可以设 `CHROME_BIN`。找不到就退出码 3 并提示，SVG 仍然在，用任何浏览器打开即可。
- 标注文字用 `Bradley Hand`（macOS 自带）且**未转曲**，换机器会回退成别的手写体。`--font` 可换字体，`--no-anno` 可去掉。

输出的 SVG 约 2–5 MB（700–1200 条路径），这是分层叠色的代价；降 `layers` 和 `rim` 能变小，但质感会掉。

## 许可

MIT，见 [LICENSE](LICENSE)。
