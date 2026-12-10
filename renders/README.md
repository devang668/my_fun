# renders · 程序化地形渲染（写实海滩 / 星空）

用纯代码 + 物理渲染（无生成式 AI 绘图模型）生成的写实风景照片，主题为「海边沙滩」和「星空夜空」。
基于基于高程数据的光线步进 / 路径追踪渲染器（来自 procedural-realism 技能脚本），叠加基于 DEM 的海床、水面、天空、云、星层等。

## 成品

| 文件 | 说明 |
|------|------|
| `beach_final_43.png` | 白天海边沙滩，2000×1500，4:3 |
| `beach_stars_43.png` | 星空夜景，2000×1500，4:3 |
| `beach_final.png` | 早期非 4:3 版本 |
| `beach_draft*.png` / `beach_sb*.png` / `beach_m*.png` / `beach_sky*.png` / `beach_nv1.png` / `beach_off1.png` / `beach_cliff1.png` | 迭代过程中的草稿与调参版本 |
| `feedback.md` | 预览页收集到的用户反馈记录 |

## 子目录

- `work/`：渲染中间数据。
  - `maspalomas/`、`marinha/`、`navagio/`：几处海岸的 DEM 与波段缓存。
  - `beachsea.npz`、`beachsea_s.npz`：在 DEM 副本中「刻出」真实负海床后得到的文件（解决 DEM 海洋高度为 0 导致不出水面的问题）。
  - `bands_*/`：不同分辨率 / 版本的分层渲染缓存。

## 对应展示页

仓库根目录的 `beach.html` 与 `stars.html` 用于展示作品，提供下载、反馈和查看原图功能，由根目录 `server.py`（端口 8000）提供服务，`/api/feedback` 会把反馈写入本目录的 `feedback.md`。

## 关键参数（复现参考）

渲染脚本位于 `.opencode/skills/procedural-realism/scripts/`（`pbr_terrain.py` + `post_terrain.py`）。

白天最终参数大致为：

```
--peak 27.7358,-15.5825 --from 27.7355,-15.6050 --cam-height 0.0028 \
--hfov 62 --horizon 0.50 --water-level 0 --water-seed 27.7330,-15.6050 \
--water-color sea --water-depth 20 --waves 2.4 --water-spp 2 \
--sun-az 205 --sun-el 20 --haze 0.05 --mist 2.0 --dem work/beachsea_s.npz
```

夜景：把太阳换成 `--time night --moon 0 --waves 1.2 --mist 0.5`，后处理用 `--exposure 'auto*1.4' --sat 1.1`。
