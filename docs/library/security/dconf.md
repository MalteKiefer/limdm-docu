---
title: "com.limdm.dconf (list)"
description: "Set and lock GNOME settings through dconf."
sidebar_position: 5
sidebar_label: "com.limdm.dconf (list)"
---

# `com.limdm.dconf` (list)

Console: **GNOME settings (dconf)**.

```json
{"settings": {"/org/gnome/desktop/interface/clock-show-seconds": "true",
              "/org/gnome/desktop/background/picture-uri": "'file:///usr/share/backgrounds/corp.png'"},
 "locks": ["/org/gnome/desktop/background/"]}
```

| Field | Type | Rules |
|---|---|---|
| `settings` | object of text | key: full path `/dir/key`; value: GVariant text on one line, up to 1024 characters (strings in single quotes) |
| `locks` | list of text | keys, or directories ending in `/`, users cannot change |

Defaults for every user of GNOME and other dconf based desktops. Merged by key (a later item
wins), locks are joined. Written to `/etc/dconf/db/local.d/70-limdm-custom` and
`/etc/dconf/db/local.d/locks/70-limdm-custom`, next to the screen lock settings, and compiled
with `dconf update`. A failed `dconf update` is run again while the database is missing or
older than its key files. Removing the declaration removes both files; releasing or
uninstalling the agent removes every dconf setting and lock LiMDM wrote (since 0.31.0).
LiMDM never writes a minimal `/etc/dconf/profile/gdm` that would shadow the vendor profile
(since 0.38.0), so on Fedora the greeter keeps reading the distribution's databases
(authselect smartcard and fingerprint settings).

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.dconf`

Console: **GNOME settings (dconf)**. GNOME (dconf) defaults for every user, optionally locked.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `settings` | map of string | **Settings** dconf path and GVariant value, for example /org/gnome/desktop/session/idle-delay = uint32 300. |  |
| `locks` | list of string | **Locked keys** Users cannot change these keys. |  |

<details>
<summary>Example payload</summary>

```json
{
  "settings": {
    "/org/gnome/desktop/interface/clock-show-seconds": "true"
  },
  "locks": [
    "/org/gnome/desktop/interface/clock-show-seconds"
  ]
}
```

</details>

