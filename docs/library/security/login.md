---
title: "com.limdm.login"
description: "Desktop login with OIDC: issuer, client and sign in options."
sidebar_position: 11
sidebar_label: "com.limdm.login"
---

# `com.limdm.login`

Console: **Desktop login (OIDC)**.

```json
{"issuer": "https://accounts.google.com", "client_id": "...", "client_secret": "...",
 "allowed_domain": "example.com", "mode": "session", "reverify_hours": 720, "grace_hours": 168}
```

| Field | Type | Rules |
|---|---|---|
| `enabled` | true or false | `false` switches SSO off (for example for servers below a desktop blueprint); the agent removes its PAM hook |
| `issuer` | text | required, https |
| `client_id` | text | required |
| `client_secret` | text | stored sealed on the server, opened only for delivery to devices |
| `allowed_domain` | text | Google `hd` claim, or the email domain |
| `mode` | text | `session` (default) or `login` |
| `local_password` | true or false | login mode: the password typed at an SSO login becomes the local password until `reverify_hours` have passed |
| `reverify_hours` | number | session mode: 1 to 8760, default 720; login mode with `local_password`: 1 to 2160 |
| `grace_hours` | number | session mode: 1 to 2160, default 168 |
| `offline_grace_hours` | number | login mode: 0 to 720, default 72 |

Always name the `mode`. An item without `mode` but with `local_password` (and
`reverify_hours` up to 2160) counts as written before 0.11 and runs in login mode.

Desktop login with SSO. See [Desktop login (PAM)](../../installation/desktop-login.md).

Rules the server and agent enforce since 0.30:

* `allowed_domain` matches with ASCII case folding only; providers other than Google are
  checked by the email domain, not the `hd` claim. For a Microsoft Entra ID tenant issuer the
  agent accepts `preferred_username`, or `email` with `xms_edov`, without `email_verified`.
* A `client_secret` stored under a case variant of its key, or a sealed value that does not
  open on this server, is refused with 422. When a login item's signature or sealed secret
  fails at a check in, the server withholds the whole declaration set and logs an error, so
  devices keep their current declarations instead of switching SSO off.
* With the item enabled, the agent turns automatic login off in GDM, SDDM and LightDM, adds
  `limdm-agent pam-account` to the PAM account stack (managed users whose confirmation is due
  are refused whatever the authenticator; during a device or offline lock every account
  except root), and writes `/etc/ssh/sshd_config.d/00-limdm-sso.conf` with `DenyUsers` for
  managed users whose password is locked, keys included.
* SSO password locks apply only while the PAM hook is active in the auth stack. swaylock and
  i3lock do not run the device login.
* Unsharing a Default tenant login item that blueprints of other tenants still use is refused
  with 409. With four eyes on, saving the item needs a second admin.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.login`

Console: **Desktop login (OIDC)**. Desktop login with the central identity provider (OIDC).

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `enabled` | boolean | **Enabled** Off switches desktop login with the identity provider off, for example for servers. | default `true` |
| `issuer` | string | **Issuer** https URL of the OIDC provider, for example https://accounts.google.com. |  |
| `client_id` | string | **Client ID** |  |
| `client_secret` | string | **Client secret** Stored sealed on the server. | secret (sealed on the server) |
| `allowed_domain` | string | **Allowed domain** Google hd claim or email domain of the company accounts. |  |
| `mode` | string | **Mode** Session binds the account once and confirms it in the session; login asks for SSO at the login screen. | one of `"session"` (Session), `"login"` (Login); default `"session"` |
| `local_password` | boolean | **Local password** Login mode: the password typed at an SSO login becomes the local password. |  |
| `reverify_hours` | integer | **Confirm again after (hours)** 720 when empty. | max 8760 |
| `grace_hours` | integer | **Grace period (hours)** Session mode: 168 when empty, at most 2160. | max 2160 |
| `offline_grace_hours` | integer | **Offline grace (hours)** Login mode: extra time while the server is unreachable, 0 to 720. | min 0; max 720 |

<details>
<summary>Example payload</summary>

```json
{
  "issuer": "https://accounts.google.com",
  "client_id": "",
  "client_secret": "",
  "allowed_domain": "",
  "mode": "session",
  "reverify_hours": 720,
  "grace_hours": 168
}
```

</details>

