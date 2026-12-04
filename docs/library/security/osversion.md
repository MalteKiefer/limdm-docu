---
title: "com.limdm.osversion (list)"
description: "Minimum OS versions per distribution as a compliance requirement."
sidebar_position: 12
sidebar_label: "com.limdm.osversion (list)"
---

# `com.limdm.osversion` (list)

Console: **OS versions**.

```json
{"min": {"ubuntu": "24.04", "debian": "12", "fedora": "42"}}
```

| Field | Type | Rules |
|---|---|---|
| `min` | object of text | os-release `ID` to minimum `VERSION_ID` (digits and dots) |

Merged by distribution ID, a later item wins. Minimum versions for the `os.supported` check.
The default library item "Supported OS versions" sets Ubuntu 22.04, Debian 12 and Fedora 41.

The minimum is one of several conditions. `os.supported` fails, in this order, when

1. the running kernel series has left the repositories (Arch, Manjaro and Void Linux),
2. the release is past its end of support: Debian and Ubuntu from the distro-info-data
   tables on the device (Ubuntu ESM dates count only with Ubuntu Pro attached), every other
   distribution from `SUPPORT_END` in os-release (Fedora, openSUSE, CentOS Stream),
3. the version is below the declared minimum for its `ID`.

The detail warns 30 days before the end of support and says when no minimum is declared for
the distribution. A device without this item is still checked for 1 and 2.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.osversion`

Console: **OS versions**. Minimum operating system versions per distribution.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `min` | map of string | **Minimum versions** os-release ID as key (ubuntu, debian, fedora) and the minimum VERSION_ID as value. |  |

<details>
<summary>Example payload</summary>

```json
{
  "min": {
    "ubuntu": "22.04",
    "debian": "12",
    "fedora": "41"
  }
}
```

</details>

