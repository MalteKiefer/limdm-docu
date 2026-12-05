---
title: "Command line for users"
description: "The limdm command: what the desktop app does, on a terminal."
sidebar_position: 2
---

# Command line for users

`limdm` does on a terminal what the desktop app does in its window. It runs as the signed
in user, talks only to the agent socket and needs no root; over SSH it is refused unless
the user also has an active local session (root is always allowed).

| Command | |
|---|---|
| `limdm info` (alias `status`) | everything about this device and the agent: manager, system, hardware, server, sync, declarations, updates, locks, compliance, recovery keys, company account, remote support session |
| `limdm checks [--strict]` | every compliance check with its result, level and ID: failing first, then exceptions, not applicable and passed, each by level and ID. `--strict` exits with code 2 when a check fails (1 stays for errors), for scripts and login checks |
| `limdm blueprint [-v]` (old name `profiles`) | settings of the blueprint in force (secrets masked); `-v` adds each setting's payload |
| `limdm certificates` (alias `certs`) | CA certificates IT installed; a CA shows as missing until the trust store rebuild succeeded |
| `limdm privacy` | what the device reports to IT (signed in users, IP addresses, log shipping and user session journals, custom checks) and what IT may do on it (remote scripts, remote support shell, containers and VMs, lock and wipe) |
| `limdm messages` | the last 10 messages from IT, also those shown at login because nobody was signed in when they were sent |
| `limdm log [-n 50]` | latest entries of the agent log; only at the device itself (over SSH it exits with an error that points to `journalctl`; root gets the lines) |
| `limdm sync` | request a quick check in now; exits non zero and says the agent is still busy when a cycle has been running for minutes |
| `limdm software list` (alias `limdm software`, `limdm apps`, `ls`) | catalog apps with mode and state, including the [per user apps](../console/software/catalogs.md#per-user-apps) of the user who runs it, marked as only for you. Run as root it shows the device's apps only |
| `limdm software install APP`, `limdm software remove APP [--with-dependents]` | install or remove an app the catalog offers (ID or name). A removal that would take other packages along is refused and names them; `--with-dependents` removes them too |
| `limdm software request APP [--note TEXT]` | ask IT for a catalog app in request mode |
| `limdm software search QUERY` | search Flathub for apps outside the catalog |
| `limdm software request-new FLATPAK_ID [--remote flathub] [--name NAME] [--note TEXT]` | ask for an app outside the catalog |
| `limdm software requests` | your requests for apps outside the catalog |
| `limdm sso [status]` | company account of your session and when it was last confirmed |
| `limdm sso confirm` | confirm the company account: prints a URL and a code and waits up to ten minutes for the sign in |
| `limdm recovery-key` | create the disk recovery key IT asks for (reads the passphrase from the terminal); refused over SSH before it asks for the passphrase |
| `limdm support end` | end the remote support session IT opened ([Remote shell](../security/remote-shell.md)) |
| `limdm version` (also `--version`) | agent version |

`--json` prints `info`, `checks`, `blueprint`, `certificates`, `log` and `software list` as
JSON. Unknown options are refused. Human readable output follows the terminal's language like the desktop app; JSON,
status codes in tables (`PASS`, `FAIL`) and exit codes are the same in every language. The agent decides as for the app: only catalog apps install, and only in the modes the
catalog allows.
