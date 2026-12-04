---
title: "Schedules and retention of archives"
description: "Backup schedules and how long archives are kept."
sidebar_position: 2
---

# Schedules and retention of archives
## Schedules

**Settings, Backup, Schedules** creates, edits, pauses, resumes, runs and deletes schedules
(every change is a `backup.settings` audit entry). Each schedule has a name, its own targets
and its own retention, and one of four kinds:

| Kind | Settings | Example |
|---|---|---|
| Every N hours | 1 to 168 hours, offset in minutes after midnight | every 6 hours at 00:30, 06:30, 12:30, 18:30 |
| Weekdays at times | weekdays and one or more times of day (HH:MM) | Monday to Friday at 02:00 and 14:00 |
| Monthly on a day | day 1 to 31 (the last day in shorter months) and times | the 31st at 03:00 runs on 28 or 29 February |
| Cron expression | five fields: minute, hour, day of month, month, day of week | `30 1 * * 1-5` |

The cron syntax is strict: numbers with `*`, lists (`0,30`), ranges (`1-5`) and steps (`*/15`,
`8-18/2`); day of week 0 to 7 (0 and 7 are Sunday). Names, `@daily` style shortcuts and
second fields are refused instead of guessed. With both day fields restricted, a day matches
when either does (as in cron). The console lists the next five runs of every schedule.

**Time zone.** All schedules use one time zone, an IANA name such as `Europe/Berlin` (default:
the server's). The image carries its own time zone data. Schedules are computed per local
date: every date and time of day maps to exactly one instant, so the change to and from
daylight saving time never runs a slot twice and never skips a day. A time in the spring
forward gap (02:30 on the last Sunday of March in Europe) runs once, an hour later; a time in
the repeated hour in autumn runs once. Intervals that divide a day (1, 2, 3, 4, 6, 8, 12, 24
hours) run at the same local times every day; other intervals (5, 7, 36, 168 hours ...) count
absolute hours from midnight UTC plus the offset, so their local times drift by an hour at
DST changes.

**Missed runs and retries.** A run that was due while the server was down runs once when the
job starts again, not once per missed slot. A failed run is retried after an hour until one
succeeds or the next slot comes. Paused schedules do not catch up when resumed.

Besides the schedules:

| When | Targets | Reason in the history |
|---|---|---|
| a schedule's slot | the schedule's targets | `schedule NAME` |
| **Run now** of a schedule | the schedule's targets | `manual, schedule NAME` |
| after every key rotation step (`keys.json` or the audit key files changed) | all targets | `key rotation` |
| **Back up now** or `limdm-server backup create` | all targets | `manual` |
| before an upgrade (see below) | all targets | `upgrade` |

Archives carry the schedule in their name (`limdm-HOST-20261126T020000Z-nightly.lbk`);
runs outside a schedule have none.

## Retention of archives

After every successful run each target is pruned: archives of a schedule by that schedule's
rule, archives outside a schedule (and of a deleted schedule) by the general rule set next to
the recipients. Only this server's archives (named after `LIMDM_PUBLIC_URL`) are pruned;
archives of another server sharing the target are left to that server. Since 0.40.0 pruning
counts only archives the server recorded as stored on that target, with the recorded size:
other objects with an archive name (an upload cut off by a network failure) are neither
counted nor deleted. A rule combines:

| Part | Keeps |
|---|---|
| Keep last | the newest N archives |
| Keep for days | every archive younger than D days |
| Daily, Weekly, Monthly, Yearly | the newest archive of each of the last N days, ISO weeks, months, years that have one (GFS) |

An archive stays when **any** part keeps it, so whichever part keeps more wins; the newest
archive always stays. Days, weeks, months and years are counted in the schedule time zone.
The default for archives outside a schedule is keep last 3, 7 daily, 4 weekly, 12 monthly. The
schedule list shows a preview: how many archives of a simulated year of runs the rule keeps,
and which ones. Deleting expired archives also deletes their personal data (retention in
backups ends with the archive, GDPR Art. 17). An archive still under Object Lock is kept and
deleted at a later run.

Once a week the newest archive is downloaded from every target and compared with the
recorded SHA-256 (**Checksum verified**); **Verify** does it at once. This needs no private
key. Decryption and a full restore are checked by `restore-test` (below).

Every run, verification, deletion, restore test and restore is an audit entry (`backup.*`).
A failed run or a damaged archive sends the notification **Backup failed or stored backup
damaged** (`backup.failed`) to the subscribed channels. Metrics:
`limdm_backup_last_success_timestamp_seconds`, `limdm_backup_last_size_bytes`,
`limdm_backup_last_run_failed`, `limdm_backup_failures_total`
([Prometheus metrics](../monitoring.md#prometheus-metrics)). Alert when the last success is older
than 26 hours.

### Before upgrades

Migrations cannot be undone. Back up with the old version before installing the new one:

```sh
sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env create -reason upgrade
docker compose exec limdm limdm-server backup create -reason upgrade        # Docker
```

The deb and rpm packages do this themselves: their pre install script runs
`limdm-server backup create -reason upgrade -if-configured` with the installed version as
the `limdm` user when backups are configured, and stops the upgrade when it fails. Set
`LIMDM_SKIP_UPGRADE_BACKUP=1` in the environment of the package manager to skip it once.
With Docker, run the command above before pulling the new image.
