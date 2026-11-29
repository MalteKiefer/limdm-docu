---
title: "Files on the device"
description: "Every file and directory the agent keeps on a device."
sidebar_position: 8
---

# Files on the device

| Path | Content |
|---|---|
| `/etc/limdm/agent.json` | server URL, device ID, `allow_scripts`, `allow_remote_shell`, `no_fallback_dns` |
| `/etc/limdm/device.pem` | device key and client certificate in one file (0600) |
| `/etc/limdm/ca.crt` | pinned device CA, the only trust anchor of the agent channel |
| `/etc/limdm/enroll.conf` | enrollment settings, deleted after enrollment |
| `/etc/limdm/users.json`, `/etc/limdm/login.json` | desktop login ([Files on the device](../desktop-login-reference.md#files-on-the-device)) |
| `/var/lib/limdm/state.json` | stored declarations, pending results and events, pinned command key, last server contact (0600) |
| `/var/lib/limdm/repo-backup/` | originals of package sources switched off |
| `/var/lib/limdm/network/` | EAP-TLS device key and certificate (0600) |
| `/var/lib/limdm/printers.json` | printer queues LiMDM manages |
| `/var/lib/limdm/updates/`, `/var/lib/limdm/rollback/`, `update-pending.json`, `update-result.json` | agent self update and rollback |
| `/var/lib/limdm/tamper.log` | tamper events queued by the package scripts |
| `/var/lib/limdm/uninstall-allowed` | uninstall release from the console, valid for one hour |
| `/var/lib/limdm/sso-verified.json`, `/var/lib/limdm/auth-events.log` | desktop login state |
| `/var/lib/limdm/device-lock-users.json`, `/var/lib/limdm/lock-after-lost` | accounts locked by a device lock or lost mode |
| `/var/lib/limdm-support` | home of the remote shell support account `limdm-support` |
| `/var/cache/limdm/logo.png`, `/var/cache/limdm/catalog/`, `/var/cache/limdm/search/` | company logo and app icons for the desktop helper |
| `/run/limdm/agent.sock` | socket for the desktop helper and `limdm` |
