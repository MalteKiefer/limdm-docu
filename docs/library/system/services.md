---
title: "com.limdm.services (list)"
description: "Enable and disable systemd or OpenRC services."
sidebar_position: 1
sidebar_label: "com.limdm.services (list)"
---

# `com.limdm.services` (list)

Console: **Services**.

```json
{"enable": [], "disable": ["cups"]}
```

| Field | Type | Rules |
|---|---|---|
| `enable` | list of text | systemd unit names (letters, digits, `@ . _ : -`) |
| `disable` | list of text | same |

Merged as a union; a unit in any `disable` list is dropped from `enable`. The agent runs
`systemctl enable --now` for listed units that are not active and `systemctl disable --now`
for active units in `disable`. Units are not masked.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.services`

Console: **Services**. systemd services to enable or disable.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `enable` | list of string | **Enable** systemd units that are enabled and started, for example sshd.service. |  |
| `disable` | list of string | **Disable** systemd units that are stopped and disabled. |  |

<details>
<summary>Example payload</summary>

```json
{
  "enable": [],
  "disable": []
}
```

</details>

