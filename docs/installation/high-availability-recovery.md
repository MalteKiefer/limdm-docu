---
title: "Backup and recovery with several instances"
description: "Backup, RTO, RPO and restore tests when several server instances run."
sidebar_position: 8
---

# Backup and recovery with several instances
## Backup

| What | How | Notes |
|---|---|---|
| Database | continuous archiving with point in time recovery (pgBackRest, WAL-G, Barman, or the managed service's backups), plus the built in daily backup ([Backup](../operations/backup/index.md)) | PITR gives an RPO of seconds to minutes |
| CA directory | in every built in backup; it runs again after every key rotation step | identical on all instances |
| `LIMDM_SESSION_KEY` | apart from the archives and from the age private key, with every retired session key | the archives hold the CA directory and the sealed values; whoever holds an archive, the age key and the session key holds everything ([Keep outside the archive](../operations/backup/disaster-recovery.md#keep-outside-the-archive)) |
| `LIMDM_RELEASE_DIR` | not needed | downloaded again |

## RTO and RPO

| Failure | Effect | Recovery time | Data loss |
|---|---|---|---|
| One server instance | load balancer removes it after the health checks; its remote shells end; its background jobs move within 15 s | seconds | none |
| PostgreSQL primary, HA failover | requests fail during the failover, then continue | failover time (30 to 120 s) | none with synchronous replication, otherwise the last seconds |
| Whole database lost, restore from PITR | all instances unready until restored | restore time: plan about 1 hour per 100 GB plus WAL replay; measure it | up to the last archived WAL segment (`archive_timeout`, for example 60 s) |
| Restore from the nightly dump only | as above | dump size dependent | up to 24 hours |
| CA directory lost without backup | devices cannot be verified: every device must enroll again | days | device identities |

Devices tolerate outages: they keep their declarations, check in again when the server is
back. Only devices with `offline_lock_hours` in `com.limdm.agent` lock themselves after
that time without server contact, so keep it well above your RTO.

## Restore test

`limdm-server backup restore-test` restores an archive into a scratch database, verifies the
audit chain and the sealed values and records the result; run it monthly
([Restore test](../operations/backup/restore.md#restore-test)). In addition, practice a full restore at least twice a
year and after major changes, on a separate host:

1. Prepare a test host with this server version or a newer one, `LIMDM_SESSION_KEY` and a
   different `LIMDM_PUBLIC_URL`; keep `LIMDM_AGENT_URL` unreachable for devices and the hub
   UDP port closed. Remove `LIMDM_SYSLOG` and `LIMDM_SYSLOG_CA` from its `server.env`: the
   production collector must not get the drill host's entries. The restored **Settings,
   Operations** still name that collector; the pause keeps forwarding off, which is one more
   reason never to resume on a drill host.
2. Restore the database and the CA directory with
   `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env restore ...` into an
   empty database. With PITR plus the CA directory of the matching archive instead, run
   `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env pause` before the
   first start: a PITR copy is not paused by itself
   ([Point in time recovery](../operations/backup/restore.md#point-in-time-recovery)).
3. Start one instance and check `/readyz`. **Do not resume the outbound jobs**: the restored
   settings hold the production targets, the log archive target, the report recipients and
   the notification channels, and the server keeps them paused after a restore exactly for
   this ([Outbound jobs after a restore](../operations/backup/restore.md#outbound-jobs-after-a-restore)).
4. Sign in, open **Audit**, run **Verify whole chain**: it must report the chain intact.
5. Open a device and an item; open a recovery key of a test device (sealed secrets
   readable).
6. Note the time taken (RTO) and the newest audit entry against the time of the failure
   simulation (RPO), and record the test in the audit log or your ISMS.
7. Destroy the test host and its copies of the keys.
