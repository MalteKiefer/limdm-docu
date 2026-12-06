---
title: "Restore"
description: "Restore an archive, resume outbound jobs and test the restore."
sidebar_position: 3
---

# Restore

A restore brings back **the whole installation**: every tenant, every device, the CA and
the signing keys, all as of the archive. There is no restore of a single tenant, and a
restore takes every tenant back to that moment ([Tenants](index.md#tenants)). For a lost
server follow [Disaster recovery](disaster-recovery.md); this page describes the restore
command itself.

## Restore an archive

A restore runs on the command line, into an **empty** database and an empty CA directory.
It checks, in this order, before it changes anything:

| Check | Refused when | Override |
|---|---|---|
| Archive name | the signed name differs from the file name: an older archive may have been copied over a newer name | `-accept-name`, only for an archive you renamed yourself |
| Signer | the manifest is not signed by `-command-key`. A restore of a local file always needs `-command-key`; only `-from` on the installed server accepts its active command key without it | none: pass the key from your records ([Setup](index.md#setup)) |
| Session key | `LIMDM_SESSION_KEY` lacks a session key the archive needs: the key it was made with and, for an archive made during a reseal, the old key too. The output names the missing key ids | `-ignore-session-key`: sealed values (recovery keys, OIDC and target secrets) then stay unreadable |
| Version | the archive comes from a newer server version | none: install the same or a newer version |
| CA directory | not empty | `-force` |
| CA directory | is a mount point, also a bind mount or a btrfs subvolume (the shared volume of [several instances](../../installation/high-availability.md)) | none: restore as `limdm` into a local directory with `-ca /var/lib/limdm-server/ca.local`, then copy its files onto the volume as `limdm` (`cp -a /var/lib/limdm-server/ca.local/. VOLUME/`), so no file belongs to root |
| Locks | a server instance holds the startup or backup lock (waits 30 seconds) | none: stop every instance; a lock ends with the database session of its instance |
| Other instances | a server instance sent a heartbeat in the last minute | `-ignore-instances`, for an instance that crashed without stopping |
| Database | holds devices or audit entries | `-force` |

`-force` overrides only the check for an empty database and CA directory. It no longer
accepts a wrong session key, which now needs `-ignore-session-key` (**Breaking**, see the
[Changelog](../../changelog.md)). With `-force` a CA directory that is not empty is moved
aside to `ca.pre-restore-TIME` and the restored one swapped in with one rename, so no key
files of other generations stay among the restored ones. Every table of the current schema
is emptied, also tables the archive does not have, and the sequences are reset.

Run every `backup` command as the service user with the server environment:
`sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env ...`. Without `-env`,
`restore` stops with `server environment` and `verify` cannot check the session key (it
prints `session key not checked: server environment missing`). The age key file and the
archive must be readable by `limdm` for that run: put them in a directory only `limdm` reads
and remove them afterwards. A restore run as root hands the restored CA directory and
`artifacts.restore` to the owner of the state directory (the service user).

Every instance must run this release or a newer one before it starts against a restored
database. The restore marks the database so that 0.46 and older refuse to start on it: they
know neither the pause of the outbound jobs nor the incomplete mark below. A restore made
with 0.46 or older does not pause the outbound jobs at all. The mark stays until a global
admin resumes the outbound jobs; `backup pause` sets it too. Upgrade an instance still on a
0.46 package before the resume with `LIMDM_SKIP_UPGRADE_BACKUP=1` in the environment of apt
or dnf: its backup before the upgrade runs the old binary, which cannot open the database.

### Steps

1. **Stop every server instance** and keep them stopped until step 8. Keep the agent port
   closed (firewall) until step 8; with the [WireGuard hub](../../wireguard/index.md) keep its
   UDP port closed too. The archive brings back `wg-hub.key`; without it every device with a
   tunnel enrolls again.
2. Install the same or a newer server version on every instance. Restore the server
   environment (`server.env` with every variable), keep `LIMDM_PUBLIC_URL`, and with the hub
   `LIMDM_WG_ENDPOINT`, its port and address pool exactly as on the backup's host
   ([Disaster recovery](disaster-recovery.md)). When the hub refuses to start because the pool
   or endpoint differs, set the values of the backup's host. Never set `LIMDM_WG_FORCE` after a
   restore: it revokes every tunnel peer outside the new pool for good.
3. Set `LIMDM_SESSION_KEY` from the separate safe and `LIMDM_DATABASE_URL` to a new, empty
   database. When the session key was rotated after the archive was made, list both:
   `LIMDM_SESSION_KEY=<current>,<key of the archive>`
   ([Session key](../key-rotation.md#session-key)).
4. `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env verify -identity limdm-backup.agekey -command-key HEX FILE`
   checks the archive. With a local file it only reads: it creates no database tables and no keys, so the
   restore below still finds an empty database and CA directory. It prints the archive name,
   creation time, server, audit head and SHA-256: compare them with the history and your records.
5. Export the audit entries written after the backup, if any copy survived: a JSON Lines
   export of the **global** audit log (**Audit** in the all tenants view, export) or the syslog
   collector (`LIMDM_SYSLOG`). A tenant export lacks the global entries and is not enough.
6. `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env restore -identity limdm-backup.agekey -command-key HEX -replay audit-after.log FILE`
   reads and checks the replay file first, then loads the database in one transaction, writes
   the CA directory, opens the restored keys, records `backup.restore` and applies the
   revocations from the replay file (below). Uploaded packages land in `artifacts.restore`
   next to the CA directory; move them into `LIMDM_ARTIFACT_DIR` and delete the empty
   `artifacts.restore` afterwards.
7. Review the WireGuard admin peers before any port opens
   (`sudo -u limdm limdm-server wg-admin -env /etc/limdm-server/server.env list`): peers
   revoked after the backup are live again unless the replay revoked them, revoke them with
   `wg-admin revoke ID`; peers added after the backup are gone, reissue them with `wg-admin add`.
8. Start **one** instance, check `/readyz` and **Audit, Verify chain**, then open the agent
   port and the hub port. Watch the 403 rate of the agent API
   (`limdm_http_requests_total{listener="agent"}`). Start the other instances.
9. Resume the outbound jobs once this host is the production server (below).
10. After the checks, shred `ca.pre-restore-TIME` (it holds the private keys of the replaced
    CA directory) or move it offline. Note RTO and RPO for the restore record.

When the restore fails **after** the database transaction committed (for example while the CA
directory is moved into place), it prints where the restored CA files are and says not to
start the server. The database is marked as incomplete: the server, `backup resume` and
`keys rotate` refuse to run until the restore ran again. Run the same command again with
`-force` added (the database is no longer empty) and the same flags otherwise; the archive
must stay available until then. A successful rerun clears the mark. Do not start the server
or create keys in the meantime.

A server whose CA directory holds no device CA refuses to start against a database of an
existing installation (recorded key fingerprints or enrolled devices) instead of creating new
keys: restore the CA directory first.

### Point in time recovery

With PITR, restore PostgreSQL first with its own tools, then restore only the CA directory
from the archive matching that point (`tar` from `age -d`), or restore the archive into a
scratch database and a separate CA directory and copy that into `LIMDM_CA_DIR`:

```sh
sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env restore -identity KEY -command-key HEX -db SCRATCH_URL -ca /var/lib/limdm-server/ca.scratch FILE
sudo -u limdm cp -a /var/lib/limdm-server/ca.scratch/. /var/lib/limdm-server/ca/
```

Drop the scratch database and `ca.scratch` afterwards. Every instance on the copy must run
this release or a newer one. A PITR copy carries the restore state of production, so
its outbound jobs are **not** paused. Before the first start of any instance run
`sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env pause -reason "PITR"`
(audited as `backup.pause_outbound`) once the CA directory is in place: it pauses them like a
restore does. Without it the first start
uploads archives to the production targets, archives and prunes log objects, sends reports
and notifies the production channels.

### Outbound jobs after a restore

After every restore the server keeps its outbound jobs paused. Paused are:

- backups to targets, scheduled and manual (`backup create` exits with an error),
- uploads and pruning of the [log archive](../logs/archive.md), also **Run now**,
- scheduled reports and **Run now** of a report,
- notifications to channels and webhooks, and the **Test** buttons of channels and targets,
- syslog forwarding (`LIMDM_SYSLOG`),
- package uploads and deletions on an S3 package store.

The refused manual actions answer 409. A drill host or a restored copy would otherwise upload
archives to the production buckets (with Object Lock they cannot be deleted again), prune or
overwrite log archive objects of production, mail reports, notify real channels and send
entries with overlapping ids to the production syslog collector, which is also the `-replay`
source of the next real restore.

Notices raised during the pause (failed backups, **Backup overdue**, key notices, approval
requests, changed recipients or targets) are discarded, not queued. On resume the server
sends one critical `backup.config` notice that names the resume and lists the changes to the
backup settings, recipients and targets since the pause. Review the audit log for the time
of the pause after you resume.

The console shows global admins a banner with the time of the restore.
**Resume outbound jobs** in the banner, or
`sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env resume` on the command
line, ends the pause; both are audited (`backup.resume_outbound`). Resume only on the host
that replaces production, and only once the installation it was restored from is gone: a
resumed copy prunes the log archive objects of its source when they share a target. On a
drill host never resume: destroy it after the test.

While the pause lasts, a package upgrade makes no backup before the upgrade. It does not
abort; `create -if-configured` prints that outbound jobs are paused and the server audits
`backup.skip_upgrade`.

API: `GET /api/v1/backup/state` (`outbound_paused`, `paused_reason`, `paused_at`) and
`POST /api/v1/backup/resume-outbound` ([Endpoints](../../api/endpoints.md)).

### What happens automatically, what by hand

| After the backup | After the restore |
|---|---|
| a device renewed its certificate | **automatic**: during the restore window (default 7 days, `-window`) a certificate the device CA issued after the backup that is valid longer than the pinned one is accepted and pinned as the device's certificate (an older certificate of the device cannot take the pin back) (`device.cert_repin` audit entry). Retired and unknown devices stay out. After the window such devices must enroll again |
| a device enrolled | **by hand**: it is unknown to the restored database; enroll it again. With the hub this includes devices enrolled through the tunnel after the backup: their peers are gone |
| a device was retired or deleted | **automatic with `-replay`**: retired again |
| an enrollment token or API token was revoked | **automatic with `-replay`**: revoked again |
| a WireGuard peer was revoked (`wg.peer.revoke`) | **automatic with `-replay`**: revoked again |
| a WireGuard admin peer was added | **by hand**: reissue it with `wg-admin add` |
| console users disabled or changed, roles, settings, key rotations, library and blueprint changes, approvals | **by hand**: `restore` prints every later audit entry it did not apply; review them in order |
| a key rotation step | restore the archive made **after** the rotation (a rotation triggers a backup); an older CA directory does not match newer device certificates |
| a log archive data key was created (first archived day of a new tenant, **Rotate keys**) | lost when no backup followed: days archived with it can no longer be decrypted ([Log archive](../logs/archive.md)) |

`-replay` reads JSON Lines exports (**Audit**, export) and the RFC 5424 messages the server
sends to syslog. The file is read, checked and sorted before the restore starts, so an error
in it stops the restore before anything changed. Only entries with an id above the archive's
audit head are used, each id once. Entries of a JSON Lines export must continue the audit
chain of the archive (checked with the restored audit keys). Entries that do not, and every
syslog line (syslog messages carry no signature), are only listed unless `-replay-unverified`
is set. Use it only with a copy you trust (a collector that accepts the server alone), since
a forged line can retire devices. Without a surviving copy nothing is replayed: retire
devices that were lost in between by hand.

The restore window only widens which certificate of an **existing, active** device is
accepted; the chain to the device CA is checked as always, and a certificate issued before
the backup is never accepted this way.

**Against a rollback by swapped archives**: someone with write access to a target could copy
an older signed archive over the newest name. The name check above refuses that, and a
restore with `-from` compares the SHA-256 with the recorded one. Keep at least one target
with Object Lock ([Setup](index.md#setup)).

## Restore test

```sh
sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env restore-test -identity limdm-backup.agekey -from offsite ARCHIVE
```

runs on an installed server and restores the archive into a scratch database (`<database>_restore_test`, created and dropped
again; needs `CREATEDB`, or pass `-db` with an empty scratch database) and a temporary CA
directory, opens the restored keys, checks the WireGuard hub key against the peers, verifies
the whole audit chain and opens every sealed value (recovery keys, OIDC, target and channel
secrets). The result is an audit entry and appears as
**Restore tested** in the history: the evidence for ISO 27001 A.8.13 and BSI CON.3.

It needs the server's keys and environment: the age private key (`-identity`),
`LIMDM_SESSION_KEY`, the database URL and, with `-from`, the target secrets. Run it on the
server or on another installed instance with the same `server.env` and CA directory. On a new
host it does not run; there use `verify` and a full restore instead. Without `-from` it pins
the signer to the server's command key; `-command-key` pins another one. It fails when
`LIMDM_SESSION_KEY` lacks a session key of the archive (`-ignore-session-key` lets it pass,
then the sealed values stay unchecked). Run it monthly (cron or a systemd timer that brings
the age key only for that run), and a full restore on a separate host twice a year
([Restore test](../../installation/high-availability-recovery.md#restore-test)).

The test stages decrypted files, the CA private keys among them, in the `tmp` directory next
to the CA directory (`/var/lib/limdm-server/tmp`, mode 0700, swept by the server), whatever
`TMPDIR` says. Keep free space there for the uncompressed archive.
