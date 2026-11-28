---
description: "Install and remove distribution packages."
---

# `com.limdm.packages` (list)

Console: **Packages**.

```json
{"install": ["htop"], "remove": ["telnet"]}
```

| Field | Type | Rules |
|---|---|---|
| `install` | list of text | package names (letters, digits, `+ . _ : -`, up to 128 characters) |
| `remove` | list of text | same |

Merged as a union; a package in any `remove` list is dropped from `install`. The agent
installs what is missing and removes what is present with the native package manager (apt,
dnf, zypper, pacman, apk) every cycle.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.packages`

Console: **Packages**. System packages to install or remove.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `install` | list of string | **Install** Package names of the distribution. |  |
| `remove` | list of string | **Remove** Package names that must not be installed. |  |

??? example "Example payload"

    ```json
    {
      "install": [],
      "remove": []
    }
    ```
