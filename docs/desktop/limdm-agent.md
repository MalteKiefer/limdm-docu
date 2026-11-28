---
title: "Agent command line"
description: "The subcommands of limdm-agent for root."
sidebar_position: 3
---

# Agent command line

All subcommands except `version` and `pam-auth` need root.

| Command | |
|---|---|
| `limdm-agent run` | the service; enrolls from `/etc/limdm/enroll.conf` first when the device is not enrolled |
| `limdm-agent enroll --config FILE` | enroll with an enroll.conf file |
| `limdm-agent enroll --server URL --fingerprint FP --token TOKEN [--allow-scripts] [--allow-remote-shell]` | enroll with flags; the three values are required |
| `limdm-agent check [--level 1\|2]` | local compliance report, changes nothing; `--level` overrides the declared level |
| `limdm-agent recovery-key [--all]` | create and escrow LUKS recovery keys; asks for each disk passphrase; `--all` also replaces keys already escrowed |
| `limdm-agent watchdog` | run by `limdm-watchdog.timer`: unmasks, enables and starts the agent when needed |
| `limdm-agent tamper-report MSG` | queue a tamper event (used by the package scripts) |
| `limdm-agent pam-auth` | PAM helper for the desktop login, called by `pam_exec` ([Desktop login (PAM)](../installation/desktop-login.md)) |
| `limdm-agent version` | installed version |

Other useful commands:

| Command | |
|---|---|
| `systemctl kill --kill-who=main -s USR1 limdm-agent` | check in now |
| `journalctl -u limdm-agent` | agent log |
