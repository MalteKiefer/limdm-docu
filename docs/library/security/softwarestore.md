---
title: "com.limdm.softwarestore"
description: "Restrict Flathub and the software stores on the desktop."
sidebar_position: 8
sidebar_label: "com.limdm.softwarestore"
---

# `com.limdm.softwarestore`

Console: **Software store policy**.

```json
{"restrict_flathub": true, "stores_read_only": true, "only_managed_remotes": true}
```

| Field | Type | Rules |
|---|---|---|
| `restrict_flathub` | true or false | remotes marked "Only catalog apps" offer only runtimes and catalog apps |
| `stores_read_only` | true or false | GNOME Software and KDE Discover cannot install, remove or change repositories |
| `only_managed_remotes` | true or false | every Flatpak remote not allowed under **Software**, **Remotes** is disabled, also in users' installations |

Store policy of the software catalog per blueprint; see [Store policy](../../console/software/policy.md#store-policy).

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.softwarestore`

Console: **Software store policy**. What users may install from the software stores.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `restrict_flathub` | boolean | **Only catalog apps** Remotes marked catalog only offer only catalog apps. |  |
| `stores_read_only` | boolean | **Stores read only** GNOME Software and KDE Discover cannot install. |  |
| `only_managed_remotes` | boolean | **Only managed remotes** Every other Flatpak remote is switched off. |  |

<details>
<summary>Example payload</summary>

```json
{
  "restrict_flathub": true,
  "stores_read_only": true
}
```

</details>

