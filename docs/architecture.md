# Architecture

## Why this layout

`susu-tools` 是一个**二次元主题的个人工具站 monorepo**，三类内容：

1. **Ship** — 自研 / 二开工具，`projects/` 是唯一开发与发布地
2. **自习室** — 课业产出：复习资料 / 课程笔记 / 开源作业，`web/study.html`
3. **随笔** — 工具使用理解与复盘，`web/blog.html`

站点本身（`web/`）部署在 Cloudflare Pages。第三方工具目录已于 2026-09 下架：
同质化高、无个人特色；精品安利改由随笔承载。

```text
projects/*  ──link/mention──►  web/index.html  ──Cloudflare──►  susu-2x9.pages.dev
                                    │
                                    ├──► blog.html（随笔）
                                    └──► study.html（自习室）
```

## Directory contracts

| Path | Contract |
|------|----------|
| `web/` | **Deployable static site.** Only files needed by the browser. Cloudflare Pages asset root. |
| `web/assets/js/oml2d.min.js` + `web/assets/models/` | Live2D 看板娘自托管资源（库 + 4 个模型），勿手改 |
| `web/assets/voice/` | 看板娘预录语音包（p0~p8.mp3），缺失时只出气泡不出声 |
| `web/assets/js/live2d.js` | 看板娘加载器：位置 / 模型列表 / 交互与语音逻辑 |
| `web/assets/js/starfield.js` | 氛围层：暗色星空流星 / 浅色樱花，单帧异常不终止循环 |
| `web/study.html` + `web/assets/js/study.js` | AI 课程中心（`learn.json` 驱动 3 条系统化学习路径）；`web/archive.html` 收纳研究生课业归档（`study.json`） |
| `web/learn/` + `scripts/build_learn.py` | AI 课程生成页（`D:\agent\Qwen` 与 `D:\agent\B-learn-llm` 精选生成，含脱敏与双端公式）+ 技能树进度清单 |
| `web/works.html` + `web/works/ai-video.html` | 开源作品总览与 AI 视频生产工厂详情页 |
| `scripts/sync_nav.py` | 全站极简 4 项主导航与正式页脚统一工具（`--check` 门禁） |
| `web/assets/data/study.json` | 自习室唯一数据源；新增资料只改这里，不动 HTML |
| `web/notes/` | 自习室图文笔记页（生成产物）。源 md 在仓库外 `3_coursework/2026-autumn/`，由 `scripts/build_notes.py` 生成，勿手改 HTML |
| `web/mindmap.html` + `web/assets/js/mindmap.js` | 交互思维导图页：markmap 渲染，课程 tab + fit/缩放/展开收起 |
| `web/assets/js/markmap-bundle.js` | markmap-lib + markmap-view + d3 自托管打包（esbuild IIFE），勿手改 |
| `web/assets/mindmaps/` + `web/assets/data/mindmaps.json` | 导图数据源（已剥 mermaid 块）+ 清单 |
| `web/assets/files/` | 小体积课业资料（单个 < 10MB）；大文件走 GitHub Releases，卡片填完整 URL |
| `projects/` | **Shippable tools.** 每个子项目自带 README、LICENSE、运行时规则 |
| `docs/` | Charter + architecture；no runtime secrets |
| `scripts/` | secrets_scan / live2d 模型下载 / 语音生成 |
| `wrangler.jsonc` | Pages config; `assets.directory` **must** stay `web`. |

## Project registry

| Project | What | Stack | Status |
|---------|------|-------|--------|
| `projects/bilinote/` | BiliNote Windows 增强版：视频 → Whisper → LLM 中文笔记 | Python + FastAPI | shipped |
| `projects/knowledge-publisher/` | Markdown 母稿 → 知乎 / 抖音多平台发布包 | Python + markdown-it | shipped |
| `projects/ppt-doctor/` | 医生 AI PPT 生成器：主题 → 大纲 → .pptx | Electron + React + TS | shipped |
| `projects/qing-tong/` | 千瞳：2D 视频 → 可交互 3D 场景 | FastAPI + Three.js | incubating |
| `projects/bg-skin/` | VS Code 编辑器背景壁纸扩展 | VS Code Extension (JS) | shipped |

## Governance

- **Single source of truth**: all first-party tools are developed *inside* this monorepo.
  Former standalone repos (knowledge-publisher, ppt_doctor, QingTong, bg-skin) are retired;
  never edit a retired copy. Full-history backups live as git bundles outside the repo.
- **Default home for new tools**: `projects/<kebab-case-name>/`. Incubate first, graduate later —
  promote to a standalone repo only when it needs its own identity / release channel / user base,
  carrying history via `git filter-repo`.
- **Releases**: tag + GitHub Release, named `<project>-v<semver>` (e.g. `bg-skin-v0.5.1`).
- **No generic tool directory**: 第三方工具不做目录收录；精品安利写进随笔。
- **自习室边界**: 只放自己整理的资料与本人作业；老师课件 / 教材 PDF / 真题原卷不上传。
  作业开源前确认课程规定，并清除学号、姓名、电话、教师评语等个人信息。
  作业走「孵化-毕业」：小作业留在自习室，完整的课程设计晋级进 `projects/`。
  学习资料源 md 统一放仓库外 `3_coursework/2026-autumn/`，仓库只收生成产物。
- **Secrets**: never commit keys / cookies / `*.db` / runtimes; run `scripts/secrets_scan.py`
  before committing.

## Change workflows

### Publish a new project

```text
mkdir projects/<kebab-name>
  → add README.md (purpose, run, deps, license)
  → index.html 的「我的作品」加一张卡片
  → keep secrets & runtimes out of git
```

### Publish study-room notes / coursework（自习室笔记与作业发布）

```text
3_coursework/2026-autumn/<课程>/<作业>.md        ← 源稿（仓库外，含个人信息）
  → scripts/build_notes.py                    ← 生成 notes/<slug>.html + study.json 卡片
  → 公开版 redact 规则写在 NOTES 配置里        ← 电话/学号等红线信息只留本地源稿
  → 下载件（pptx/md 副本）进 web/assets/files/
  → web/sitemap.xml 登记新页
  → python scripts/check_site.py              ← 门禁：全站本地引用可达
```

案例作业专题页示例（2026-11）：`notes/chenan-case-report.html`（报告）+
`notes/chenan-case-slides.html`（PPT 在线翻页查看器，9 页 jpg 来自
`assets/img/case-slides/`）+ `notes/chenan-case-script.html`（逐页讲稿），
三页互链；生成的 PPT 成品在仓库外 `3_coursework/2026-autumn/创新与创业/`，
生成脚本基线归档在同目录 `ppt-src/`（README 记录版本差异）。

### Deploy topology

| Piece | Config |
|-------|--------|
| GitHub | `sdh0219/susu-tools` |
| Cloudflare Pages project name | `susu` (unchanged by repo rename) |
| Public URL | https://susu-2x9.pages.dev/ |
| Asset directory | `web` |

If rename breaks Git integration: CF Dashboard → project → Settings → Builds → reconnect repo → output dir `web`.

## Non-goals

- Not a package registry monorepo (no forced shared `package.json` workspace)
- Not committing multi-hundred-MB runtimes; those stay gitignored under each project
- 不重建第三方工具目录；不收录与二次元主题无关的泛推荐内容
