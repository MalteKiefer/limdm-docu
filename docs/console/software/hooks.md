---
title: "Hooks and variables"
description: "Scripts before and after an install, variables, secret variables, reboots, init systems and troubleshooting."
sidebar_position: 4
---

# Hooks and variables

Hooks are scripts of an app that the agent runs as root around the install: a check, a step
before, the install itself (custom scripts only), a step after and one before removal. The
console calls them **Extra instructions** ("Before the installation", "After the
installation", "Before removal"). Any hook makes an app a
[root risk app](add-software.md#root-risk-apps): a second admin approves it, and only
devices with `allow_scripts` and agent 0.49.0 or later run it. Hooks are signed with the app,
so a device runs exactly the approved text.

## Run order

| Phase | Runs | On exit code other than 0 |
|---|---|---|
| `check` | first, also on every check in cycle | 0 means installed: the rest is skipped; anything else means not installed |
| `pre` | before the install | abort, nothing is installed |
| `install` | the package, Flatpak, upload or custom script | `post` is skipped |
| `post` | after the install | the app counts as failed, the package stays |
| `uninstall` | before the package is removed | the removal stops |

Before `check` and `pre`, the agent checks `allow_scripts`; without it the app is refused and
reported. The app counts as installed only after the whole sequence succeeded. Failures are
counted per app and phase: after 3 failed tries of a phase the agent stops and reports "the
pre step failed 3 times, it is not tried again while the app stays assigned to this device"
(with the phase that failed). Temporary errors (a failed download or secret fetch, a busy
package manager) are retried without counting.

**Make the check aware of the version.** A check that only tests whether a file or command
exists still exits 0 after the app changed to a new version, so the new version is never
installed. Compare the installed version with the one the app wants:

```sh
#!/bin/sh
[ "$(/opt/example/bin/example --version 2>/dev/null)" = "example $PARAM_VERSION" ]
```

**Write hooks that are safe to run again.** A run can stop half way (timeout, reboot, power
loss) and is repeated: create users and directories only when they are missing, use
`install` and `ln -sf` instead of appending to files.

## Limits

| | Default | Maximum |
|---|---|---|
| Size of one hook, shebang included | | 32 KiB |
| `pre`, `post`, `uninstall` | 10 minutes | 60 minutes |
| `install` (custom script) | 30 minutes | 60 minutes |
| `check` | | 60 seconds, at most once per check |
| hook with **May use the package manager**, in every phase including the install script | | 15 minutes |
| all hooks of one app together | | 60 minutes |

## How a hook runs

* **Interpreter:** the first line names it. The editor prefills `#!/bin/sh`, and that line is
  part of the signed text. A script needs at least one command after it; the console
  refuses one without ("The script has no commands, only the interpreter line, comments or
  blank lines."), and so does the server. Comment lines (starting with `#`) and blank lines do not count as
  commands, so a body of only `#!/bin/sh` and `# todo` is refused too. The agent checks that the interpreter exists and reports
  "interpreter /bin/bash missing" instead of failing obscurely. Alpine and Void have no bash
  by default; use `/bin/sh`.
* **Containment:** on systemd devices each hook runs as a transient unit (`systemd-run
  --wait --collect`) with a runtime, task and memory limit; no process it starts survives
  it, and an agent restart does not kill it. On OpenRC and runit with cgroup v2 each run gets
  a cgroup of its own that the agent kills after every exit; a process that survives makes
  the run fail. Without cgroup v2 the agent kills the hook's process group, which a process
  started with `setsid` escapes. Background processes a hook starts are killed when it ends,
  also after exit 0: start services through the init system instead.
* **Work directory:** a fresh directory under `/var/lib/limdm/work` (mode 0700), set as
  `TMPDIR` and removed afterwards. It works where `/tmp` is mounted `noexec` (CIS).
* **Environment:** only `PATH`, `LANG`, `LC_ALL=C`, `TMPDIR`, the agent's proxy variables,
  the built in variables and the app's variables. Nothing else from the agent's environment
  reaches a hook.
* **Package manager:** hooks get no package manager token, so the package manager guard
  refuses `apt`, `dnf`, `zypper`, `pacman`, `apk` and `xbps-install` in them. Dependencies
  are better declared as package names of the app. When a hook must call the package
  manager, tick **May use the package manager** for it: it then runs under the agent's
  package lock with its own token, for at most 15 minutes. The approver sees the flag. The
  install step of a custom script always has a token. The flag is advisory: a hook runs as
  root and could call the package manager anyway, so the control is the approver reading it.
* **Results:** output is kept on tmpfs under `/run/limdm/hooks` while the hook runs, never on
  disk. Output and exit code go to the device's script results as `<app>:<phase>`, and every
  run is audited as `catalog.hook_run` with device, app, phase, SHA-256 of the body and exit
  code. Values of variables with 8 or more characters are removed from the output before the
  server stores it.

## Variables

Variables are environment variables, never text replaced inside the script. A variable named
`VERSION` reaches the hook as `PARAM_VERSION`:

```sh
#!/bin/sh
set -eu
echo "installing version $PARAM_VERSION for $LIMDM_DISTRO"
```

The console turns names into upper case and spaces into `_` and shows the result live
(`"$PARAM_VERSION"`). Names starting with `LIMDM_` or `PARAM_` are refused, and names must be
unique across variables and secret variables of the app. The prefix keeps a variable from
changing how the shell, the C library or a tool behaves (`LD_PRELOAD`, `GCONV_PATH`,
`HTTPS_PROXY` and so on).

**Values are not secret.** Admins, approvers, the audit log and results see them. Do not
enter passwords or keys; use secret variables. A name like `PASSWORD` or `TOKEN` shows a
warning that needs a confirmation.

Always quote variables (`"$PARAM_URL"`) and never run them as code (`eval`, `sh -c "$VAR"`).
`LIMDM_HOSTNAME` comes from the device and can hold anything its root user set.

### Built in variables

| Variable | Value |
|---|---|
| `LIMDM_PHASE` | `check`, `pre`, `install`, `post` or `uninstall` |
| `LIMDM_APP` | the app ID |
| `LIMDM_FAMILY` | `debian`, `fedora`, `suse`, `arch`, `alpine` or `void` |
| `LIMDM_DISTRO`, `LIMDM_DISTRO_VERSION` | from `/etc/os-release` (`ubuntu`, `24.04`) |
| `LIMDM_ARCH` | `x86_64`, `aarch64` and so on |
| `LIMDM_INIT` | `systemd`, `openrc` or `runit` |
| `LIMDM_HOSTNAME` | the device's host name (device controlled) |
| `LIMDM_DEVICE_ID`, `LIMDM_TENANT` | the device ID and tenant |
| `LIMDM_ARTIFACT` | install phase of an upload: path of the downloaded file |
| `LIMDM_REBOOT_FILE` | write this file to ask for a reboot ([Reboot](#reboot)) |

## Secret variables

For passwords, enrollment keys and license keys. A secret variable reaches the hook like a
variable (`PARAM_<NAME>`), but:

* **Write only:** the console shows only name, version, whether it is set, who set it and
  when. A new value replaces the stored one; an empty field keeps it; removing the secret
  variable deletes it. The value is never shown again.
* **Sealed:** the server stores it encrypted with the session key, resealed on key rotation
  and covered by backups like other sealed settings. It never appears in events, logs, the
  audit log, script results, previews, approvals or the signed catalog.
* **Versioned:** the signed app holds only name and version. A new value raises the version,
  so the app changes and waits for approval; the approver sees the new version
  (`secret PARAM_X version 4`), never the value.
* **Fetched for one run:** the agent asks the server for the values over its mTLS connection
  right before the hook runs. The server answers only for an app in the device's catalog and
  with `allow_scripts` on, and audits the fetch (names and versions, no values). The agent
  aborts when a version differs from the signed one, keeps the values in memory only and
  removes every value from the output before reporting it.
* **Gone before removal:** the server serves secret variables only for an app in the
  device's catalog. When an app with secret variables leaves the catalog (unassigned from the
  device or deleted), its uninstall hook is therefore always skipped: the agent removes the
  package and reports "removed {name}, its uninstall script was skipped: the secret params
  of this app are not available". The same happens when the secret variables were deleted or
  changed. Cleanup that needs a secret is done by hand.

Limits: whoever controls the server or holds the session key can read the values, a hook can
still leak a value on purpose, and the output filter catches exact matches only (not a
value encoded in base64, for example).

## Reboot

A hook asks for a reboot by writing the file named in `LIMDM_REBOOT_FILE`:

```sh
echo required > "$LIMDM_REBOOT_FILE"
```

Exit codes have no meaning for reboots. The agent honors the request only when:

* the app has **Scripts may ask for a reboot** set (signed, shown to the approver; a change needs approval),
* the whole sequence of the app succeeded,
* no other reboot is pending, and the device had no hook reboot in the last 24 hours.

The reboot uses the notice and deferral of the device's
[updates declaration](../../library/software/updates.md) (`reboot_notice_minutes`,
`reboot_max_defers`, `reboot_defer_minutes`); unset values default to a notice of 15 minutes
and 3 deferrals of 60 minutes. Users see the same desktop notice as for updates. When the 24
hour limit holds the request back, the agent reports "at most one restart for software a day,
it waits for the next maintenance restart". A request without **Scripts may ask for a
reboot** is ignored and reported ("the app may not restart the device").

## Init systems

`LIMDM_INIT` tells the hook which init system the device runs:

```sh
case "$LIMDM_INIT" in
  systemd) systemctl enable --now example ;;
  openrc)  rc-update add example default && rc-service example start ;;
  runit)   ln -sf /etc/sv/example /var/service/ ;;
esac
```

Alpine uses OpenRC, Void runit, every other family systemd. The script check warns about
`systemctl` in an app that targets Alpine or Void.

## SELinux

Fedora, RHEL and their relatives run SELinux in enforcing mode. A file created in the work
directory and moved into place keeps the wrong label, and the service using it fails with
"permission denied". Copy files with `install` (which labels the target by its path) or run
`restorecon` afterwards:

```sh
install -m 0644 "$TMPDIR/example.conf" /etc/example.conf
if command -v restorecon >/dev/null; then restorecon -R /etc/example.conf /opt/example; fi
```

Denials show up in `ausearch -m avc -ts recent` on the device.

## Package manager locks

A hook with **May use the package manager** runs under LiMDM's lock, but other tools
(`unattended-upgrades`, PackageKit) may still hold the distribution's lock. Let apt wait
instead of failing:

```sh
apt-get -o DPkg::Lock::Timeout=300 install -y example-dep
```

dnf and zypper wait by themselves; pacman fails on `/var/lib/pacman/db.lck`.

## Lint warnings

The review step checks hooks and warns, without blocking, about:

| Warning | Why |
|---|---|
| `systemctl` with Alpine or Void targets | they run OpenRC and runit |
| bash or python shebang with Alpine or Void targets | not installed by default |
| `eval`, `sh -c "$VAR"` | runs a variable as code |
| unquoted `$PARAM_` or `$LIMDM_` | word splitting and globbing |
| `remove`, `purge`, `-R`, `del` in an uninstall hook | may remove more than the app |
| a plain variable with a secret looking name | use a secret variable |

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "no: agent older than 0.49" in the review step | [update the agent](../../installation/agent/updates.md) |
| "software with scripts or uploaded packages installs only on devices enrolled with allow_scripts" | the device was enrolled without `allow_scripts`; enroll it again with `LIMDM_ALLOW_SCRIPTS=true` |
| app missing on a family in the matrix | no package name or no upload for that family or architecture, or an image based system |
| "interpreter /bin/bash missing" | use `#!/bin/sh`, or install the interpreter as a dependency first |
| package manager refused in a hook | the guard refused the call: tick **May use the package manager** or declare the package as a dependency |
| `systemctl: not found` | OpenRC or runit device: branch on `LIMDM_INIT` |
| service fails with "permission denied" on Fedora | SELinux label: `install` or `restorecon` |
| "the ... step failed 3 times, it is not tried again" | fix the hook of that phase (the change needs approval) |
| new version never installed | the check exits 0 for the old version: make it compare the version |
| timeout | raise the timeout of the phase (at most 60 minutes, 15 with the package manager flag) |
| background service gone after the hook | started from the hook: start it through the init system |
| reboot did not happen | **Scripts may ask for a reboot** not set, the sequence failed, or rate limited (one per 24 hours) |
| "the server sent version N, the signed app names version M" | the value changed after the app was approved: approve the change |
| `pacman -Syu` replaced the uploaded package | a repository has a package of the same name: rename it in the PKGBUILD |
| upload refused, names limdm-agent | the package obsoletes, conflicts with, replaces or provides limdm-agent: fix the package metadata |
