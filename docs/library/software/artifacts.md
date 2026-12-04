---
title: "com.limdm.artifacts (list)"
description: "Install packages, scripts and files an admin uploaded to the package repository."
sidebar_position: 5
sidebar_label: "com.limdm.artifacts (list)"
---

# `com.limdm.artifacts` (list)

Console: **Uploaded packages**. Installs packages, scripts and files an admin uploaded under
**Software**, **Packages** ([Package repository](../../console/software/packages.md)). The payload names each upload by its
SHA-256; the library item is signed with the command key, so the hash the agent checks comes
from signed data.

```json
{"artifacts": [
  {"sha256": "3f5a...", "name": "vendor-vpn", "kind": "deb", "size": 1048576},
  {"sha256": "9c1e...", "name": "vendor-vpn", "kind": "rpm", "size": 1101004},
  {"sha256": "aa07...", "name": "license", "kind": "file", "size": 812, "path": "/etc/opt/vendor/license.key", "mode": "0600"}]}
```

| Field | Type | Rules |
|---|---|---|
| `artifacts[].sha256` | text | 64 lower case hex characters of an approved upload of the item's tenant |
| `artifacts[].name` | text | letters, digits, `.`, `_`, `+`, `-` |
| `artifacts[].kind` | text | `deb`, `rpm`, `apk`, `pacman`, `flatpak`, `script` or `file`, as uploaded |
| `artifacts[].size` | number | bytes, as uploaded |
| `artifacts[].path` | text | `file` only: absolute, outside user writable and virtual directories |
| `artifacts[].mode` | text | `file` only: octal, default `0644`, no setuid, setgid or sticky bit |

Merged by path or package name: a later item (a child blueprint's file or newer package)
replaces the earlier entry. At most 100 artifacts per saved item, up to 1000 in a merged
declaration. Each upload installs once per device: packages
with the native package manager (dependencies from the configured sources), only on the
matching family (`deb` on Debian and Ubuntu, `rpm` on Fedora, RHEL and SUSE, `apk` on Alpine,
`pacman` on Arch), so one item can carry the package for every family. Flatpak bundles go to
the system installation, scripts run once under the interpreter of their shebang, files are
written as root. Uploaded packages install under the agent's package lock; on Debian `apt-get
install` runs with `--no-remove`. Removing
an upload from the item does not uninstall it.

Every kind acts as root, so devices install uploads only when they were enrolled with
`allow_scripts`; other devices report the item as failed.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.artifacts`

Console: **Uploaded packages**. Uploaded packages, scripts and files to install (Software, Packages).

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `artifacts` | list of object | **Uploads** Packages, scripts and files from the package repository. |  |
| `artifacts[].sha256` | string | **SHA-256** Of the upload, as the package list shows it. |  |
| `artifacts[].name` | string | **Name** |  |
| `artifacts[].kind` | string | **Kind** | one of `"deb"`, `"rpm"`, `"apk"`, `"pacman"`, `"flatpak"`, `"script"`, `"file"` |
| `artifacts[].size` | integer | **Size (bytes)** | min 0 |
| `artifacts[].path` | string | **Path** Files only: where it is written. |  |
| `artifacts[].mode` | string | **Mode** Files only: octal, 0644 when empty. |  |

<details>
<summary>Example payload</summary>

```json
{
  "artifacts": [
    {
      "sha256": "<from Software, Packages>",
      "name": "vendor-vpn",
      "kind": "deb",
      "size": 1048576
    }
  ]
}
```

</details>

