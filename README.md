# Token Manager Chrome 扩展

一个用于管理在线环境和本地环境 Token 的 Chrome 扩展工具。

## 功能特点

- 自动获取线上环境的 Token
- 一键设置本地环境的 Token
- 支持手动输入 Token
- Token 一键复制功能
- 一键打开本地环境（可配置端口号和参数名）
- 清除 Token 功能
- 操作日志记录

## 安装方法

1. 打开 Chrome 浏览器，进入扩展程序页面 (`chrome://extensions/`)
2. 开启右上角的"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择本扩展程序所在的文件夹

## 使用说明

### Token 获取与设置
- 点击"获取线上 Token"按钮获取当前页面的 Token
- 点击"设置本地 Token"按钮将当前 Token 设置到本地环境
- 可以在输入框中手动输入 Token 并点击"设置"按钮

### 本地环境配置
- 可配置本地环境端口号（默认 8080）
- 可配置 URL 参数名（默认 binding）
- 点击"打开本地环境"按钮自动打开配置好的本地环境

### 其他功能
- 点击"复制 Token"按钮可复制当前 Token
- 点击"清除 Token"按钮可清除当前 Token
- 所有操作都会在日志区域显示

## 注意事项

- 确保在使用"获取线上 Token"功能时，当前页面已加载完成
- Token 会自动保存，重新打开扩展时会自动恢复
- 支持在不同标签页之间切换并设置 Token

## 技术实现

- 使用 Chrome Extension Manifest V3
- 使用 Chrome Storage API 实现数据持久化
- 使用 Content Script 实现页面交互
- 使用 Web Accessible Resources 实现脚本注入

## 开发环境

- Chrome 88+
- JavaScript ES6+# token-manger2
