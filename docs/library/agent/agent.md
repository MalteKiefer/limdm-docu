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
| `workload_control` | boolean | **Workload control** The console may start, stop and restart containers and VMs (Docker, Podman, LXC, Incus, Proxmox, libvirt) on devices. Off by default; the inventory is shown either way. Helpdesk access and four eyes are set under Settings, Approvals. |  |

<details>
<summary>Example payload</summary>

```json
{
  "checkin_seconds": 300
}
```

</details>

