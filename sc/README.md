# sc · 本地音乐播放器

一个基于 **Flask** 的小型音频播放器，可扫描本地音乐目录，或从 GitHub 仓库目录（如 `soft/music`）拉取音频列表并在线播放。
配合仓库里的 `soft/` 音乐库使用。

## 文件

| 文件 | 说明 |
|------|------|
| `play.py` | Flask 服务，构建本地/远程音频文件树并提供播放接口 |
| `player.py` | 播放器实现（早期版本） |
| `player3.py` | 播放器实现（较新版本） |
| `play-5000.bat` / `play-5001.bat` | Windows 启动脚本（分别在 5000 / 5001 端口启动） |
| `last_github_url.txt` | 记住上一次使用的 GitHub 音乐目录链接 |

## 运行

```bash
# 安装依赖
pip install flask

# 启动（端口见脚本或自行指定）
python3 play.py
```

在 `play.py` 顶部的配置区把 `LOCAL_AUDIO_DIR` 改成你本机的音乐目录即可。
支持的格式：mp3 / wav / ogg / m4a / flac / aac。

> 说明：脚本里的默认路径是 Windows 本地目录（`D:\Download\music-\music`），在其它系统上按需修改。
