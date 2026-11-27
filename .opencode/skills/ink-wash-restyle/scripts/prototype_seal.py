#!/usr/bin/env python3
"""朱砂印章样式对比（v5 宋体印刷 vs v6 手绘篆刻）。

生成一张对比图：两个 220x220 印章并排 + 标注，供用户审美选择。
"""
from PIL import Image, ImageDraw, ImageFont

SEAL_RGB = (168, 40, 35)
WHITE = (255, 255, 255, 255)
BORDER = (255, 255, 255, 230)

SONG = "/System/Library/Fonts/Supplemental/Songti.ttc"


def font_seal(d, x, y, size):
    """v5：宋体印刷（竖排）"""
    d.rectangle([x, y, x + size, y + size], fill=SEAL_RGB, outline=BORDER, width=1)
    f = ImageFont.truetype(SONG, int(size * 0.42))
    inner = int(size * 0.12)
    d.text((x + inner, y + inner), "L", font=f, fill=WHITE)
    d.text((x + inner, y + inner + int(size * 0.44)), "A", font=f, fill=WHITE)


def seal_round_cap(d, x, y, sw):
    r = sw // 2
    d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)


def carve_seal(d, x, y, size):
    """v6：手绘篆刻风（白文图形，圆头方折刀痕感）"""
    d.rectangle([x, y, x + size, y + size], fill=SEAL_RGB, outline=BORDER, width=1)
    sw = max(3, int(size * 0.13))
    s = size

    # ---- L（上半）----
    l1 = (x + s * 0.32, y + s * 0.10)
    l2 = (x + s * 0.32, y + s * 0.54)
    l3 = (x + s * 0.70, y + s * 0.54)
    d.line([l1, l2], fill=WHITE, width=sw)
    d.line([l2, l3], fill=WHITE, width=sw)
    # 方折处补圆头（刀刻感）
    for pt in (l1, l2, l3):
        seal_round_cap(d, *pt, sw)

    # ---- A（下半，顶点在上）----
    apex = (x + s * 0.48, y + s * 0.58)
    left_foot = (x + s * 0.26, y + s * 0.90)
    right_foot = (x + s * 0.76, y + s * 0.90)
    bar_l = (x + s * 0.38, y + s * 0.74)
    bar_r = (x + s * 0.62, y + s * 0.74)
    d.line([apex, left_foot], fill=WHITE, width=sw)
    d.line([apex, right_foot], fill=WHITE, width=sw)
    d.line([bar_l, bar_r], fill=WHITE, width=sw)
    for pt in (apex, left_foot, right_foot, bar_l, bar_r):
        seal_round_cap(d, *pt, sw)


def main():
    W, H = 1000, 480
    img = Image.new("RGB", (W, H), (250, 248, 242))
    d = ImageDraw.Draw(img)

    font = ImageFont.truetype(SONG, 34)
    label = ImageFont.truetype(SONG, 26)

    # 印章 A（左侧）
    size = 220
    ax, ay = 130, 120
    font_seal(d, ax, ay, size)
    d.text((100, 420), "A: 宋体印刷（当前 v5）", font=label, fill=(60, 60, 60))

    # 印章 B（右侧）
    bx, by = 640, 120
    carve_seal(d, bx, by, size)
    d.text((600, 420), "B: 手绘篆刻（v6 候选）", font=label, fill=(60, 60, 60))

    d.text((30, 30), "朱砂印章样式对比", font=font, fill=(40, 40, 40))

    img.save("seal-compare.png", "PNG")  # 保存到当前目录
    print("saved seal-compare.png")


if __name__ == "__main__":
    main()
