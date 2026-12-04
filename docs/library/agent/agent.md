---
title: "com.limdm.agent"
description: "Agent settings: check in interval, offline lock, remote shell and workload control."
sidebar_position: 1
sidebar_label: "com.limdm.agent"
slug: "/library/agent/agent/"
---

# `com.limdm.agent`

Console: **Agent**.

```json
{"checkin_seconds": 300, "offline_lock_hours": 72}
```

| Field | Type | Rules |
|---|---|---|
| `checkin_seconds` | number | required, 30 to 86400; how often the agent checks in |
| `offline_lock_hours` | number | 0 or absent: off; at most 8760. Locks the device after this many hours without server contact, see [Offline lock](../../installation/desktop-login.md#offline-lock) |
| `remote_shell` | boolean | devices accept remote shell sessions, see [Remote shell](../../security/remote-shell.md) |
| `remote_shell_consent` | string | `user` (default), `always` or `never`: when the person signed in at the device must agree before a remote shell starts. `user`: sessions in their own account (uid 1000 and up); without a local desktop session of that person such a session is refused. `always`: also the support account and root while somebody is signed in. `never` takes effect only while **Settings**, **Remote shell**, "Blueprints may switch off the user's consent" is on. Needs agents 0.39.0 or later; older agents refuse the declaration with this field |
| `workload_control` | boolean | default off; the console may start, shut down and restart containers and VMs, see [Containers and VMs](../../console/workloads.md) |

The default library item "Agent check in every 5 minutes" sets 300 seconds.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.agent`

Console: **Agent**. How often the agent checks in, and the offline lock after a long time without server contact.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `checkin_seconds` | integer | **Check in interval** Seconds between two check ins of the agent, 30 to 86400. | min 30; max 86400 |
| `offline_lock_hours` | integer | **Offline lock** Lock the device when the server was unreachable this many hours; 0 switches it off. | min 0; max 8760 |
| `remote_shell` | boolean | **Remote shell** Devices accept remote shell sessions from the console. Who may start them, root and four eyes are set under Settings, Remote shell. |  |
| `remote_shell_consent` | string | **Consent for remote shells** When the person signed in at the device must agree before a remote shell starts. User accounts (default): sessions in their own account; they need a local desktop session, otherwise the session is refused. Always: also the support account and root while somebody is signed in. Never: only when Settings, Remote shell make consent optional. Needs agents 0.39.0 or later. | one of `"user"` (User accounts), `"always"` (Always), `"never"` (Never) |
| `workload_control` | boolean | **Workload control** The console may start, stop and restart containers and VMs (Docker, Podman, LXC, Incus, Proxmox, libvirt) on devices. Off by default; the inventory is shown either way. Helpdesk access and four eyes are set under Settings, Four eyes approval. |  |

<details>
<summary>Example payload</summary>

```json
{
  "checkin_seconds": 300
}
```

</details>

