#!/usr/bin/env python3
"""Re-import the parts of the site that come from a LiMDM checkout.

Usage: scripts/sync.py /path/to/limdm

Copies CHANGELOG.md and LICENSE to docs/, internal/server/openapi.json and the vendored
Swagger UI to static/api/. Every other page is maintained in this repository, which is the
source of truth for the documentation; the product has no docs/ folder any more.

Changelog links to https://docs.limdm.com/ become site paths, so `npm run build` fails on a
page or anchor that does not exist; other relative links point to the product on GitHub.
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
STATIC = os.path.join(ROOT, "static")
SITE = "https://docs.limdm.com/"
GH = "https://github.com/MalteKiefer/limdm/blob/main/"


def link(m):
    target = m.group(2)
    if target.startswith(SITE):
        return f"{m.group(1)}(/{target[len(SITE):]})"
    if re.match(r"^(https?:|mailto:|#)", target):
        return m.group(0)
    return f"{m.group(1)}({GH}{target})"


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    log = open(os.path.join(src, "CHANGELOG.md"), encoding="utf-8").read()
    log = re.sub(r"(\[[^\]]*\])\(([^)\s]+)\)", link, log)
    front = (
        '---\ntitle: "Changelog"\ndescription: "All notable changes per release, newest first."\n'
        "sidebar_position: 7\n---\n\n"
    )
    open(os.path.join(DOCS, "changelog.md"), "w", encoding="utf-8").write(front + log)

    lic = open(os.path.join(src, "LICENSE"), encoding="utf-8").read()
    with open(os.path.join(DOCS, "license.md"), "w", encoding="utf-8") as f:
        f.write('---\ntitle: "License"\ndescription: "LiMDM is released under the MIT License."\n')
        f.write("sidebar_position: 8\n---\n\n")
        f.write("# License\n\nLiMDM is released under the MIT License.\n\n```text\n" + lic.strip() + "\n```\n")

    shutil.copyfile(os.path.join(src, "internal/server/openapi.json"), os.path.join(STATIC, "api/openapi.json"))

    vendor_src = os.path.join(src, "internal/server/web/static/vendor/swagger-ui")
    vendor_dst = os.path.join(STATIC, "api/swagger/vendor/swagger-ui")
    shutil.rmtree(vendor_dst, ignore_errors=True)
    shutil.copytree(vendor_src, vendor_dst)
    print("synced changelog, license, openapi.json and Swagger UI from", src)


if __name__ == "__main__":
    main()
