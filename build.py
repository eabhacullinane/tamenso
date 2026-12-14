#!/usr/bin/env python3
"""Build the Táménso site.

Edit the words in src/content/<lang>.json and the layout in src/template.html,
then run:   python3 build.py
It writes index.html (English), it/index.html and fr/index.html.
No dependencies: plain Python 3. Commit the generated files; GitHub Pages serves them.
"""
import hashlib
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
TEMPLATE = (ROOT / "src" / "template.html").read_text(encoding="utf-8")
LANGS = ["en", "it", "fr"]
RAW_KEYS = {"lang", "path", "lessons.json"}  # inserted as-is
CONFIG = json.loads((ROOT / "src" / "config.json").read_text(encoding="utf-8"))
#  booking_url: full link to the booking page (e.g. Cal.com)
#  whatsapp:    number in international format, digits only (e.g. 39XXXXXXXXXX)
#  photo:       path to Eabha's photo, e.g. /assets/img/eabha.jpg
IF_BLOCK = re.compile(r"<!--if (cfg\.[\w]+)-->((?:(?!<!--if ).)*?)(?:<!--else-->((?:(?!<!--if ).)*?))?<!--endif-->", re.S)


def conditionals(text: str, content: dict) -> str:
    """Keep or drop <!--if cfg.x-->…<!--else-->…<!--endif--> blocks (innermost first)."""
    while True:
        new = IF_BLOCK.sub(lambda m: m.group(2) if content.get(m.group(1)) else (m.group(3) or ""), text)
        if new == text:
            return new
        text = new


def render(lang: str) -> str:
    content = json.loads((ROOT / "src" / "content" / f"{lang}.json").read_text(encoding="utf-8"))
    lessons = (ROOT / "src" / "content" / f"lessons.{lang}.json").read_text(encoding="utf-8")
    content["lessons.json"] = json.dumps(json.loads(lessons), ensure_ascii=False).replace("</", "<\\/")
    for code in LANGS:
        content[f"cur.{code}"] = 'aria-current="page"' if code == lang else ""
    for k, v in CONFIG.items():
        if not k.startswith("_"):
            content[f"cfg.{k}"] = str(v).strip().lstrip("+").replace(" ", "") if k == "whatsapp" else str(v).strip()

    def sub(match: re.Match) -> str:
        key = match.group(1)
        if key not in content:
            raise KeyError(f"[{lang}] missing text for {{{{{key}}}}}")
        value = content[key]
        if key in RAW_KEYS or key.startswith("cur."):
            return value
        return html.escape(value, quote=True)

    out = re.sub(r"\{\{\s*([\w.]+)\s*\}\}", sub, conditionals(TEMPLATE, content))
    # Cache-busting: the file's fingerprint changes whenever it changes, so browsers fetch the new version
    for name in ("styles.css", "script.js"):
        tag = hashlib.md5((ROOT / name).read_bytes()).hexdigest()[:8]
        out = re.sub(r'(["\'])/' + re.escape(name) + r'(\?v=[^"\']*)?\1', r'\1/' + name + '?v=' + tag + r'\1', out)
    return out


def main() -> None:
    for lang in LANGS:
        out = ROOT / ("index.html" if lang == "en" else f"{lang}/index.html")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(render(lang), encoding="utf-8")
        print("built", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
