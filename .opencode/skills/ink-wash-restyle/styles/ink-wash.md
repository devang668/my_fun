# ink-wash — 中国水墨（v16 固定版：黑白底 + 克制彩色 20% + 游记标签）

中国传统水墨画 + 自适应局部彩色笔触。**所有图都必须带彩色笔触（视觉中心），不能纯黑白**。

## 视觉特征

- **黑白墨底**：焦、浓、重、淡、清五层分明 + 大面积留白（≥50%）
- **克制彩色笔触**：视觉中心用传统国画色直接点染（朱砂 / 胭脂 / 花青 / 石绿 / 藤黄 / 赭石），**占比约 20%**，惜色如金，水墨感优先
- **笔触可见**：勾皴点染、飞白、枯笔、湿笔、晕染并存
- **写意非写实**：只画七分
- **气韵感**：虚实相生，疏密对比
- **构图简洁**：少即是多，主体大、背景空

## ⚠️ 人物处理（v8：含局部彩色）

### 🚨 必锁死人物身份（性别漂移教训，最严重）

prompt 里**绝对禁止**用以下泛指词：
- ❌ `a person`
- ❌ `a figure`
- ❌ `someone`
- ❌ `a lone traveler`
- ❌ `a small figure`

原因：模型在模糊指代时会**完全自由发挥人物的性别和年龄段**（实战：年轻女性被画成白衣老头）。

含人物必须**显式写**：
- **性别**：`young woman` / `man` / `elderly person`
- **年龄段**：`in her 20s` / `middle-aged` / `elderly`
- **关键外观**：发色与发型、服装颜色与款式、显著配饰、姿态朝向

### 写意方向硬要求

- 衣纹用流畅线条勾勒，面部留白或仅几笔示意
- 人物本身**可以是视觉中心**（脸 / 上身 / 手部上色），也可以保持黑白（如果画面有更抓眼的主体，如西瓜 / 花 / 晚霞）——由 `{focus}` 决定
- **禁止 drip/melt/flow 一类动词**

## 🎨 彩色笔触规则（v16 固定：克制，20%）

1. **彩色必出**：任何图都不能是纯黑白（v8 起）
2. **占比约 20%**：只许在视觉中心点染（v9 曾压到 15%，v11 起定 20%）
3. **黑白 + 直接彩色**：不要多色混搭 / 渐变 / 大面积晕染，就是"黑白底 + 一个直接的颜色点"
4. **位置 = 视觉中心** `{focus}`：最抓眼的主体（人物脸 / 西瓜 / 花 / 主树 / 晚霞）
5. **配色 = 主体天然色相** `{color_scheme}`：西瓜→石绿，晚霞→朱砂+藤黄，花卉→胭脂，人物服装→按服装色
6. **只用传统国画色**：朱砂红（vermillion）、胭脂（rouge）、花青（indigo）、石绿（mineral green）、藤黄（gamboge yellow）、赭石（ochre）
7. **手法**：半透明直接点染，与墨色自然过渡；禁止色块贴图、高饱和现代色、紫色荧光
8. **其余 100% 黑白墨**：背景 / 边角 / 非中心主体一律墨色
9. **水墨感优先**：如果彩色与水墨感冲突，牺牲彩色保留水墨感

## ✍️ 写意三要素（v4）

1. **意到笔不到**：物体只画七分，剩余留白靠观者脑补
2. **书法用笔**：提按、顿挫、飞白、枯笔，像写字一样作画
3. **墨韵偶然**：湿墨渗化、破墨泼墨，边缘化入雾气
4. **删繁就简**：只保留核心物象

## 🎨 墨色五层 + 留白铁律（v16 固定：留白 ≥50%，主体不小）

1. 墨色五层必须分明（焦 / 浓 / 重 / 淡 / 清），禁止均匀灰
2. 留白 ≥ 50%（空在背景，不在主体）
3. 留白是构图主体
4. 惜墨如金：全图只允许 1 个浓墨集中区
5. 疏密对比形成节奏；**主体保持正常大小（SUBJECT SCALE）**

## Prompt 模板

```
Traditional Chinese ink-wash painting (sumi-e / shuimo) with 
selective color accent (v8 signature) of {subject}. 
{composition}.

LOCKED APPEARANCE: {gender} ({age}); {hair}; {headwear}; 
{top}; {bottom}; {accessory}; {pose_direction}. 
Re-render this exact figure — do not change gender, age, 
or key outfits.

MONOCHROME BASE — the majority of the frame stays in pure 
black-and-white ink in five clearly distinct tonal steps: 
deep charcoal black (jiao mo), rich dark gray (nong mo), 
mid gray (zhong mo), pale wash (dan mo), and untouched 
bare paper white (qing mo). At least 50% of the paper 
remains untouched white (v13); sparse, restrained 
brushwork with generous gaps.

SUBJECT SCALE (v13, critical) — the main figure and its 
core object are drawn at NORMAL, FULL SCALE, comparable 
to the original photograph's proportion — prominently 
placed, NEVER shrunk for emptiness. Emptiness lives in 
the background and edges AROUND the subject; it must 
never minimize the figure itself. The figure stays 
large, confident, complete; the empty paper surrounds 
it. Remove background clutter (shelves, vehicles, 
signs, baskets) but KEEP the main subject big and 
intact.

COLOR ACCENT (v11, restrained) — color is REQUIRED and 
should cover roughly 20% of the frame, applied as a direct 
traditional-pigment accent on the visual focus only: 
{focus} is painted with {color_scheme} — one translucent 
brush accent, black-and-white base with a direct color 
point. NOT multi-color, NOT gradients, NOT large washes. 
All other areas (background, edges, secondary subjects, 
most of the figure) stay pure black/gray/white ink. 
Traditional palette only: vermillion, rouge, indigo, 
mineral green, gamboge yellow, ochre. No modern saturated 
colors, no purple, no neon.

XIEYI SPIRIT — freehand xieyi expression over realistic rendering (写意三要素):
1) 意到笔不到 (yi dao bi bu dao): objects are suggested, NOT fully drawn — draw only seven parts, leave three to the viewer's imagination; forms fade out before completion.
2) 书法用笔 (calligraphic brushwork): brush strokes carry the energy of writing calligraphy — press and lift (提按), pause and turn (顿挫), flying white (飞白), dry brush (枯笔); every stroke has life and rhythm. Use flying-white and dry-brush strokes for FOREGROUND details — palm fronds, foliage, branches, architectural edges, rock textures.
3) 墨韵偶然 (ink accidents): ink meets paper naturally, never stiff. Two complementary modes: for BACKGROUND areas — distant mountains, sky, water, large washes — use SOFT WET-ON-WET ink wash (湿墨晕染/泼墨): broad translucent washes that bleed gently into the paper like ink seeping into xuan paper, pale-ink gradients dissolving into mist, wet edges merging softly; for FOREGROUND details — wet-on-wet bleeding, broken ink (破墨), edges dissolving into mist, never stiff lines.
4) 删繁就简 (delete complexity): keep only the essential subjects; remove background clutter, vehicles, signage, extra crowds; never minimize the subject itself.
Keep only essential subjects; generous emptiness in the background. 

CLEANLINESS (v19, restored for demo-029/034/021-style crisp ink) — the painting must stay CLEAN and PURE: crisp distinct brushstrokes, clean separated washes, clear paper between strokes. NO ink stains, NO dirty smudges, NO messy overlapping brushwork, NO muddy gray, NO blotchy texture, NO noise. Every stroke is intentional and readable; each tonal layer sits cleanly. Ink accidents are MINIMAL and controlled (a single soft bleed at most), never splattered across the canvas.

{FIGURE_BLOCK}

Avoid: pure monochrome (color is required on the focus), 
color on background or edges, saturated modern colors, 
purple, neon, full RGB palette, smooth gradients, glossy 
digital painting, uniform gray fill, dense busy brushwork, 
complete realistic rendering, photographic lighting, gender 
change, age change, man if input is woman, liquid drip on 
figures, viscous flow, melted.
```

### `{FIGURE_BLOCK}` — 含人物时必填

```
The {gender} is rendered as a classical ink-paint figure: 
flowing calligraphic lines for garment folds and hair. The 
face may be left as bare paper or rendered with only 2–3 
brush strokes suggesting the features — freehand xieyi 
style. If the {gender} is the visual focus 
({focus}), the face or clothing carries the color accent 
({color_scheme}); otherwise the figure stays pure ink. No 
liquid, no dripping, no viscous flow on the figure.
```

无人物时省略 FIGURE_BLOCK。

## 变量

- `{subject}` — 主体
- `{composition}` — 构图
- `{focus}` — **视觉中心**（必填，Step 2 判定）：最抓眼的主体（如 "the massive watermelon in his hands" / "her face and upper body" / "the blooming tree" / "the sunset sky"）
- `{color_scheme}` — **彩色方案**（必填，Step 2 判定）：传统国画色（如 "translucent mineral green and gamboge yellow" / "vermillion rouge on cheeks and lips" / "vermillion and gamboge on the sky"）
- `{gender}` — 性别 + 年龄段
- `{hair}` — 发型与发色
- `{headwear}` — 头部装饰
- `{top}` — 上装
- `{bottom}` — 下装
- `{accessory}` — 显著配饰
- `{pose_direction}` — 姿态朝向
- `{ink_treat}` — 墨色处理（可选）
- `{FIGURE_BLOCK}` — 含人物时必填

## 负面词（v9）

pure monochrome, no color, grayscale only, color on background, color on edges, saturated modern colors, vivid purple, neon, fluorescent, large color areas, heavy color wash, rainbow, gradient color, multi-color accent, full RGB palette, sepia-only, smooth gradients, glossy, digital painting, photographic lighting, skin detail realism, gender change, age change, male figure if female, female figure if male, liquid drip on figure, viscous flow, melted

## 参数建议

| 画面内容 | input_fidelity | 说明 |
|---|---|---|
| 人物 / 风景 / 静物 | medium | 保留构图 + 彩色笔触 |

## 适合场景

山水风景、枯木孤鸟、独行旅人、人物肖像（彩色中心）、花卉果实（彩色中心）、晚霞天空。任何"想回到东方写意 + 色彩点睛"的图都好。

## 版本记录

- v1–v5：纯黑白水墨路线（见 SKILL.md）
- v6（已回滚）：固定面部胭脂，用户不满意
- v7：默认上下对照图
- **v8**：黑白底 + 彩色笔触（视觉中心，自动配比，传统国画色）——v8 起纯黑白是错误输出
- **v9**：彩色压缩 ≤15%（黑白+直接彩色，克制、水墨感优先）+ 游记标签规则
- v10–v15：标签形态迭代（卡片 → 宣纸签 → 纯题字）+ 主体大小铁律 + compare 1600
- **v16（当前固定版）**：彩色 20%；留白 ≥50%；主体保持正常大小；标签 = 宋体墨字 + halo + AI 生成 LA 印章素材（assets/seal-la.png）；与 SKILL.md 完全一致
