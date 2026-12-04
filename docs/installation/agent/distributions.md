---
title: "Supported distributions"
description: "Supported distributions and the feature differences between the families."
sidebar_position: 2
---

# Supported distributions

| Family | Distributions | Packages | Init | Notes |
|---|---|---|---|---|
| Debian | Debian 12 and later, Ubuntu 22.04 and later and its flavours (Kubuntu ...), Mint 21 and later and LMDE, Pop!_OS 22.04 and later, Zorin, elementary OS, TUXEDO OS, KDE neon, AnduinOS, Kali | apt, `.deb` | systemd | full feature set |
| Debian | Proxmox VE 8 and 9 (detected by `/etc/pve` or `pveversion`, reported as `os_product`) | apt, `.deb` | systemd | full upgrades only (`dist-upgrade`), no transaction that removes `proxmox-ve`, no host name change, no firewall enforcement (pve-firewall), no automatic reboot; see [Proxmox VE](proxmox.md) |
| Fedora | Fedora, Nobara, CentOS Stream 9 and later, RHEL, Rocky and Alma 9 and later (not the Atomic variants such as Silverblue or Bazzite) | dnf, `.rpm` | systemd | full feature set |
| SUSE | openSUSE Leap 16, openSUSE Tumbleweed, SLES and SLED 16 | zypper, `.rpm` | systemd | see [SUSE](#suse) |
| Arch | Arch (also installed with Omarchy), Manjaro, BigLinux, EndeavourOS, Garuda, CachyOS | pacman, `.pkg.tar.zst` | systemd | no osquery (native inventory); pending updates through `pacman-contrib`; updates are always full upgrades |
| Alpine | Alpine 3.17 and later | apk, `.apk` | OpenRC | no osquery; host firewall with nftables; SSO login needs linux-pam; no systemd watchdog (supervise-daemon restarts the agent) |
| Void | Void Linux, glibc and musl (since 0.36.0) | xbps, `.xbps` | runit | see [Void Linux](#void-linux) |

Image based systems (Fedora Silverblue, Kinoite and other Atomic variants, bootc images)
are not supported. The installers refuse them with a clear message, and patch runs and self
updates report them as unsupported (since 0.38.0).

The agent needs OpenSSL 3: the installer verifies the Ed25519 signature of the release with
`openssl pkeyutl -rawin`, which OpenSSL 1.1.1 lacks, and the packages depend on
`openssl >= 3`. Systems whose default OpenSSL is 1.1.1 are not supported, with no fallback:
Ubuntu 20.04, Debian 11, RHEL, Rocky and Alma 8, CentOS Stream 8, openSUSE Leap 15 and
SLES 15 (both still ship OpenSSL 1.1.1 as `openssl`), and Alpine 3.16 and older. On them
the installer stops with "this system is not supported by the LiMDM agent (OpenSSL 3
required)".

Arch and Alpine are rolling or have no separate security channel: every pending update
counts for the security update check, and "install all updates" upgrades everything.

## SUSE

The SUSE family uses the same `.rpm` as Fedora. Its hard dependencies are names both
families share; tools named differently on SUSE (`iproute2`, `procps`, `gpg2`) are weak
dependencies, and the agent installs any missing tool itself.

* Packages: `zypper --non-interactive install --no-recommends`. New or changed package
  sources trigger `zypper refresh` before the next install.
* Updates on Leap, SLES and SLED: security only runs `zypper patch --category security`,
  all updates run `zypper update`. Pending updates come from `zypper list-updates` and
  `zypper list-patches --category security`.
* Tumbleweed (and Slowroll) is rolling: every update runs `zypper dup` and every pending
  update counts as a security update, as on Arch.
* Reboot required: `/run/reboot-needed` or `zypper needs-rebooting`.
* Repositories: declare them with `"family": "suse"`; they are written to
  `/etc/zypp/repos.d` with `autorefresh=1`, and the signing key is imported with
  `rpm --import` so zypper does not ask whether to trust it. Catalog apps use the Fedora
  package names and Fedora (rpm-md) repositories. Switching off unmanaged `.repo` files
  works as on Fedora, with the original kept in `/var/lib/limdm/repo-backup`.
* osquery comes from the official rpm repository, as on Fedora.
* Firewall: firewalld. Mandatory access control is checked as it runs: AppArmor or
  SELinux (Leap 16 and Tumbleweed use SELinux).
* PAM: the SSO hook goes into `common-auth` (the `common-auth-pc` file of pam-config);
  if a later `pam-config` run drops it, the agent adds it again. The password quality fix
  installs `pam_pwquality` and runs `pam-config --add --pwquality`.
* CA certificates go to `/etc/pki/trust/anchors`, the boot loader password uses
  `grub2-mkconfig` and `/boot/grub2/grub.cfg`.
* Admins join `wheel`. openSUSE's default sudoers asks for the root password
  (`Defaults targetpw`) and does not grant `wheel`; add a `com.limdm.sudo` rule for
  `%wheel` to make it an admin group.
* The proxy declaration writes the environment files and sets `PROXY_ENABLED`,
  `HTTP_PROXY`, `HTTPS_PROXY` and `NO_PROXY` in `/etc/sysconfig/proxy`, which zypper and
  YaST read. Only these keys are changed, and only while they still hold the value LiMDM
  wrote.
* Agent self updates install the package with `zypper install --allow-unsigned-rpm`; its
  SHA-256 was checked against the signed release checksums before.
* Transactional systems (openSUSE MicroOS, SL Micro) are not supported: their read only
  root needs `transactional-update`.

## Void Linux

* Packages: one `.xbps` per libc (`amd64` and `amd64-musl`, `arm64` and `arm64-musl`). xbps
  installs only from repositories, so the installers and the self update put the verified
  package into a temporary local repository and install exactly that version; xbps itself
  is updated first.
* Init: the package installs the runit services `/etc/sv/limdm-agent` (log kept by svlogd
  in `/var/log/limdm-agent`) and `/etc/sv/limdm-watchdog`, and links both into
  `/var/service`. Its INSTALL script enrolls from `/etc/limdm/enroll.conf`; its REMOVE
  script refuses to remove an enrolled agent without a release from the console, as on the
  other distributions.
* Watchdog: restores a downed, unlinked or stopped agent, restarts an agent whose heartbeat
  file goes stale over two runs, kills a hung or frozen agent by its pid and moves an agent
  that was put into another cgroup back. Files added to the service directories and runsv
  hooks (control, finish, check) are reported and removed. The watchdog and the firewall
  service keep their own root only logs, which the diagnostics bundle includes.
* Sessions through elogind, logs through svlogd and socklog. No osquery (native inventory).
* Package holds use `xbps-pkgdb`. When another xbps holds the package database lock, the
  agent waits up to 15 minutes and then reports which process holds it.
