---
title: "com.limdm.privacy"
description: "Switch off reported items such as network details and logged in users."
sidebar_position: 4
sidebar_label: "com.limdm.privacy"
---

# `com.limdm.privacy`

Console: **Privacy**.

```json
{"network_info": false, "logged_in_users": false}
```

| Field | Type | Rules |
|---|---|---|
| `network_info` | true or false | IP addresses, DNS configuration and routes, the public address and its location |
| `logged_in_users` | true or false | user names of active sessions |

Without this declaration everything is collected; assign it to switch items off. Interfaces
and MAC addresses are always collected. Switching `network_info` off also deletes the stored
values on the server. The location of the public address is looked up only when
**Settings**, **Security**, **Privacy**, "Look up the location of device public addresses" is
on (off by default). The default library item "Privacy: no network or session data" switches
both off.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.privacy`

Console: **Privacy**. Which inventory data the agent collects (network details, signed in users).

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `network_info` | boolean | **Network details** Collect IP addresses, routes and DNS. |  |
| `logged_in_users` | boolean | **Signed in users** Collect the user names of active sessions. |  |

<details>
<summary>Example payload</summary>

```json
{
  "network_info": true,
  "logged_in_users": true
}
```

</details>

