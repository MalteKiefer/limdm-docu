#!/usr/bin/env python3
"""Re-import the generated parts of the site from a LiMDM checkout.

Usage: scripts/sync.py /path/to/limdm

Copies CHANGELOG.md (links into the product docs become site links) and LICENSE to docs/,
internal/server/openapi.json and the vendored Swagger UI to static/api/. Run `npm run build`
afterwards: a link to a product page that moved fails the build.
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
STATIC = os.path.join(ROOT, "static")
GH = "https://github.com/MalteKiefer/limdm/blob/main/"

# product document -> site page (for links in the changelog)
PAGES = {
    "README.md": "/",  # the home page
    "admin-api.md": "api/index.md",
    "agent.md": "installation/agent/index.md",
    "api.md": "api/agent-api.md",
    "backup.md": "operations/backup/index.md",
    "brand-guidelines.md": "development/brand.md",
    "compliance.md": "compliance/index.md",
    "concepts.md": "concepts/index.md",
    "configuration.md": "operations/environment.md",
    "console.md": "console/index.md",
    "declarations.md": "library/index.md",
    "desktop-login.md": "installation/desktop-login.md",
    "development.md": "development/index.md",
    "disk-encryption.md": "security/disk-encryption.md",
    "high-availability.md": "installation/high-availability.md",
    "i18n.md": "development/i18n.md",
    "installation.md": "installation/index.md",
    "keys.md": "installation/keys.md",
    "logs.md": "operations/logs/index.md",
    "network.md": "security/network.md",
    "notifications.md": "operations/notifications.md",
    "operations.md": "operations/index.md",
    "packages.md": "console/software/packages.md",
    "patching.md": "patching/index.md",
    "proxmox.md": "installation/agent/proxmox.md",
    "remote-shell.md": "security/remote-shell.md",
    "retention.md": "operations/retention.md",
    "security.md": "security/index.md",
    "software.md": "console/software/index.md",
    "tenants.md": "concepts/tenants.md",
    "vulnerabilities.md": "patching/vulnerabilities.md",
    "workloads.md": "console/workloads.md",
}
# anchors that moved to another page than the document's main page
ANCHORS = {
    ("operations.md", "upgrading-from-015-to-016"): "operations/upgrades.md",
    ("operations.md", "upgrading-from-016-to-017"): "operations/upgrades.md",
}


def link(m):
    target = m.group(2)
    if re.match(r"^(https?:|mailto:|#)", target):
        return m.group(0)
    path, _, frag = target.partition("#")
    if path.startswith("docs/") and path[5:] in PAGES:
        page = ANCHORS.get((path[5:], frag), PAGES[path[5:]])
        return f"{m.group(1)}({page}{'#' + frag if frag else ''})"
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
