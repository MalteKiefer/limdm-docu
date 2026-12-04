---
title: "Agent installation"
description: "Install the agent on a device and the dependencies it needs."
sidebar_position: 1
---

# Agent installation

`limdm-agent` runs as a root service on every device (systemd, OpenRC on Alpine, runit on
Void Linux). Every release ships the agent package as `.deb`, `.rpm`, Arch package
(`.pkg.tar.zst`), `.apk` and `.xbps` (glibc and musl) for amd64 and arm64, plus a `tar.gz`.
The package contains

* `limdm-agent`, the agent,
* `limdm`, the command line for users ([Command line for users](../../desktop/limdm.md)),
* `limdm-desktop` and `/usr/lib/limdm/limdm-desktop-ui`, the tray and the desktop app
  ([Desktop app and tray](../../desktop/index.md)),
* the units `limdm-agent.service`, `limdm-watchdog.service` and `limdm-watchdog.timer`
  (or `/etc/init.d/limdm-agent`, or the runit services `/etc/sv/limdm-agent` with svlogd
  logging and `/etc/sv/limdm-watchdog`), the rollback script `/usr/lib/limdm/limdm-watchdog.sh`,
  the PAM profile for `pam-auth-update`, the XDG autostart entry, the systemd user unit
  `limdm-desktop.service` and the menu entries.

osquery is a hard dependency of the deb and rpm and comes from the official osquery
repository. Arch, Alpine and Void have no osquery package; the agent uses its native
inventory there.

## Dependencies

The packages depend on the tools the agent calls (osquery, systemd, util-linux, cryptsetup,
iproute, procps, kmod, gnupg; on Arch also shadow and pacman-contrib, on Alpine OpenRC and
the util-linux tools) and recommend the ones compliance remediation uses (firewall, audit,
nftables, unattended upgrades, libpam-pwquality or dnf plugins). The agent does not rely on
them being present: once a day it installs whatever is missing. Desktop tools are only
suggested by the packages, so servers never get GTK: on devices with a desktop the agent
installs zenity (kdialog on KDE Plasma), libnotify, dconf, Python with GTK 4 and
libadwaita for the desktop app and, with a wlroots compositor, swayidle, and retries daily if that fails.

A declared setting or a remediation that needs a package installs it right when it applies:
password quality installs libpwquality (Debian libpam-pwquality, SUSE pam_pwquality) and, on
Arch and Alpine, adds `pam_pwquality.so` before the first password module of
`/etc/pam.d/system-auth` or `/etc/pam.d/base-password`; auditd installs audit (Debian
auditd); dconf settings install dconf; OpenVPN network profiles install the NetworkManager
OpenVPN plugin; the firewall, time synchronisation, Flatpak and printers did so before.
Mandatory access control (AppArmor, SELinux) is only reported: the agent installs nothing for
it and never edits the kernel command line. The check detail lists the active kernel
security modules, so a missing `apparmor` in `lsm=` shows.

With the [WireGuard hub](../../wireguard/index.md) the agent (0.44.0 or newer) also needs the
`wireguard` kernel module and iproute2; it installs nftables for the inbound filter of its
tunnel when that is missing.
