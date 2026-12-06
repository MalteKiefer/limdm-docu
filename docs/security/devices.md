---
title: "Device security"
description: "How the agent protects the device and validates every payload on its own."
sidebar_position: 3
---

# Device security
## Device protection

* The agent validates every payload again before applying it, independent of the server.
* Generated configuration (sudoers, polkit rules, proxy, GRUB) only contains values
  checked against strict patterns; sudoers are additionally checked with `visudo`, sshd
  with `sshd -t`.
* The desktop socket authorizes by peer credentials and active local session. A process of
  the same user in an SSH session (remote logind session or below the SSH service) may
  read status and catalog, gets no journal or agent log lines, and is refused every change:
  app install, removal and requests, recovery key escrow, SSO confirmation, reboot deferral
  and ending a remote support session. Since 0.42.0 sessions are matched by the logind
  rule (`session-<id>.scope` directly below the user slice, same uid), so a process in a
  user service cannot pass as a desktop session.
* The SSO device flow starts only at the device: never from `su` or `sudo`, never with
  `PAM_RHOST`, a pseudo terminal or a remote parent session
  ([Desktop login (PAM)](../installation/desktop-login.md)).
* Secrets on the device (`device.pem`, login configuration, state) are root only, 0600.
* With the [WireGuard hub](../wireguard/index.md) the device's tunnel key never leaves the
  device, the tunnel carries only the hub address, and the table `inet limdm_tunnel` drops
  every connection opened from the hub side: the server host cannot reach the device.
  Behind a full tunnel VPN the encrypted tunnel UDP goes past the VPN through the physical
  uplink, so the local network sees the hub endpoint and the timing of the tunnel; see the
  [trade off](../wireguard/troubleshooting.md#other-vpns) and `wg_bypass` to turn it off.
* Wrong escrow passphrases are counted per user over all volumes and kept across agent
  restarts (5 within 15 minutes); one user's guesses never lock out another user (0.42.0).
* A device whose wipe was reported still checks in and reports, but gets no new
  declarations, catalog, agent update, certificate renewal, network certificate or artifacts
  (403 "device wiped", 0.42.0).
* **Custom compliance checks** run no shell. A query check starts `osqueryi` with one read
  only `SELECT` over an allowlist of local tables (validated on server and agent, enforced
  again with `--enable_tables` and `--disable_tables`, no extensions, 30 seconds; only row
  counts and a bounded compared value go back to the server); file, sysctl,
  package and service tests are evaluated by the agent itself. Expressions are RE2 (linear
  time). See [Custom checks: `com.limdm.customchecks`](../compliance/custom-checks.md).

### Known limitations of the agent

* **`allow_scripts` does not protect devices against administrators.** It is a switch the
  device owner sets at enrollment, not a boundary against the console. An administrator who
  can deploy declarations can run code as root on every device in scope without it: packages
  from added repositories run maintainer scripts, `com.limdm.artifacts` installs uploaded
  packages, and `com.limdm.sudo`, `com.limdm.localusers`, `com.limdm.ssh`, `com.limdm.login`
  and `com.limdm.polkit` grant root access. `allow_scripts` only keeps `com.limdm.scripts`,
  the `script` command and file targets outside the plain text allowlist off a device. The
  controls against a single administrator are elsewhere: [four eyes approval](../concepts/four-eyes.md)
  for these declaration types and for `script`, `wipe` and `lost`, signed commands and
  declarations the agent verifies against pinned keys, device scopes per role, and the hash
  chained [audit log](../concepts/audit-log.md) of every save, approval and command.
* **Custom installs and hooks** (0.49.0) run code as root: uploaded packages, install
  scripts and hooks of catalog apps. They always need a second admin (unless a global admin
  accepted the [single admin risk](../concepts/tenants.md#single-admin-risk) for a tenant),
  run only from a signed catalog with a sequence number and only with `allow_scripts`.
  Unsigned `.apk` and openSUSE `.rpm` uploads are installed with `--allow-untrusted` or
  `--allow-unsigned-rpm` for that one file: the SHA-256 in the signed catalog plus the
  approval replace the package signature. Plain variables are visible to admins and in
  results; secret variables are sealed and fetched per run, but the server and a hook can
  still read them ([Hooks and variables](../console/software/hooks.md#secret-variables)).
* **SSH sessions of a user who is also logged in locally.** The desktop socket refuses app
  changes, key escrow, SSO confirmation, reboot deferral, ending remote support and journal
  lines from processes in an SSH or
  other remote session. A process the same user starts outside any session (`systemd-run
  --user`, under `user@.service`), or a descriptor passed on by a process that already
  exited, is not recognized as remote. The check keeps casual misuse out; it is no barrier
  against the user's own account.
* **Symlinks in managed file paths** are refused on every device (no symlink is followed
  when root writes), including the usr-merge links `/lib`, `/bin`, `/sbin`; declare the real
  path.
* **polkit SSO on GNOME and KDE Plasma.** The SSO device flow for polkit runs only inside a
  local logind session with a seat. On GNOME and Plasma the polkit helper runs outside the
  user's session (under `user@.service` or socket activated), so the device flow does not
  run there and pam_unix applies: SSO only accounts without a local password cannot answer
  polkit prompts. Login, lock screen and display managers are not affected.
* **OpenSSL 3.** Devices without OpenSSL 3 (Ubuntu 20.04, Debian 11, RHEL 8 and its
  rebuilds) cannot install agents from 0.17 on, neither with the installers nor as an
  update of the package.
