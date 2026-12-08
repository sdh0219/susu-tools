#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""sync_nav.py — 全站正式开发者导航栏的唯一事实源。

仿照大厂开发者中心的两层信息组织：
  首页 | AI 学院 ▾ | 作品集 ▾ | 资源中心 ▾ | 开源社区
同步替换 web/ 下所有页面的 <a ... class="nav-logo">...</a> 与 <ul class="nav-links" id="navLinks">...</ul>。
"""

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
WEB = REPO_ROOT / "web"

# (key, 文字, href, dropdown_items)
NAV = [
    ("home", "首页", "/index.html", []),
    ("learn", "AI 学院", "/study.html", [
        ("学习中心总览", "/study.html"),
        ("大模型从零到微调（Qwen）", "/learn/track.html?t=qwen-finetune"),
        ("Transformer 技能书", "/learn/track.html?t=transformer-books"),
        ("AI 路线与科研方法", "/learn/track.html?t=ai-research"),
        ("双线学习路线图", "/roadmap.html"),
        ("交互技能树全景图", "/learn/skill-tree.html"),
        ("知识远征地图", "/learn/expedition-map.html"),
        ("课程思维导图", "/mindmap.html"),
    ]),
    ("works", "作品集", "/works.html", [
        ("全部作品总览", "/works.html"),
        ("AI 视频生产工厂", "/works/ai-video.html"),
        ("地震局 PPT 技能", "/skill-ln-earthquake-ppt.html"),
    ]),
    ("resources", "资源中心", "/tools.html", [
        ("开发者工具桌面", "/tools.html"),
        ("工程随笔", "/blog.html"),
        ("视觉画廊", "/gallery.html"),
    ]),
    ("community", "开源社区", "/contribute.html", []),
]

ACTIVE_RULES = [
    ("index.html", "home"),
    ("works.html", "works"),
    ("works/", "works"),
    ("skill-ln-earthquake-ppt.html", "works"),
    ("study.html", "learn"),
    ("study/", "learn"),
    ("notes/", "learn"),
    ("learn/", "learn"),
    ("roadmap.html", "learn"),
    ("mindmap.html", "learn"),
    ("tools.html", "resources"),
    ("blog.html", "resources"),
    ("gallery.html", "resources"),
    ("contribute.html", "community"),
]

NAV_OPEN_RE = re.compile(r'(?P<indent>[ \t]*)<ul class="nav-links" id="navLinks">')
UL_TAG_RE = re.compile(r'<ul\b|</ul>', re.I)
LOGO_BLOCK_RE = re.compile(r'(?P<indent>[ \t]*)<a\s+[^>]*class="nav-logo"[^>]*>.*?</a>', re.S)
FOOTER_BLOCK_RE = re.compile(r'(?P<indent>[ \t]*)<footer class="footer">.*?</footer>', re.S)
TOY_SCRIPT_RE = re.compile(r'[ \t]*<script\b[^>]*src="(?:/?assets/js/(?:starfield|anime-ui|extras|danmaku)\.js)"[^>]*></script>\r?\n?', re.I)

FORMAL_FOOTER = """<footer class="footer">
    <div class="container amd-footer-inner">
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="brand-mark">SUSU</span>
        <span style="font-size:0.84rem;color:var(--text-muted);">© 2026 Susu Developer Hub · 全部开源资料免费开放</span>
      </div>
      <div class="amd-footer-links">
        <a href="/index.html">首页</a>
        <a href="/works.html">作品集</a>
        <a href="/study.html">AI 学院</a>
        <a href="/roadmap.html">学习路线</a>
        <a href="/blog.html">工程随笔</a>
        <a href="/contribute.html">开源社区</a>
        <a href="/qr.html">扫码打开</a>
      </div>
    </div>
  </footer>"""

BRAND_LOGO = (
    '<a href="/index.html" class="nav-logo">'
    '<span class="brand-mark">SUSU</span>'
    '<span class="brand-divider" aria-hidden="true"></span>'
    '<span class="brand-sub">开发者与 AI 学习空间</span>'
    '</a>'
)


def active_key(rel_path: str) -> str:
    rel = rel_path.replace("\\", "/")
    for prefix, key in ACTIVE_RULES:
        if rel == prefix or (prefix.endswith("/") and rel.startswith(prefix)):
            return key
    return ""


def render_nav(active: str = "", indent: str = "      ") -> str:
    """渲染正式开发者导航 <ul>（支持悬停/聚焦下拉菜单）。"""
    lines = [f'{indent}<ul class="nav-links" id="navLinks">']
    for key, label, href, dd in NAV:
        attrs = ' class="active" aria-current="page"' if key == active else ""
        if not dd:
            lines.append(f'{indent}  <li><a href="{href}"{attrs}>{label}</a></li>')
        else:
            lines.append(f'{indent}  <li class="nav-has-dd">')
            lines.append(f'{indent}    <a href="{href}"{attrs}>{label}<span class="nav-caret" aria-hidden="true">▾</span></a>')
            lines.append(f'{indent}    <ul class="nav-dropdown-menu">')
            for sub_label, sub_href in dd:
                lines.append(f'{indent}      <li><a href="{sub_href}">{sub_label}</a></li>')
            lines.append(f'{indent}    </ul>')
            lines.append(f'{indent}  </li>')
    lines.append(f"{indent}</ul>")
    return "\n".join(lines)


def replace_nav_block(text: str, key: str) -> str:
    m = NAV_OPEN_RE.search(text)
    if not m:
        return text
    depth = 0
    end_pos = -1
    for tm in UL_TAG_RE.finditer(text, m.start()):
        if tm.group(0).lower().startswith("<ul"):
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                end_pos = tm.end()
                break
    if end_pos == -1:
        return text
    return text[:m.start()] + render_nav(key, m.group("indent")) + text[end_pos:]


def sync_file(path: Path, check_only: bool) -> bool:
    text = path.read_text(encoding="utf-8")
    rel = path.relative_to(WEB).as_posix()
    key = active_key(rel)

    new = replace_nav_block(text, key)
    new = LOGO_BLOCK_RE.sub(lambda m: m.group("indent") + BRAND_LOGO, new, count=1)
    if rel != "learn/skill-tree.html" and rel != "learn/expedition-map.html":
        new = FOOTER_BLOCK_RE.sub(lambda m: m.group("indent") + FORMAL_FOOTER, new, count=1)
        new = TOY_SCRIPT_RE.sub("", new)
    if new == text:
        return False
    if not check_only:
        path.write_text(new, encoding="utf-8", newline="")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description="把全站导航同步为正式开发者导航")
    ap.add_argument("--check", action="store_true", help="只检查，有不一致时退出码 1")
    args = ap.parse_args()

    changed = []
    for page in sorted(WEB.rglob("*.html")):
        if sync_file(page, args.check):
            changed.append(page.relative_to(WEB).as_posix())

    verb = "需要同步" if args.check else "已同步"
    for rel in changed:
        print(f"[{verb}] {rel}")
    print(f"共 {len(changed)} 个页面{verb}")
    return 1 if (args.check and changed) else 0


if __name__ == "__main__":
    sys.exit(main())
