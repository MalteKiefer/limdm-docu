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

Both fields are off unless a declaration sets them: without a privacy item agents (0.34.0
and later) report no IP addresses, routes, DNS, signed in users, login sources and account
full names. Assign a privacy item with `network_info` and `logged_in_users` set to `true` to
collect them. Interfaces and MAC addresses are always collected. Switching `network_info` off
also deletes the stored values on the server.

* `network_info` off: shipped logs mask Wi-Fi SSIDs, BSSIDs and IP addresses outside
  security lines, and custom compliance queries cannot read network tables.
* `logged_in_users` off: the inventory reports last logins by month only, leaves out full
  names and home paths of personal accounts and lists AppImages in homes as `~/file` without
  owner.

On the device, `limdm privacy` and the **Privacy** page of the desktop app show what the
device reports and what IT may do on it ([Desktop](../../desktop/index.md)). The location of the public address is looked up only when
**Settings**, **Security**, **Privacy**, "Look up the location of device public addresses" is
on (off by default). The default library item "Privacy: no network or session data" switches
both off.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.privacy`

Console: **Privacy**. Which inventory data the agent collects (network details, signed in users).

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `network_info` | boolean | **Network details** Collect IP addresses, routes and DNS. Off: shipped logs mask SSIDs, BSSIDs and addresses outside security lines. |  |
| `logged_in_users` | boolean | **Signed in users** Collect the user names of active sessions, login sources, full names and AppImage paths in homes. Off: last logins only by month. |  |

<details>
<summary>Example payload</summary>

```json
{
  "network_info": true,
  "logged_in_users": true
}
```

</details>

