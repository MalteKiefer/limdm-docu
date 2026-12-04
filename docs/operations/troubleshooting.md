---
title: "Troubleshooting"
description: "Fixes for common problems with devices, the agent and the server."
sidebar_position: 14
---

# Troubleshooting

| Symptom | Check |
|---|---|
| Agent cannot check in | `journalctl -u limdm-agent`; port 8444 reachable without proxy; certificate expired more than 180 days ago means enrolling again; with the WireGuard hub see [WireGuard troubleshooting](../wireguard/troubleshooting.md#status) |
| Enrollment answers 400 `wg_public_key` | the server runs the WireGuard hub: enroll with the bundle ([Enrollment through the tunnel](../wireguard/enrollment.md)) |
| `systemctl restart limdm-agent` is refused | by design (`RefuseManualStop`); the agent restarts itself after an enrollment, the watchdog starts a stopped agent within 5 minutes ([Agent restart](../wireguard/troubleshooting.md#agent-restart)) |
| Server does not start after a WireGuard change | the start names the reason: missing drop in (`CAP_NET_ADMIN`), pool overlapping a host network, settings that differ from the running instances, or devices with a tunnel that the change would cut off ([WireGuard hub on the server](../wireguard/server.md)) |
| `TLS handshake error ... bad certificate` in the server log | an agent with a revoked or foreign certificate, or a scanner |
| Enrollment fails with fingerprint mismatch | fingerprint copied from another server, or a proxy on 8444 |
| Devices stay `pending` | no status yet; first check in takes up to one interval |
| `/install.sh` reports "no release found" | no release in `LIMDM_RELEASE_REPO` yet, or GitHub not reachable |
| `/install.sh` answers 404 "release signing key not configured" | the server was built without the release key: set `LIMDM_RELEASE_PUBLIC_KEY` |
| `/install.sh` stops with "release signature ... invalid" | the release lacks `SHA256SUMS.sig` or was changed, or the host has no OpenSSL 3 |
| Agent update fails with "built without a release signing key" | the agent was built without `UPDATE_PUBKEY`; update with the package manager ([release key](releases.md#release-key)) |
| Desktop helper does not ask | log out and in again (the dialog opens half a minute after login) or use **Set Up Recovery Key…** in the tray; zenity or kdialog installed; `/run/limdm/agent.sock` exists. Compositors without XDG autostart (sway, Hyprland) get the dialog from the agent together with the daily notification |
| Device locked unexpectedly | `/etc/nologin` text: manual lock, compliance lock or offline lock; check in from the device unlocks the offline lock |
| Console sign in loops | clock skew (TOTP), cookies blocked, `LIMDM_PUBLIC_URL` differs from the URL in the browser; with several instances: different `LIMDM_SESSION_KEY` |
| Every request comes from the proxy address (lockouts, network lists, audit) | the proxy is not on loopback: set `LIMDM_TRUSTED_PROXIES` |
| Instance does not start: "differs from the one the other server instances use" | its `LIMDM_CA_DIR` is not the one of the other instances ([Requirements](../installation/high-availability.md#requirements)) |
| `/readyz` answers 503 | the reasons are in the body: database unreachable, schema of another version, keys not loaded, audit key outdated after a key rotation (restart the instance), notifications interrupted (reconnects within seconds), shutting down |

Root can always log in at the console of a locked device.
