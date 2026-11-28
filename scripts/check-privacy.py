#!/usr/bin/env python3
"""Fail when the built site loads anything from another host.

Usage: scripts/check-privacy.py [build]

Checks every resource reference a browser fetches on its own: src, srcset, poster and data
attributes, <link href> (stylesheets, icons, preloads), CSS url() and @import, and
fetch/import/XMLHttpRequest targets in the site's own scripts. Plain hyperlinks (<a href>)
are navigation, not requests, and are allowed.
"""
import os
import re
import sys

SITE = sys.argv[1] if len(sys.argv) > 1 else "build"
EXTERNAL = r"(?:https?:)?//[^\s\"'()<>]+"

HTML_RES = [
    re.compile(r"<(?:script|img|iframe|source|audio|video|embed|track|input)\b[^>]*?\s(?:src|poster|data)\s*=\s*[\"']?(" + EXTERNAL + ")", re.I),
    re.compile(r"\ssrcset\s*=\s*[\"'][^\"']*?(" + EXTERNAL + ")", re.I),
    re.compile(r"<link\b[^>]*?\shref\s*=\s*[\"']?(" + EXTERNAL + ")", re.I),
    re.compile(r"<object\b[^>]*?\sdata\s*=\s*[\"']?(" + EXTERNAL + ")", re.I),
]
CSS_RES = [
    re.compile(r"url\(\s*[\"']?(" + EXTERNAL + ")", re.I),
    re.compile(r"@import\s+[\"'](" + EXTERNAL + ")", re.I),
]
JS_RES = [
    re.compile(r"\b(?:fetch|importScripts|import)\s*\(\s*[\"'`](" + EXTERNAL + ")", re.I),
    re.compile(r"\.open\(\s*[\"'][A-Z]+[\"']\s*,\s*[\"'`](" + EXTERNAL + ")", re.I),
]
ALLOWED = ("http://www.w3.org/",)  # XML namespaces, never fetched
# the site's own origin (canonical links, og:image and the sitemap use the site url)
if os.environ.get("SITE_URL"):
    _own = re.match(r"https?://[^/]+/", os.environ["SITE_URL"].rstrip("/") + "/")
    if _own:
        ALLOWED += (_own.group(0),)


def scan(path, patterns, text):
    for rx in patterns:
        for m in rx.finditer(text):
            url = m.group(1)
            if not url.startswith(ALLOWED):
                yield path, url


def main():
    if not os.path.isdir(SITE):
        sys.exit(f"{SITE}: not a directory, run npm run build first")
    hits = []
    for root, _, files in os.walk(SITE):
        for f in files:
            p = os.path.join(root, f)
            ext = os.path.splitext(f)[1].lower()
            if ext not in (".html", ".css", ".js", ".svg"):
                continue
            text = open(p, encoding="utf-8", errors="replace").read()
            if ext == ".html":
                hits += scan(p, HTML_RES + CSS_RES, text)
            elif ext in (".css", ".svg"):
                hits += scan(p, CSS_RES, text)
            else:
                hits += scan(p, JS_RES, text)
    for p, url in hits:
        print(f"{os.path.relpath(p, SITE)}: {url}")
    if hits:
        sys.exit(f"{len(hits)} third party resource reference(s) found")
    print("no third party resources")


if __name__ == "__main__":
    main()
