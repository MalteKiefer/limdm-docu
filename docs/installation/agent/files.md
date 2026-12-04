---
title: "Files on the device"
description: "Every file and directory the agent keeps on a device."
sidebar_position: 8
---

# Files on the device

| Path | Content |
|---|---|
| `/etc/limdm/agent.json` | server URL, device ID, `allow_scripts`, `allow_remote_shell`, `no_fallback_dns`, `wg_bypass` ([Other VPNs](../../wireguard/troubleshooting.md#other-vpns)) |
| `/etc/limdm/device.pem` | device key and client certificate in one file (0600) |
| `/etc/limdm/ca.crt` | pinned device CA, the only trust anchor of the agent channel |
| `/etc/limdm/enroll.conf` | enrollment settings, deleted after enrollment (with `bundle =` the bundle goes too) |
| `/etc/limdm/wg.key` | WireGuard private key of the management tunnel `limdm0` (0600), only with the [WireGuard hub](../../wireguard/index.md); `agent.json` then holds the tunnel (`wg`) and `wg_public_key` |
| `/etc/NetworkManager/conf.d/90-limdm-tunnel.conf` | marks `limdm0` unmanaged for NetworkManager, only where `/etc/NetworkManager` exists, removed with the tunnel ([NetworkManager](../../wireguard/troubleshooting.md#networkmanager)) |
| `/etc/limdm/wg.lock` | serializes the tunnel setup between the service and `limdm-agent enroll --bundle` |
| `/etc/limdm/enroll-egress.json` | outbound rules opened for an enrollment under outbound deny, closed by the next firewall sync ([Outbound deny](../../wireguard/enrollment.md#outbound-deny)) |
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

## Network state

Besides files, a device with the [WireGuard](../../wireguard/index.md) management tunnel
carries this state in the kernel, all removed with the tunnel except the sysctl:

| State | Content |
|---|---|
| interface `limdm0` | the tunnel, firewall mark `0x1092` |
| routes to the hub address | the hub /32 on `limdm0` in the main table, and `unreachable` with metric 4242, so the hub address never leaves through another interface |
| rule preference 43 | `to <hub address> lookup main` |
| rule preference 42 | `fwmark 0x1092 lookup 4242`, only while the agent bypasses a full tunnel VPN |
| table 4242 | one route to the hub endpoint through the uplink, only while bypassing |
| nftables table `inet limdm_tunnel` | inbound filter of `limdm0`, mark save and restore |
| `net.ipv4.conf.all.src_valid_mark` | set to 1, stays after the tunnel is removed |

Preferences 42 and 43, table 4242 and the mark are reserved for the agent
([Other VPNs](../../wireguard/troubleshooting.md#other-vpns)).
