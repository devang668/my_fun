#!/usr/bin/env python3
"""在水墨成品图上叠加游记标签（v7：右上角竖排 + 底部印章）。

v7 改版（用户要求）：
- 标签位置从【左下角】改为【右上角】
- 正文题字【竖排】从上到下（传统国画落款习惯）
- 朱砂印章贴在文字列的末尾（最下方），水平居中对齐
- 其他（宋体墨字 + 米色 halo + AI 印章素材）保持不变

用法:
    python tag.py <image> <text> [output]

依赖: Pillow
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

# 正文题字字体候选（宋体在 macOS 已验证）
TEXT_FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Songti.ttc",
    "/System/Library/Fonts/Supplemental/STXingkai.ttf",
    "/System/Library/Fonts/Supplemental/Kaiti.ttc",
    "/System/Library/Fonts/Supplemental/Hiragino Sans GB.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
]

# 模板化常量
INK_RGB = (30, 30, 30)
HALO_RGB = (245, 240, 230)

INK_ALPHA = 255
HALO_ALPHA = 175

# 固定 朱砂印章素材路径
SEAL_ASSET = Path(__file__).parent.parent / "assets" / "seal-la.png"


def find_font(candidates, size):
    for p in candidates:
        try:
            ImageFont.truetype(p, size)
            return p
        except Exception:
            continue
    return None


def main():
    if len(sys.argv) < 3:
        print("usage: tag.py <image> <text> [output]")
        sys.exit(1)
    img_path, text = sys.argv[1], sys.argv[2]
    out_path = sys.argv[3] if len(sys.argv) > 3 else "tagged.png"

    img = Image.open(img_path).convert("RGBA")
    w, h = img.size

    # 按图宽自适应
    font_size = max(30, int(w * 0.026))
    margin_right = int(w * 0.05)
    margin_top = int(w * 0.05)

    text_font_path = find_font(TEXT_FONT_CANDIDATES, font_size)
    if not text_font_path:
        print("ERROR: no CJK font found")
        sys.exit(1)
    font = ImageFont.truetype(text_font_path, font_size)

    seal_size = int(font_size * 1.25)
    char_h = int(font_size * 1.12)  # 竖排行距

    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)

    # —— 右上角竖排题字（从上到下，每个字符一列）——
    text_x = w - margin_right - font_size  # 竖排文字占一个字宽
    y = margin_top
    for ch in text:
        d.text(
            (text_x, y),
            ch,
            font=font,
            fill=(*INK_RGB, INK_ALPHA),
            stroke_width=4,
            stroke_fill=(*HALO_RGB, HALO_ALPHA),
        )
        y += char_h

    # —— 朱砂印章：文字列正下方，水平居中对齐 ——
    seal_x = text_x + (font_size - seal_size) // 2
    seal_y = y + int(font_size * 0.35)
    try:
        seal_asset = Image.open(SEAL_ASSET).convert("RGBA")
        scaled_seal = seal_asset.resize((seal_size, seal_size), Image.LANCZOS)
        overlay.paste(scaled_seal, (seal_x, seal_y), mask=scaled_seal)
    except FileNotFoundError:
        print(f"WARNING: seal asset not found at {SEAL_ASSET}, skipping seal")
        sys.exit(1)

    out = Image.alpha_composite(img, overlay)
    out.convert("RGB").save(out_path, "PNG")
    print(out_path)


if __name__ == "__main__":
    main()
