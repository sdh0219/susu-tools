#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""sync_nav.py — 全站极简 4 项开发者导航与页脚的唯一事实源。

导航结构：
  首页 | AI 课程 | 开源作品 | 社区
同步替换 web/ 下所有页面的 nav-logo、nav-links、去除 qr-btn、统一正式页脚与清理冗余脚本。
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
    ("learn", "AI 课程", "/study.html", []),
    ("works", "开源作品", "/works.html", []),
    ("community", "社区", "/contribute.html", []),
]

ACTIVE_RULES = [
    ("index.html", "home"),
    ("study.html", "learn"),
    ("study/", "learn"),
    ("learn/", "learn"),
    ("notes/", "learn"),
    ("mindmap.html", "learn"),
    ("archive.html", "learn"),
    ("works.html", "works"),
    ("works/", "works"),
    ("skill-ln-earthquake-ppt.html", "works"),
    ("contribute.html", "community"),
    ("blog.html", "community"),
]

NAV_OPEN_RE = re.compile(r'(?P<indent>[ \t]*)<ul class="nav-links" id="navLinks">')
UL_TAG_RE = re.compile(r'<ul\b|</ul>', re.I)
LOGO_BLOCK_RE = re.compile(r'(?P<indent>[ \t]*)<a\s+[^>]*class="nav-logo"[^>]*>.*?</a>', re.S)
QR_BTN_RE = re.compile(r'[ \t]*<a\s+class="qr-btn"[^>]*>.*?</a>\r?\n?', re.S)
FOOTER_BLOCK_RE = re.compile(r'(?P<indent>[ \t]*)<footer class="footer">.*?</footer>', re.S)
TOY_SCRIPT_RE = re.compile(r'[ \t]*<script\b[^>]*src="(?:/?assets/js/(?:starfield|anime-ui|extras|danmaku)\.js)"[^>]*></script>\r?\n?', re.I)

FORMAL_FOOTER = """<footer class="footer">
    <div class="container amd-footer-inner">
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="brand-mark">SUSU</span>
        <span style="font-size:0.84rem;color:var(--text-muted);">© 2026 Susu · AI 与工程学习空间</span>
      </div>
      <div class="amd-footer-links">
        <a href="/study.html">AI 课程</a>
        <a href="/works.html">开源作品</a>
        <a href="/blog.html">工程随笔</a>
        <a href="/archive.html">课业归档</a>
        <a href="/contribute.html">社区</a>
      </div>
    </div>
  </footer>"""

BRAND_LOGO = (
    '<a href="/index.html" class="nav-logo">'
    '<span class="brand-mark">SUSU</span>'
    '<span class="brand-divider" aria-hidden="true"></span>'
    '<span class="brand-sub">AI 与工程学习空间</span>'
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
    if rel != "learn/skill-tree.html":
        new = QR_BTN_RE.sub("", new)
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
