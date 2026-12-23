# 法廌说本地视频调试说明

本项目当前采用本机静态服务模式播放视频，只用于微信开发者工具本地调试，不代表正式上线方案。

## 1. 一键启动方式

在项目根目录双击：

```text
启动本地视频服务.bat
```

脚本会自动进入当前项目的 `static` 目录，并启动：

```bat
python -m http.server 8899
```

如果 `python` 不可用，会自动尝试：

```bat
py -m http.server 8899
```

启动后不要关闭弹出的命令行窗口。关闭窗口后，小程序会无法访问本地视频，并可能出现：

```text
ERR_CONNECTION_REFUSED
```

## 2. 视频文件放置位置

把视频文件放到项目目录：

```text
static/videos/
```

当前项目路径下就是：

```text
D:\桌面文件\123456\123456\static\videos\
```

推荐文件名：

```text
bangxin.mp4
wangbao01.mp4
wangbao02.mp4
wangbao03.mp4
wangbao04.mp4
wangbao05.mp4
bullying01.mp4
```

## 3. 浏览器测试

启动 bat 后，在浏览器打开：

```text
http://127.0.0.1:8899/videos/bangxin.mp4
```

如果浏览器能打开视频，再回到微信开发者工具重新编译小程序，进入视频页播放。

小程序中的本地视频基础地址是：

```text
http://127.0.0.1:8899/videos/
```

## 4. 手动命令备用方式

如果不使用 bat，也可以在 Windows 命令行运行：

```bat
cd /d D:\桌面文件\123456\123456\static
python -m http.server 8899
```

## 5. 项目配置位置

本地视频配置在：

```text
utils/devConfig.js
```

默认配置：

```js
const DEV_VIDEO_BASE_URL = 'http://127.0.0.1:8899/videos/'
```

如果端口变了，只需要改这里的 `videoBaseUrl`。

## 6. 别人电脑路径不同怎么办

不需要改成 D 盘绝对路径。只需要：

1. 把 `启动本地视频服务.bat` 放在项目根目录
2. 把 mp4 放到自己项目的 `static/videos/`
3. 双击 `启动本地视频服务.bat`
4. 保持 `utils/devConfig.js` 的 `videoBaseUrl` 为 `http://127.0.0.1:8899/videos/`
5. 如果端口变了，只改 `utils/devConfig.js` 里的 `videoBaseUrl`

## 7. 微信开发者工具设置

开发阶段可以在微信开发者工具的“详情 / 本地设置”中勾选：

```text
不校验合法域名、web-view、TLS 版本以及 HTTPS 证书
```

这个设置只用于开发调试。正式上线时仍需要 HTTPS、合法域名或云存储。

## 8. 真机预览说明

如果用手机真机预览，`127.0.0.1` 指的是手机自己，不是电脑。

真机预览需要把 `utils/devConfig.js` 中的 `videoBaseUrl` 改成电脑局域网 IP，例如：

```text
http://192.168.1.10:8899/videos/
```

手机和电脑必须在同一个 Wi-Fi。这仍然只是本地调试方案，不是上线方案。

## 9. 视频编码检查

如果 mp4 地址能访问，但微信开发者工具提示 `Format error` 或小程序仍然报：

```text
MEDIA_ERR_SRC_NOT_SUPPORTED
```

通常是编码兼容问题。推荐用 ffmpeg 转码：

```bash
ffmpeg -i input.mp4 -c:v libx264 -profile:v baseline -level 3.1 -pix_fmt yuv420p -c:a aac -movflags +faststart output.mp4
```

然后把 `output.mp4` 改名为对应文件，例如：

```text
bangxin.mp4
```

再放回：

```text
static/videos/
```

## 10. 小程序有声音但无画面的处理方式

如果浏览器能播放，但小程序只能听到声音、看不到画面，大概率是视频编码不兼容微信小程序 `video` 组件。

推荐处理流程：

1. 把原始视频放到：

```text
static/videos_source/
```

2. 双击项目根目录下的：

```text
转码本地视频_小程序兼容.bat
```

3. 转码后的视频会输出到：

```text
static/videos/
```

4. 再双击：

```text
启动本地视频服务.bat
```

5. 浏览器访问：

```text
http://127.0.0.1:8899/videos/视频文件名.mp4
```

例如：

```text
http://127.0.0.1:8899/videos/bangxin.mp4
```

6. 微信开发者工具中清缓存并重新编译，再进入视频页测试。

推荐视频格式：

```text
H.264 + AAC + yuv420p + mp4
```

转码脚本会使用以下参数：

```bash
ffmpeg -y -i "输入文件" -c:v libx264 -profile:v baseline -level 3.1 -pix_fmt yuv420p -r 30 -c:a aac -b:a 128k -movflags +faststart "输出文件"
```

注意：转码脚本只处理英文、数字、下划线、短横线、点组成的 `.mp4` 文件名。如果原始文件名包含中文或空格，请先改成英文短名，例如 `bangxin.mp4`、`wangbao01.mp4`、`bullying01.mp4`。

## 11. 快速排查

如果视频仍然打不开，按顺序检查：

1. `启动本地视频服务.bat` 的命令行窗口是否还在运行
2. 浏览器能否打开 `http://127.0.0.1:8899/videos/bangxin.mp4`
3. 文件是否真的在 `static/videos/`
4. `data/videos.js` 中的 `fileName` 是否和文件名完全一致
5. `utils/devConfig.js` 中端口是否正确
6. 微信开发者工具是否勾选了开发阶段不校验合法域名
7. mp4 是否为 H.264 + AAC 编码
8. 如果有声音无画面，请先用 `转码本地视频_小程序兼容.bat` 重新转码
