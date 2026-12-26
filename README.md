<div align="center">

<img src="assets/logo.svg" width="84" height="84" alt="Obsidian Prism Logo" />

# Milet Obsidian Prism

**Personal fork of [`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism) with tailored UI & workflow enhancements for Google Antigravity**

**English (Current)** | [简体中文](./docs/README.zh-CN.md)

[**Roadmap**](./docs/ROADMAP.md) · [**Changelog**](./CHANGELOG.md) · [**Releases**](https://github.com/20181112523/milet-obsidian-prism/releases) · [**Issues**](https://github.com/20181112523/milet-obsidian-prism/issues)

<p>
  <a href="https://github.com/20181112523/milet-obsidian-prism/releases"><img src="https://img.shields.io/github/v/release/20181112523/milet-obsidian-prism?style=flat-square&color=3186ff&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Version-1.2.1-0f172a?style=flat-square" alt="Version 1.2.1" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20Universal%20%7C%20Linux-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Attribution-Required%20(NOTICE)-8b5cf6?style=flat-square" alt="Attribution Required" /></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/hero-dark.webp" />
  <source media="(prefers-color-scheme: light)" srcset="assets/screenshots/hero-light.webp" />
  <img src="assets/screenshots/hero-dark.webp" width="100%" alt="Obsidian Prism v1.2.1 showcase" />
</picture>

</div>

> **Non-Affiliation & Fork Notice**
>
> This repository is a personal customized fork built on top of [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism).
> **Obsidian Prism is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> All modules are strictly opt-in (`0 B` when disabled) and never modify host binaries (`app.asar`) or host SQLite databases (`state.vscdb` / `conversations/*.db`).

---

## What's Added in This Personal Fork

Built upon upstream **Obsidian Prism (`v1.2.1`)** (Classic & Borealis themes, Codex-style clean conversation flow, inline diff, dual-window quota vial, thought translator, and Prism Dock `Alt+Shift+P`), this fork adds:

- **Usage Stats Dashboard**: Dedicated usage stats stage + Prism Dock stats tab, with a pricing store and manual pricing refresh RPC.
- **Gemini & Hakimi Sprite Pets**: WebP desktop pet with LLM chat and Mascot selector, plus optional `pet-hakimi` HD sprite pet DLC.
- **PowerTools-Style Telemetry Bar**: Compact status bar with context/quota rings, speed stats, token breakdown, and subagent context.
- **Composer & Sidebar Beams**: Progress orb, sidebar beam, composer working beam, and Dock Beams tab.
- **Prompt Enhancer Hub & Compact Suggester**: Magnetic top-right composer hub reusing shared LLM profiles, `allowPrivateIp` opt-in, Lexical reference preservation, and 2-turn suggester context.
- **Direct-API External Subagent**: Toggleable external subagent supporting custom LLM provider protocols.
- **Workspace Shortcuts**: Read-only composer Git branch bar, long-paste collapse to `.txt`, conversation Markdown export, and drag-folder project creation.
- **Bundled Curated Wallpapers & Self-Hosted DLCs**: Built-in curated wallpapers, smooth optics sliders, and version-pinned DLC packages hosted on this repository's GitHub Pages.

---

## Quick Installation

1. **Standalone Installer (Recommended)** — Download from [**Releases**](https://github.com/20181112523/milet-obsidian-prism/releases):
   - **Windows (`x64`)**: Run `milet-obsidian-prism-installer.exe`
   - **macOS (`Universal`)**: Open `Obsidian-Prism-macOS-universal.dmg`
   - **Linux**: Extract `obsidian-prism-linux-portable.tar.gz`
2. **Source / Zero-`.exe` CLI** (Node.js >= 22):
   ```bash
   npm run install:plugin
   ```
3. Press **`Alt+Shift+P`** inside Antigravity to open **Prism Dock** and toggle any module on demand.

---

## Architecture & Safety Boundaries

<details>
<summary>Directory layout & safety guarantees</summary>

```text
milet-obsidian-prism/
├── plugin.json                         # Antigravity native plugin manifest (obsidian-prism@1.2.1)
├── src/                                # L0-L4 channel registry, config schema, daemon & DLC services
├── sidecars/                           # Localhost-only (127.0.0.1) daemon & auto-update service
├── vendor/                             # On-demand UI modules (0 B when disabled)
├── installer/                          # Windows C# & macOS Swift standalone installers
└── test/gates/                         # 28 automated architectural, budget & security gates
```

- **Zero host binary/DB tampering**: Never patches `app.asar`, `state.vscdb`, or `conversations/*.db`.
- **Loopback-only local servers**: All local HTTP endpoints explicitly bind to `127.0.0.1`.
- **Verification**: Run `npm run test:gates` to verify all 28 engineering gates.

</details>

---

## Attribution & License

- **Upstream Project**: Based on [**`RMvdesi/obsidian-prism`**](https://github.com/RMvdesi/obsidian-prism) under **GPL-3.0-only** ([`LICENSE`](./LICENSE) · [`NOTICE`](./NOTICE)).
- **Periodic Table Design Provenance**: The Channel 8 periodic-table model picker (both the default 2D flat mode and optional 3D keyboard mode) originates from [**`RMvdesi/prism-periodic-console`**](https://github.com/RMvdesi/prism-periodic-console) under GPL-3.0.
- **Borealis Ceramic Theme**: Official theme pack authored in [**`RMvdesi/prism-borealis-console`**](https://github.com/RMvdesi/prism-borealis-console).

<details>
<summary>Citation (BibTeX)</summary>

```bibtex
@software{obsidian_prism,
  title        = {Obsidian Prism},
  author       = {RMvdesi},
  version      = {1.2.1},
  url          = {https://github.com/RMvdesi/obsidian-prism},
  license      = {GPL-3.0-only}
}
```

</details>
