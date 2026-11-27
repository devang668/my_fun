# 水墨游记 Ink-Wash Restyle

水墨游记 Ink-Wash Restyle —— 照片转手绘水墨游记画面的 Skill

![cover](cover.png)

一个平台无关的 Agent Skill：输入一张照片，自动输出「上原图 / 下水墨」的上下拼图，并叠加右上角竖排游记标签与固定朱砂篆刻印章，像旅行手账。兼容 WorkBuddy、Claude 及任何支持 Agent Skills（SKILL.md）标准并具备图生图能力的平台。

## 特性

- 照片 → 水墨游记画面（黑白底 + 20% 克制彩色，视觉中心自动判定）
- 人物身份锁定（性别 / 年龄 / 关键外观不漂移）
- 墨色五层（焦 / 浓 / 重 / 淡 / 清）+ 留白 ≥50%，主体保持正常大小
- 彩色只用传统国画色：朱砂 / 胭脂 / 花青 / 石绿 / 藤黄 / 赭石，半透明直接点染
- 右上角竖排题款：画面描述 · 地点（宋体墨字 + 米色描边）
- 固定朱砂篆刻印章（AI 生成的真实印章质感素材）
- 主输出：上下拼图（上原图 / 下带标签成品）+ 单图附件
- 全程自动化：读图 → 判定 → 生成 → 题款 → 拼图

## 安装

1. 克隆 / 下载本仓库
2. 把整个仓库内容放到用户级 skills 目录（任选其一）：

```bash
# 把整个仓库内容放到你所在平台的 skills 目录
# 以 WorkBuddy 为例（macOS / Linux）：
mkdir -p ~/.workbuddy/skills/ink-wash-restyle
cp -r SKILL.md styles scripts assets examples ~/.workbuddy/skills/ink-wash-restyle/
# 其他平台：放到该平台对应的 skills / plugins 目录即可
```

3. 重启应用，对话中引用一张照片并说："把这张照片画成水墨 / 水墨风重绘 / 画成游记水墨"

## 使用

1. 上传一张照片（可附地点描述）
2. 说："把这张照片画成水墨 / 水墨风重绘 / 画成游记水墨"
3. 得到上下拼图 + 带标签成品 + 纯水墨单图

## 依赖

- Python 3 + Pillow（用于 `scripts/tag.py` 标签叠加与 `scripts/compare.py` 拼图）
- 宿主平台的图生图能力（image-to-image generation，不限平台）

## 目录结构

```
ink-wash-restyle/
├── SKILL.md                  # Skill 规则入口（版本 1.17.0）
├── styles/ink-wash.md        # 水墨 prompt 模板
├── scripts/
│   ├── tag.py                # 标签叠加（宋体墨字 + halo + 贴印章素材）
│   ├── compare.py            # 上下拼图（默认 width 1600）
│   ├── seal-bake.py          # 印章抠图工具（AI 素材 → 透明底）
│   └── prototype_seal.py     # 印章样式调试工具（历史遗留）
├── assets/seal-la.png        # 固定朱砂印章素材（透明底，AI 生成）
└── examples/README.md        # 示例说明
```

## 变更记录

见 [CHANGELOG.md](CHANGELOG.md)。

## 联系与合作（定制服务 / 商业合作）

需要把照片变成水墨游记，或想做更多：

- **代做服务**：批量把照片转水墨游记（旅行纪念、婚礼、文创制作）
- **定制版本**：专属印章、专属标签文字、企业 Logo 定制
- **合作**：课程、企业内训、周边授权

📮 邮箱：`798816607@qq.com`
💬 微信：`momozhai`

## 授权与商业合作

- **个人自用**：完全免费（MIT 许可证）
- **企业 / 商业使用**：欢迎联系获取商业授权与专属支持
  （专属印章、品牌配色、批量处理、优先响应）
- **定制服务**：印章定制 / 批量转换 / 品牌版，价格面议

📮 邮箱：`798816607@qq.com`  💬 微信：`momozhai`

⭐ 觉得好用，请点个 **Star**，也可以联系我多多交流 —— 你的支持是我持续更新的动力。

## 许可证

[MIT](LICENSE)

## 合规提示

- 本 skill 会调用云端图像生成能力，用户上传的照片将被发送至图像生成服务，请勿上传含敏感信息或他人隐私未授权的照片
- 每次生成消耗平台 credits（约 5–10 点/次）
- 生成内容由 AI 模型完成，可能存在文字幻觉或人物细节偏差，供创意参考使用
