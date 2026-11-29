---
title: "com.limdm.flatpak (list)"
description: "Install and remove Flatpak apps and manage their remotes."
sidebar_position: 3
sidebar_label: "com.limdm.flatpak (list)"
---

# `com.limdm.flatpak` (list)

Console: **Flatpak apps**.

```json
{"remotes": [{"name": "flathub", "url": "https://dl.flathub.org/repo/flathub.flatpakrepo"}],
 "install": ["org.mozilla.firefox"], "remove": []}
```

| Field | Type | Rules |
|---|---|---|
| `remotes[].name` | text | lower case letters, digits, `.`, `_`, `-` |
| `remotes[].url` | text | https: a `.flatpakrepo` file or repository URL |
| `remotes[].scope` | text | `system` (default) or `user` |
| `remotes[].disabled` | true or false | keep the remote but switch it off |
| `install` | list of text | application IDs (at least three dot separated parts) |
| `remove` | list of text | same |

Remotes merge by name and scope (a later item wins), apps as a union; `remove` wins over
`install`. Flatpak is installed when missing. Remotes go to the system installation by
default; `"scope": "user"` adds or changes the remote in the installation of every regular
user (uid 1000 and above with a home). A repository URL that differs from the configured one
is changed with `flatpak remote-modify`. Applications are installed system wide.

The device page lists Flatpak applications and remotes of the system and of every user
(**Software**, **Flatpak**). **Edit**, **Disable** and **Enable** open a prefilled library
item; **Add remote** starts an empty one. Remotes managed under **Software**, **Remotes** are
a separate mechanism ([Flatpak remotes](../../console/software/policy.md#flatpak-remotes)).

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.flatpak`

Console: **Flatpak apps**. Flatpak remotes and apps to install or remove.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `remotes` | list of object | **Remotes** |  |
| `remotes[].name` | string | **Name** |  |
| `remotes[].url` | string | **URL** .flatpakrepo file or repository URL. |  |
| `remotes[].scope` | string | **Installation** | one of `"system"` (System), `"user"` (Every user) |
| `remotes[].disabled` | boolean | **Disabled** Keep the remote but switch it off. |  |
| `install` | list of string | **Install** Flatpak application IDs, for example org.mozilla.firefox. |  |
| `remove` | list of string | **Remove** |  |

<details>
<summary>Example payload</summary>

```json
{
  "remotes": [
    {
      "name": "flathub",
      "url": "https://dl.flathub.org/repo/flathub.flatpakrepo"
    }
  ],
  "install": [
    "org.mozilla.firefox"
  ],
  "remove": []
}
```

</details>

