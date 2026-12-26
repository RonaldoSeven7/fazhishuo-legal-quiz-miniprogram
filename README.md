# 法廌说微信小程序（普法学习与题库纯前端原型）

面向普法学习、分类答题、错题收藏与学习统计的微信小程序**纯前端原型**（无真实后端服务，登录 Token 为前端 Mock）。

> **English Overview**: A pure-frontend WeChat Mini Program prototype for legal literacy quizzes and learning statistics (with ECharts via `ec-canvas`). No live backend is connected.

## 目录与功能结构

- `pages/`：学习、关卡、题库练习、结果报告、收藏、排行榜、积分、视频播放、设置、模拟登录等页面
- `data/`：本地静态分类题库（`questions*.js`）与视频索引（`videos.js`）
- `utils/`：状态管理、本地缓存、统计与视频源配置（`devConfig.js` 默认指向 `http://127.0.0.1:8899/videos/`）
- `ec-canvas/`：第三方 ECharts 微信小程序图表组件
- `README_LOCAL_VIDEO.md`：本地视频转码与联调说明

## 已知局限与待补充材料

- 本仓库**无真实后端鉴权或云数据库**，不代表已上线商用小程序。
- 约 188 MB 本地普法视频（`static/`）与 `project.private.config.json` 已排除。
- **展示材料待补充**：微信开发者工具模拟器关键页面截图。

## 后续展望

- 接入真实云函数/后端接口实现题目管理与用户进度同步。
- 补充 `package.json` 与模拟器运行截图。
