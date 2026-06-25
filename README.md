# 准心设置工具

一个 Windows 桌面准心工具，支持开启准心、调整颜色、大小、线条粗细、中心间距，并切换十字、圆环、圆点、自定义样式。

## 网页预览

直接打开 `index.html` 可以使用纯 HTML + CSS + JavaScript 的预览页面。网页预览包含：

- 软件介绍区
- 控制面板
- 模拟显示器预览框
- 下载按钮板块

网页预览会把当前参数保存到浏览器本地存储，并支持导出当前配置 JSON。

## 桌面程序

源码入口：

```bash
python 准心程序.py
```

已打包版本位于：

- `dist/准心程序.exe`
- `dist.7z`

## 参数逻辑

配置文件为 `crosshair_config.json`，核心参数包括：

- `color`: 准心颜色
- `size`: 准心大小
- `width`: 线条粗细
- `style`: 准心样式，支持 `cross`、`circle`、`dot`、`custom`
- `gap`: 中心间距
