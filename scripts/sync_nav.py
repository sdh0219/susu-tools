#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""sync_nav.py — 全站导航的唯一事实源。

站点是纯静态 HTML，导航在每个页面里各有一份。以前改一次导航要手改 20+ 个文件，
笔记模板里的那份早就和主站对不上了。现在：

- 导航条目只在本文件的 NAV 里维护；
- `python scripts/sync_nav.py` 把 web/ 下所有页面的 <ul class="nav-links" id="navLinks"> 块
  替换成同一份，并按页面路径自动标记 active；
- build_notes.py / build_learn.py 生成页面时 import render_nav()，保证生成产物同样一致。

幂等：重复运行结果不变。--check 只检查不写入（CI/提交前门禁用）。
"""

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
WEB = REPO_ROOT / "web"

# (key, 文字, href)。href 一律站点绝对路径：notes/、learn/、works/ 等子目录页面无需换算相对路径
NAV = [
    ("home", "首页", "/index.html"),
    ("works", "作品", "/works.html"),
    ("learn", "学习", "/study.html"),
    ("tools", "工具", "/tools.html"),
    ("gallery", "画廊", "/gallery.html"),
    ("blog", "随笔", "/blog.html"),
    ("community", "社区", "/contribute.html"),
]

# 页面路径（相对 web/，正斜杠）→ 激活哪个导航项。按顺序匹配前缀/全名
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
    ("tools.html", "tools"),
    ("gallery.html", "gallery"),
    ("blog.html", "blog"),
    ("contribute.html", "community"),
]

NAV_BLOCK_RE = re.compile(r'(?P<indent>[ \t]*)<ul class="nav-links" id="navLinks">.*?</ul>', re.S)


def active_key(rel_path: str) -> str:
    rel = rel_path.replace("\\", "/")
    for prefix, key in ACTIVE_RULES:
        if rel == prefix or (prefix.endswith("/") and rel.startswith(prefix)):
            return key
    return ""


def render_nav(active: str = "", indent: str = "      ") -> str:
    """渲染导航 <ul>。active 为 NAV 里的 key；当前页加 class="active" + aria-current。"""
    lines = [f'{indent}<ul class="nav-links" id="navLinks">']
    for key, label, href in NAV:
        attrs = ' class="active" aria-current="page"' if key == active else ""
        lines.append(f'{indent}  <li><a href="{href}"{attrs}>{label}</a></li>')
    lines.append(f"{indent}</ul>")
    return "\n".join(lines)


def sync_file(path: Path, check_only: bool) -> bool:
    """返回 True 表示文件（将）被修改。"""
    text = path.read_text(encoding="utf-8")
    rel = path.relative_to(WEB).as_posix()
    key = active_key(rel)

    def repl(m: "re.Match[str]") -> str:
        return render_nav(key, m.group("indent"))

    new = NAV_BLOCK_RE.sub(repl, text, count=1)
    if new == text:
        return False
    if not check_only:
        path.write_text(new, encoding="utf-8", newline="")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description="把全站导航同步为 NAV 定义")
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
