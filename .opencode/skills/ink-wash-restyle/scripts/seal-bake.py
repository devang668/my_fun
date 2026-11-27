#!/usr/bin/env python3
"""把 AI 生成的白底朱砂 朱砂印章抠成透明底，存为固定素材。

抠图算法：
- 红色 (R-G > 50, R-B > 40, R > 120) → 保留（实色红）
- 其他（白纸） → 透明
- 若 numpy 可用则向量化，否则 PIL 慢遍历

用法:
    python seal-bake.py <input.png> [output.png]
"""
import sys
from PIL import Image


def bake(in_path: str, out_path: str):
    img = Image.open(in_path).convert("RGBA")
    w, h = img.size

    try:
        import numpy as np
        arr = np.array(img)
        r = arr[..., 0].astype(int)
        g = arr[..., 1].astype(int)
        b = arr[..., 2].astype(int)
        mask = (r > 120) & ((r - g) > 50) & ((r - b) > 40)
        new_arr = np.zeros_like(arr)
        new_arr[..., 0][mask] = r[mask]
        new_arr[..., 1][mask] = g[mask]
        new_arr[..., 2][mask] = b[mask]
        new_arr[..., 3][mask] = 255
        out = Image.fromarray(new_arr)
    except ImportError:
        out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        src = img.load()
        dst = out.load()
        for y in range(h):
            for x in range(w):
                r, g, b, _ = src[x, y]
                if r > 120 and (int(r) - g) > 50 and (int(r) - b) > 40:
                    dst[x, y] = (r, g, b, 255)
    out.save(out_path, "PNG")
    print(out_path)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("usage: seal-bake.py <input.png> [output.png]")
        sys.exit(1)
    in_path = sys.argv[1]
    out_path = sys.argv[2] if len(sys.argv) > 2 else "seal-la.png"
    bake(in_path, out_path)
