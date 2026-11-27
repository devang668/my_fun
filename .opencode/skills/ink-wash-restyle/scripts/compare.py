#!/usr/bin/env python3
"""上下拼接对照图：上方原图，下方水墨生成图。

用法:
    python compare.py <original> <generated> [output] [width]

依赖: Pillow (pip install pillow)
"""
import sys
from PIL import Image, ImageDraw


def resize_fit(img, width):
    h = max(1, int(img.height * width / img.width))
    return img.resize((width, h), Image.LANCZOS)


def main():
    if len(sys.argv) < 3:
        print("usage: compare.py <original> <generated> [output] [width]")
        sys.exit(1)
    orig_path, gen_path = sys.argv[1], sys.argv[2]
    out_path = sys.argv[3] if len(sys.argv) > 3 else "compare.png"
    # v15: 默认宽度 1024 → 1600，保证标签缩放后仍清晰可读
    width = int(sys.argv[4]) if len(sys.argv) > 4 else 1600

    orig = Image.open(orig_path).convert("RGB")
    gen = Image.open(gen_path).convert("RGB")

    orig = resize_fit(orig, width)
    gen = resize_fit(gen, width)

    gap = 14  # 中间分隔带高度（宣纸米白）
    total_h = orig.height + gap + gen.height
    canvas = Image.new("RGB", (width, total_h), (245, 243, 238))  # 米白纸感

    canvas.paste(orig, (0, 0))
    canvas.paste(gen, (0, orig.height + gap))

    # 中间细分隔线
    d = ImageDraw.Draw(canvas)
    y = orig.height + gap // 2
    d.line([(0, y), (width, y)], fill=(150, 145, 135), width=1)

    canvas.save(out_path, "PNG")
    print(out_path)


if __name__ == "__main__":
    main()
