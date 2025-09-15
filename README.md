# 文本排版工具（本地可运行最小实现）

Vue 3 + Vite + Tailwind + html-to-image，支持字体、行距、对齐、横/纵排、背景（纯色/渐变/图片）、尺寸、导出 PNG。

## 使用

1) 准备环境

- Node.js 18+

2) 安装依赖并运行

```bash
npm i
npm run dev
```

构建：

```bash
npm run build
```

## 放置字体

推荐：将字体放到 `src/assets/fonts/HuiWenMincho.ttf`（Vite 会处理路径，适配 GitHub Pages 子路径）。

备选：若保持 `public/fonts/`，在 GitHub Pages 的项目页（子路径）场景下需要额外处理绝对路径，建议使用推荐方式。

> 若你有多个字重，可各自 `@font-face`；请确认有合法授权再用于分发/商用。

## 背景图片（可选）

- 在左侧选择“背景类型 → 图片”，并通过文件选择器选择本地图片（会转成 dataURL，便于离线导出）。

## 注意事项

- 纵排：`writing-mode: vertical-rl; text-orientation: upright;` 已内置。
- 两端对齐：浏览器对纵排 `text-align: justify` 支持有限。
- 导出清晰度：`pixelRatio: 2`，可调大以更清晰（占内存更高）。

## 变更摘要（本次迭代）

- 修复：导出 PNG 字体与预览不一致的问题（等待字体加载 + 内联字体 dataURL + 禁用回退渲染）。
- 体验：预览容器使用 `box-sizing: border-box`，尺寸与设定一致。
- 默认：画布 600×800，默认字号 35，重置按钮同步。
- 命名：导出文件名采用 `YYYYMMDD-文本.png`，自动清理非法字符，空白转连字符，最长保留 20 字。
- Pages：提供 GitHub Actions 工作流，推送到 `main` 自动构建并发布到 GitHub Pages。

启用 Pages：仓库 Settings → Pages → Build and deployment → 选择 “GitHub Actions”。

## 目录结构

```
slogan-word/
├─ index.html
├─ package.json
├─ postcss.config.js
├─ tailwind.config.js
├─ vite.config.js
├─ src/
│  ├─ main.js
│  ├─ styles.css
│  └─ App.vue
└─ public/
   └─ fonts/
      └─ HuiWenMincho.ttf  # 请自行放入
```
