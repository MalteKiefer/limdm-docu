---
title: "Backup reference"
description: "Backup settings, command line and Docker reference."
sidebar_position: 4
---

# Backup reference
## What is set where

Everything about backups, data retention and the package repository is managed in the
console (**Settings, Backup**, **Settings, Data retention**, **Software, Packages**), except:

| Setting | Where | Why not in the console |
|---|---|---|
| `LIMDM_SESSION_KEY` | environment | bootstrap secret; it opens the sealed values the console itself needs |
| age private key | offline, `-identity` of the CLI | must never reach the server |
| `LIMDM_BACKUP_RECIPIENTS` | environment (optional) | fixes the recipients: the console shows them read only and cannot change them ([Setup](index.md#setup)) |
| restore, restore test, verify with decryption | `limdm-server backup` CLI | need the age private key; a restore runs while no console exists |
| restore window | `restore -window` | belongs to the restore, which runs on the command line |
| `-replay` file | `restore -replay` | the audit copy is read on the restore host |
| scheduling `restore-test` | cron or a systemd timer on a host with the age key | the server never holds the key |
| `LIMDM_ARTIFACT_DIR` | environment | a server file system path; letting the console choose paths for server writes would let an admin account write anywhere the service user may |
| `TMPDIR` | environment | where a backup stages its table dumps, encrypted before they touch the disk; a property of the host or container. The deb and rpm unit and the package upgrade hook use `/var/lib/limdm-server/tmp` (mode 0700, swept at start and every hour). Keep it off a RAM backed `/tmp` and keep free space there for about the size of the database: the server does not check it. The restore test is the only command that stages decrypted files (CA private keys, table data); it always uses `/var/lib/limdm-server/tmp` next to the CA directory, whatever `TMPDIR` says |
| resuming outbound jobs after a restore | console banner or `backup resume` | either; both audited ([Outbound jobs after a restore](restore.md#outbound-jobs-after-a-restore)) |
| pausing outbound jobs on a point in time copy | `backup pause` | runs before the first start, when no console exists ([Point in time recovery](restore.md#point-in-time-recovery)) |
| `LIMDM_SKIP_UPGRADE_BACKUP` | environment of apt or dnf | read by the package script, before the new server exists |

## Command line

```
limdm-server backup [-env FILE] create [-reason TEXT] [-if-configured]
limdm-server backup [-env FILE] list [-from TARGET]
limdm-server backup [-env FILE] verify  -identity KEY -command-key HEX [-accept-name] FILE
limdm-server backup [-env FILE] verify  -identity KEY -from TARGET [-command-key HEX] NAME
limdm-server backup [-env FILE] restore -identity KEY -command-key HEX [-db URL] [-ca DIR] [-window 168h]
                                [-replay FILE [-replay-unverified]] [-force] [-ignore-session-key]
                                [-ignore-instances] [-accept-name] FILE
limdm-server backup [-env FILE] restore -identity KEY -from TARGET [-command-key HEX] [restore flags as above] NAME
limdm-server backup [-env FILE] restore-test -identity KEY [-from TARGET] [-command-key HEX] [-db SCRATCH_URL]
                                [-ignore-session-key] FILE
limdm-server backup [-env FILE] pause [-reason TEXT]
limdm-server backup [-env FILE] resume
```

Run them as the service user with the server environment, for example
`sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env list`.

`FILE` is a local archive. `-from TARGET` reads the archive `NAME` from a configured target;
it needs the installed server with its keys and target secrets, so it works on an installed
server (for `restore`: with every instance stopped), not on a new host: there, copy the archive by hand ([Disaster recovery](disaster-recovery.md#runbook)).

`verify` decrypts the archive, checks every entry against the manifest and the manifest
signature, and prints name, creation time, server, audit head, SHA-256 and the signing
command key. With a local file it needs `-command-key` and writes nothing: no database
tables, no keys. With `-from` it compares with the server's active command key when
`-command-key` is missing. age alone does not prove who wrote an archive, the signature does.
`restore` and `restore-test` refuse an archive whose signer is not `-command-key`. Only where
the server is opened (`restore -from`, `restore-test`) does its active command key count
without `-command-key`; a restore of a local file always needs `-command-key`. Only these
commands also compare the archive's SHA-256 with the recorded one; `verify` audits only with
`-from`.

| Flag | Effect |
|---|---|
| `-force` | restore into a database or CA directory that is not empty (the old CA directory is kept as `ca.pre-restore-TIME`) |
| `-ignore-session-key` | restore although `LIMDM_SESSION_KEY` lacks a session key the archive needs; sealed values stay unreadable. Before this release `-force` did this too (**Breaking**) |
| `-ignore-instances` | restore although a server instance sent a heartbeat in the last minute (a held startup or backup lock still refuses) |
| `-accept-name` | accept an archive whose signed name differs from its file name |
| `-replay FILE` | re-apply revocations after the backup from a global audit export or syslog copy |
| `-replay-unverified` | also re-apply entries that do not continue the archive's audit chain (syslog) |
| `-window` | restore window for device certificates newer than the backup (default 168h) |

`resume` ends the pause of outbound jobs after a restore, like the console banner. `pause`
starts that pause on a database that no restore paused, such as a point in time copy or a
drill host, before its first start (audited as `backup.pause_outbound` with `-reason`). It
needs the CA directory in place.

Exit codes: 0 on success, 1 on any refusal or error, including a signer that is not pinned
and a `create` while outbound jobs are paused.

## Docker

The compose example keeps the CA directory and local uploads in the `state` volume; both
are inside every archive. The image is read only, so archives are staged in `TMPDIR`, which
the compose file points at the state volume. A local target must be a mounted volume:

```yaml
  limdm:
    environment:
      TMPDIR: /var/lib/limdm-server
    volumes:
      - state:/var/lib/limdm-server
      - ./backups:/backups          # local target directory /backups
```

Create the host directory for the nonroot container user first: `mkdir backups && sudo
chown 65532 backups`. Copy it off the host, or prefer an S3, B2, SFTP or WebDAV target.

The image contains everything a backup needs (no `pg_dump`). Restore with
`docker compose run --rm -v ./restore:/restore:ro limdm backup restore -identity /restore/limdm-backup.agekey -command-key HEX /restore/ARCHIVE`
against the new, empty database: the age key and the archive come in through a read only
mount, `LIMDM_SESSION_KEY` and the database URL from the compose environment. With Docker
the upgrade hook of the packages does not exist: back up by hand before pulling a new image
([Before upgrades](schedules.md#before-upgrades)).
