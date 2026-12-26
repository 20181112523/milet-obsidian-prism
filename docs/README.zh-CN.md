<div align="center">

<img src="../assets/logo.svg" width="84" height="84" alt="Obsidian Prism Logo" />

# Milet Obsidian Prism · 黑曜棱镜（个人增强版）

**基于 [`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism) 改造，面向个人使用场景持续做个性化 UI 与工作流增强**

[English](../README.md) | **简体中文 (当前)**

[**路线图 (Roadmap)**](./ROADMAP.md) · [**更新日志 (CHANGELOG)**](../CHANGELOG.md) · [**下载安装包 (Releases)**](https://github.com/20181112523/milet-obsidian-prism/releases) · [**问题反馈 (Issues)**](https://github.com/20181112523/milet-obsidian-prism/issues)

<p>
  <a href="https://github.com/20181112523/milet-obsidian-prism/releases"><img src="https://img.shields.io/github/v/release/20181112523/milet-obsidian-prism?style=flat-square&color=3186ff&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Version-1.2.0-0f172a?style=flat-square" alt="Version 1.2.0" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20Universal%20%7C%20Linux-1e293b?style=flat-square" alt="Platform" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="../NOTICE"><img src="https://img.shields.io/badge/Attribution-Required%20(NOTICE)-8b5cf6?style=flat-square" alt="Attribution Required" /></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/screenshots/hero-dark.webp" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/screenshots/hero-light.webp" />
  <img src="../assets/screenshots/hero-dark.webp" width="100%" alt="Obsidian Prism v1.2.0 界面演示" />
</picture>

</div>

> **免责声明与分支说明**
>
> 本仓库基于 [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism) 二次改造，按个人使用习惯增补了功能与交互优化。
> **Obsidian Prism is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> 所有增强模块均按需启停（关闭态 `0 B` 负担），绝不篡改宿主二进制（`app.asar`）与宿主数据库（`state.vscdb` / `conversations/*.db`）。

---

## 本分支个性化增强内容

在保留上游 **Obsidian Prism (`v1.2.0`)** 核心能力（Classic / Borealis 双旗舰主题、Codex 风格清爽对话流、行内 Diff、双池额度试管、思考流翻译、右侧 Prism Dock `Alt+Shift+P`）的基础上，新增并定制了以下功能：

- **使用统计面板（Stats Dashboard）**：独立统计主舞台与 Prism Dock 统计标签页，支持价格库与手动刷新价格。
- **Gemini / Hakimi 精灵桌宠**：WebP 桌宠接入 LLM 对话与 Mascot 选择器，并提供可选 `pet-hakimi` 高清桌宠 DLC。
- **PowerTools 风格遥测状态栏**：支持上下文环、配额环、速率统计、token 拆分与子代理上下文展示。
- **输入框与侧栏光束（Beams）**：进度球、侧栏光束、输入框工作光束与 Dock 光束配置页。
- **提示词增强中枢 & 精简建议器**：输入框右上角磁吸中枢，复用共享 LLM 配置，支持内网 `allowPrivateIp` 显式开关、保留 Lexical 引用及精简两轮上下文建议。
- **Direct-API 外部子代理**：可开关的外部子代理，支持自定义 LLM 供应商协议。
- **工作区效率增强**：只读输入框 Git 分支条、长文本粘贴自动折叠为 `.txt`、对话 Markdown 导出、拖入文件夹快速创建项目。
- **内置精选壁纸 & 自托管锁版 DLC**：内置精选壁纸、平滑光学滑块，所有 DLC 清单与压缩包均已锁死版本并托管在本仓库 GitHub Pages。

---

## 快速安装

1. **独立安装包（推荐）** — 前往 [**Releases**](https://github.com/20181112523/milet-obsidian-prism/releases) 下载：
   - **Windows (`x64`)**：直接运行 `milet-obsidian-prism-installer.exe`
   - **macOS (`Universal`)**：打开 `Obsidian-Prism-macOS-universal.dmg`
   - **Linux**：解压 `obsidian-prism-linux-portable.tar.gz`
2. **源码零 `.exe` 部署**（需 Node.js >= 22）：
   ```bash
   npm run install:plugin
   ```
3. 安装后在 Antigravity 内按 **`Alt+Shift+P`** 呼出 **Prism Dock**，按需开关各模块。

---

## 目录结构与安全边界

<details>
<summary>展开查看目录结构与工程门禁</summary>

```text
milet-obsidian-prism/
├── plugin.json                         # Antigravity 原生插件清单 (obsidian-prism@1.2.0)
├── src/                                # L0-L4 通道注册表、配置校验、守护进程与 DLC 服务
├── sidecars/                           # 仅绑定 127.0.0.1 的本地服务与自动更新模块
├── vendor/                             # 按需注入 UI 模块（关态 0 B）
├── installer/                          # Windows C# 与 macOS Swift 独立安装器
└── test/gates/                         # 28 项自动化架构、体积预算与安全门禁
```

- **宿主零触碰**：绝不修改 `app.asar`、`state.vscdb` 或 `conversations/*.db`。
- **仅回环监听**：所有本地 HTTP 服务严格绑定 `127.0.0.1`。
- **门禁校验**：执行 `npm run test:gates` 验证 28 项工程红线。

</details>

---

## 归属声明与开源协议

- **上游项目**：基于 [**`RMvdesi/obsidian-prism`**](https://github.com/RMvdesi/obsidian-prism) 改造，遵循 **GPL-3.0-only** 开源协议（[`LICENSE`](../LICENSE) · [`NOTICE`](../NOTICE)）。
- **元素周期表设计归属声明**：Channel 8 元素周期表模型选择器（含默认 2D 扁平模式与可选 3D 键盘模式）源于原作者另一设计稿仓库 **[`RMvdesi/prism-periodic-console`](https://github.com/RMvdesi/prism-periodic-console)**（GPL-3.0）。
- **Borealis 陶瓷主题**：官方主题包源自 [**`RMvdesi/prism-borealis-console`**](https://github.com/RMvdesi/prism-borealis-console)。

<details>
<summary>引用格式（BibTeX）</summary>

```bibtex
@software{obsidian_prism,
  title        = {Obsidian Prism},
  author       = {RMvdesi},
  version      = {1.2.0},
  url          = {https://github.com/RMvdesi/obsidian-prism},
  license      = {GPL-3.0-only}
}
```

</details>
