# examples

## 标杆案例（金秋蟹宴）

![金秋蟹宴](demo-crab.png)

- 用户提供：切开的蒸螃蟹（蟹黄饱满），铺在生菜叶上的长盘
- skill 输出：黑白水墨 + 赭石蟹黄点染 + 一点藤黄高光（约 20%）+ 右上竖排宋体墨字标签"金秋蟹宴" + 朱砂印章（AI 生成素材）
- 完整交付：
  - `inkwash-tagged.png`（带标签成品）
  - `compare-inkwash.png`（主输出：上原图 / 下带标签成品）

## 用法提示

1. 用户给一张照片（可带地点）
2. agent 读图提取：人物身份（性别/年龄/外观）+ 视觉中心 + 彩色方案 + 标签文案
3. 按 `styles/ink-wash.md` 模板调用宿主平台图生图（含 LOCKED APPEARANCE / COLOR ACCENT 20% / SUBJECT SCALE / XIEYI）
4. `scripts/tag.py` 加标签（宋体墨字 + halo + 朱砂印章素材）
5. `scripts/compare.py` 拼上下对照图（width 1600），主输出交付
