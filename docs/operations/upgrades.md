---
title: "Upgrades"
description: "Upgrade the server with Docker or packages."
sidebar_position: 8
---

# Upgrades
## Upgrading the server

See [Docker and packages](#docker-and-packages). Read the release notes; migrations run
automatically and are not reversible: the server packages back up before the upgrade when
recipients and targets are configured ([Before upgrades](backup/schedules.md#before-upgrades)); keep that archive until the
new version runs. Without configured backups, with Docker, with tarballs and while outbound
jobs are paused after a restore nothing backs up by itself: run
`sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env create -reason upgrade`
first (it needs configured recipients and targets, and resumed outbound jobs), or the upgrade
has no way back.
With several instances upgrade one at a time, unless the release notes ask for a full stop
([Upgrades](../installation/high-availability.md#upgrades)).

### Upgrading to 0.49.1: enrollment tokens and audit chain {#tokens-0491}

1. **Breaking:** enrollment tokens are bound to the session key. Tokens created before 0.49.1
   are refused; create new ones after the upgrade (they last at most 30 days anyway)
   ([Enrollment tokens](../installation/agent/enrollment.md#enrollment-tokens)).
2. The first start records `audit.head`. The first incremental audit verification rescans the
   whole chain once, and the audit page shows "not verified" until the next full verification
   ([Audit log](../concepts/audit-log.md)).

### Upgrading to 0.47: backup and restore {#restore-flags}

Check these before the upgrade (**Breaking** where marked):

1. **Every instance on 0.47.** A restore marks the database so that 0.46 and older refuse to
   start on it; a restore made with 0.46 or older does not pause the outbound jobs. While 0.46
   and 0.47 instances run side by side, a 0.46 instance may run one extra key rotation backup
   (the keys hash changed its format; 0.47 takes the new format over without a run). An
   instance still on a 0.46 package is upgraded with `LIMDM_SKIP_UPGRADE_BACKUP=1` while the
   mark is set: its backup before the upgrade runs the old binary, which cannot open the
   restored database. The resume of the outbound jobs removes the mark.
2. **Restore scripts** (**Breaking**): `restore -force` only allows a database or CA directory
   that is not empty. A `LIMDM_SESSION_KEY` that lacks a key of the archive needs
   `-ignore-session-key`. A restore refuses while another instance sent a heartbeat in the
   last minute (`-ignore-instances`) and an archive whose signed name differs from its file
   name (`-accept-name`). `-replay` applies syslog copies only with `-replay-unverified`.
   Run the commands as `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env ...`.
3. **Outbound pause** (**Breaking**): after every restore, backups to targets, log archive
   uploads and pruning, reports, notifications, webhooks and syslog forwarding stay paused
   until a global admin resumes them. `backup create` exits 1 meanwhile, and the package
   upgrade makes no backup. A point in time copy needs `backup pause` before its first start
   ([Outbound jobs after a restore](backup/restore.md#outbound-jobs-after-a-restore)).
4. **verify and restore-test** (**Breaking**): `backup verify` exits 1 when the signer is not
   pinned (pass `-command-key`). `restore-test` and `restore -from` run only on a host with the
   server's keys; on a new host use `verify` and `restore` of a local file.
5. **API clients** (**Breaking**): `POST /api/v1/backup/run`, the schedule run and verify
   answer 202 with `{id, status}`; saving recipients or targets can answer 202 with
   `approval_id`. `PUT /api/v1/backup` needs `recipients`, `time_zone` and `keep` together
   (422 otherwise). While outbound jobs are paused, manual runs and tests answer 409, and
   `POST /api/v1/backup/resume-outbound` answers 409 when nothing is paused
   ([Endpoints](../api/endpoints.md)).
6. **Targets** (**Breaking**): SFTP targets may no longer point to loopback or link local
   addresses (an rclone `serve sftp` on the server itself: run it on another host). Bucket
   names are validated (S3: 3 to 63 lowercase letters, digits, dots, hyphens, dots only with
   path style; B2: 6 to 50 letters, digits, hyphens). A stored target with another name keeps
   running, but every save of the backup settings is refused until that target is fixed:
   check the targets right after the upgrade.
7. **Monitoring**: the backup timestamps are now always present (0 while nothing succeeded).
   Alerts on `absent()` of them no longer fire on a fresh server, and a `> 26h` rule on a 0
   value fires at once until the first success. Alert per schedule with a limit that fits its
   interval ([Retention of archives](backup/schedules.md#retention-of-archives)).
8. **Four eyes**: new backup recipients and new or changed targets wait for a second global
   admin when four eyes is on (`backup.config` in the inbox); `LIMDM_BACKUP_RECIPIENTS` pins
   the recipients ([Changes to recipients and targets](backup/index.md#changes-to-recipients-and-targets)).

### Upgrading to 0.46: software catalogs {#catalogs-046}

0.46.0 moves the mode and the blueprint scope of every app into
[catalogs](../console/software/catalogs.md). Migration 15 runs once and keeps what each device
gets: apps, modes and signatures stay the same, except for apps scoped to several tenants
(step 5)
([From apps with mode and scope](../console/software/catalogs.md#from-apps-with-mode-and-scope)).

1. Check that the backup before the upgrade exists and keep it until 0.46 is final: it is the
   way back ([Rollback to 0.45](#rollback-045)). The packages make it when backups are
   configured; with Docker run it by hand ([Before upgrades](backup/schedules.md#before-upgrades)).
2. Upgrade every server instance before anyone edits software. A 0.46 server no longer
   maintains the app signature 0.45 reads, and leaves out apps an older instance changed
   until they are saved again (logged as `catalog app changed by an older server, save it
   again`). While 0.45 and 0.46 instances run side by side, an agent downloads its whole
   catalog again each time it reaches an instance of the other version: keep that window short.
3. Submit again the pending app approvals that had a mode or scope: the migration expires
   them (audited).
4. Update API clients (**Breaking**):
   * `POST /api/v1/software/apps` and `PUT /api/v1/software/apps/{id}` answer 400 to a body
     with `mode` or a non empty `scope`.
   * Items of `GET /api/v1/software/catalog` no longer carry `mode` and `scope`; the mode is
     per catalog in `catalogs[].mode` (`id`, `name`, `mode`).
   * Items of `GET /api/v1/software/requests` carry `catalog_id` and `catalog`.
   * `POST /api/v1/software/flathub`, `approve-all` and approving a request for a Flatpak
     outside the catalog need `catalog` (400 `choose a catalog`).

   See [Endpoints](../api/endpoints.md).
5. Search the server log of the first start for `migration 15: app of several tenants kept
   private to the default tenant`. Each line names an app whose scope named blueprints of
   several tenants without a shared blueprint (deleted blueprints do not count): it no longer reaches the devices of those tenants until a
   global admin shares it and adds it to their catalogs, or creates a copy in each tenant
   ([From apps with mode and scope](../console/software/catalogs.md#from-apps-with-mode-and-scope)).
   Required apps among them (VPN or endpoint clients) need this first.
6. Per user apps need agent 0.46.0. Older agents get the device's apps as before; the device
   page shows that the user section is not delivered.

Do not rotate the command key until 0.46 is final: after a rotation the old app signatures
0.45 reads no longer verify.

#### Rollback to 0.45 {#rollback-045}

The rollback is a restore of the backup made before the upgrade. It takes **every tenant**
back to that moment, not only the catalogs: recovery keys escrowed, devices enrolled,
WireGuard peers, console accounts and tokens created on 0.46 are lost, except what `-replay`
applies again (revocations).

1. Export what the restore would lose and you need: the recovery keys of devices enrolled or
   re-encrypted since the upgrade (device page, **Recovery key**), new enrollment tokens, a
   global audit export for `-replay`.
2. Decide the pending `catalog.assign` requests, or note them: they do not exist after the
   restore.
3. Stop every instance and install 0.45. The 0.46 database and CA directory are not empty, so
   restore into a new database and with `-force` for the CA directory:

   ```sh
   sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env restore \
     -identity limdm-backup.agekey -command-key HEX \
     -db postgres:///limdm_045 -force -replay audit-after.jsonl ARCHIVE
   ```

   Then point `LIMDM_DATABASE_URL` at the new database ([Restore an archive](backup/restore.md#restore-an-archive)).
   The 0.45 binary does not know the restore flags of later releases; `-force` there also
   accepts another session key.
4. `restore` prints the audit entries written after the backup that it did not apply. Every
   catalog, app and request decision made on 0.46 (`catalog.*`) is among them: repeat on 0.45
   what you need.

Upgrading again later is an ordinary upgrade: the restored database has no migration 15, so
it runs again with the data of 0.45.

An in place rollback (0.45 on the 0.46 database) starts, because the schema changes of 0.46
(migrations 14 to 16, the catalog tables and the new columns such as `app_signature`) only add
tables and columns and reset a column default, but 0.45 ignores catalogs and reads the old app
columns. Use it only when
the restore is not possible, and expect:

1. Apps created on 0.46 carry a scope that matches no blueprint, so 0.45 delivers them nowhere.
   Delete them on 0.45, or set their scope before you save them: saved with an empty scope
   they reach every device of every tenant.
2. Entries removed or lowered on 0.46 come back with the mode from before the upgrade; apps
   added to catalogs on 0.46 lose those catalogs.
3. Apps changed on 0.46 drop from their devices until they are saved again on 0.45.
4. After a command key rotation on 0.46, 0.45 drops every app.
5. Pending `catalog.assign` requests fail on 0.45 (HTTP 500): decide them before rolling back.

Apps created on 0.46 have no old signature, apps changed on 0.46 a newer `updated_at` than
migration 15:

```sql
SELECT slug, name, signature = '' AS created_on_046, updated_at FROM catalog_apps
 WHERE signature = '' OR updated_at > (SELECT applied_at FROM schema_migrations WHERE version = 15);
```

An agent installed by hand below 0.46.0 on a device with read only stores or only managed
remotes removes the per user apps at its next cycle.

#### Upgrading again after an in place rollback {#reupgrade-046}

Migration 15 ran already and does not run again. After the second upgrade:

1. Apps added on 0.45 are in no catalog and reach no device: add them to catalogs.
2. Mode and scope changes made on 0.45 are lost: carry them into the catalogs by hand.
3. Apps saved on 0.45 are left out (`catalog app changed by an older server, save it
   again`). A catalog that holds such an app refuses saves and deletion with 409 and names
   the app and its catalogs. Save the app on 0.46 in full: the entries that no longer verify
   are removed from their catalogs (audited as `catalog.save`). Then add the app to those
   catalogs again, with four eyes where the rules ask for it.

Instead of these steps you may restore a backup made on 0.46 before the rollback, when nothing
done on 0.45 needs to be kept.

#### Agents after a downgrade

An agent downgraded below 0.46.0 and upgraded again forgets which apps it installed per user
(`user_installed`): such a per user copy then counts as a device install.

### Upgrading to 0.40 through 0.45

* **0.41.0:** API tokens end with their creator: a token works only while the account that
  made it is enabled and still has at least the token's role. `limdm-server local-admin add`
  and `reset` need `LIMDM_SESSION_KEY` (for example with `-env`); TOTP seeds are sealed with
  it at the next sign in.
* **0.42.0:** tenant separation is stricter; the release notes list every breaking change.
  The console's CSRF token is bound to the tenant view, so open tabs of another view reload.
* **0.44.0:** the optional [WireGuard hub](../wireguard/index.md). Nothing changes without
  `LIMDM_WG_ENDPOINT`. Turning it on cuts off every device without a tunnel: follow
  [Moving an existing fleet](../wireguard/enrollment.md#moving-an-existing-fleet). With
  several instances enable the hub only once every instance runs 0.44.0. A downgrade below
  0.44 strands devices with a tunnel ([Downgrade](../wireguard/server.md#downgrade)).
* **0.45.0:** agents with a tunnel hide `limdm0` from NetworkManager and route the WireGuard
  packets past full tunnel VPNs ([Other VPNs](../wireguard/troubleshooting.md#other-vpns)).
  No action on the server, but roll the agent out in stages: [Agent 0.45](#agent-045).

### Agent 0.45 {#agent-045}

Only installations with the WireGuard hub on are affected. Agent 0.45 changes the routing of
every device with a management tunnel (rules, mark, NetworkManager drop in, sysctl) and
reaches the fleet within the 6 hour rollout window.

1. Before the release is fetched, raise **Settings, Agents, Hold for new releases**
   (`agent_release_hold`, `agent_release_hold_minutes`) to a few days
   ([Agent updates](../installation/agent/updates.md)).
2. Install 0.45 by hand with `install-agent.sh` and the release files on one device per
   distribution and VPN client ([Manual installation](../installation/agent/manual.md)).
3. Check there: `ip rule` (preference 43, and 42 while the agent bypasses a full tunnel VPN),
   `ip route show table 4242`, `limdm status` and the device events
   ([Other VPNs](../wireguard/troubleshooting.md#other-vpns)).
4. Devices with a VPN kill switch need an exception for UDP to the address and port of
   `LIMDM_WG_ENDPOINT`, or `"wg_bypass": false` in `/etc/limdm/agent.json`; otherwise the
   tunnel is down for 3 to 6 minutes after each network change and every 24 hours.
5. On systemd-networkd hosts, restart `systemd-networkd` once on a test device. A device event
   "... restored" afterwards means networkd removes the rules: set
   `ManageForeignRoutingPolicyRules=no` and `ManageForeignRoutes=no`
   ([systemd-networkd](../wireguard/troubleshooting.md#systemd-networkd)).
6. Lower the hold again.

The server offers no agent downgrade; the watchdog rolls back a failed update. An agent rolled
back to 0.44 leaves rule 42 and 43, table 4242 and the NetworkManager drop in behind. Remove
them as root:

```bash
ip rule del pref 42 fwmark 0x1092 lookup 4242
ip -6 rule del pref 42 fwmark 0x1092 lookup 4242
ip rule del pref 43 to 10.88.0.1 lookup main      # the hub address
ip route flush table 4242
ip -6 route flush table 4242
rm /etc/NetworkManager/conf.d/90-limdm-tunnel.conf && nmcli general reload conf
```

A later 0.45 agent takes its rules over again.

### Upgrading from 0.16 to 0.17

1. **Full stop with several instances** ([Upgrades](../installation/high-availability.md#upgrades)):
   0.16 instances write package lists and device users in a way 0.17 does not read or
   sign, and the first 0.17 start partitions `device_metrics` and moves the package lists.
2. **OpenSSL 3 on devices.** The installers verify the release signature with OpenSSL 3
   and the agent packages depend on `openssl (>= 3)`. Systems without it (Ubuntu 20.04,
   Debian 11, RHEL, Alma and Rocky 8) are no longer supported: their agents fail the
   package install of every new version (the update is reported as failed and the agent
   stays on 0.16). Move these devices to a supported release first.
3. **Managed files with symlinks in their path fail.** `com.limdm.files` and file uploads
   are written without following symlinks, also on devices with `allow_scripts`. A path
   through a symlink (`/lib`, `/bin` and `/sbin` on merged `/usr`, `/var/run`, `/home` on
   Fedora Atomic) or a target that is itself a link (`/etc/resolv.conf`) is refused, and such
   a file that becomes undeclared is left in place. Declare the real path (`/usr/lib/...`).
4. **Password prompts of polkit on GNOME and KDE Plasma.** The SSO device flow does not run
   for polkit there: the polkit helper runs outside the user's logind session (under
   `user@.service` or socket activated), which the agent cannot tell from an SSH session.
   pam_unix decides, so SSO only users without a local password cannot authenticate admin
   prompts on these desktops ([Desktop login (PAM)](../installation/desktop-login.md)).
5. **Custom compliance checks** may read only the allowlisted osquery tables (no `augeas`;
   osquery 4 or newer); see [Compliance](../compliance/index.md).
6. **Restore** of a local file needs `-command-key` with the key from your records; only
   `-from` on the running server compares with its active key ([Restore an archive](backup/restore.md#restore-an-archive)).
7. **Outbound proxy.** Notifications and backup targets go through `http` or `https`
   proxies only (SOCKS is no longer used), with the target resolved by the server.

### Upgrading from 0.15 to 0.16

1. **Stop every instance before the first 0.16 instance starts.** At its first start 0.16
   switches the audit chain to keyed hashes (HMAC-SHA256 with a key derived from the
   command key) and records the switch point in `LIMDM_CA_DIR/audit-keyed-from` and the
   database. A 0.15 instance still running would append plain hashes behind the switch
   point and break the chain. Start one 0.16 instance, wait for `/readyz`, copy the CA
   directory (now with `audit-keyed-from`) to the other instances, then start them. An
   instance whose CA directory lacks the switch point, or differs from the one the others
   use, refuses to start; an instance with an outdated audit key refuses to write audit
   entries.
2. **Health checks.** `/healthz` no longer queries the database, it only shows that the
   process runs. Point load balancers and uptime monitoring that should notice a database
   outage at `/readyz` ([below](monitoring.md#health-checks)).
3. **Reverse proxy on another host.** The client address is taken from `X-Forwarded-For`
   only for proxies on loopback or listed in `LIMDM_TRUSTED_PROXIES`. Set it when Caddy,
   nginx or a load balancer runs on another host or container network, otherwise rate
   limits, console network lists and the audit log see the proxy's address.
4. **Release builds.** The release workflow needs the secret `RELEASE_SIGNING_KEY` and the
   variable `UPDATE_PUBKEY` and fails without them ([release key](releases.md#release-key)). Agents
   built without a release key refuse every self update.
5. **New environment variables**, all optional: `LIMDM_TRUSTED_PROXIES`,
   `LIMDM_DRAIN_SECONDS`, `LIMDM_SYSLOG`, `LIMDM_MULTI_TENANT`, `LIMDM_KEY_PROVIDER` and
   `LIMDM_PKCS11_*`; `LIMDM_SESSION_KEY` accepts a comma separated list during a rotation
   ([Server](environment.md#server)).
6. **Webhook signing secret.** It is now its own sealed value. Installations with settings
   or notification channels keep the value derived from the session key, migrated at the
   first start, so receivers need no change. Rotate it with
   `limdm-server keys rotate webhook` or **Settings, Security, Keys**.
7. **Privacy opt ins.** Geolocation of device public addresses and the DNS over HTTPS
   fallback of agents are now off by default. Turn them on in **Settings, Security,
   Privacy** if you used them.
8. **Agent behavior.** Files of `com.limdm.files` and firewall rules that are no longer
   declared are removed from devices. On devices enrolled without `allow_scripts`,
   `com.limdm.files` writes only to the allowlisted plain text locations
   ([`com.limdm.files` (list)](../library/system/files.md)).
9. **Agents.** Key rotations need agents 0.16 or newer: update the fleet before rotating
   ([Rotation](key-rotation.md#rotation)).

## Docker and packages

* **Docker:** set `LIMDM_VERSION` to the new tag, `docker compose pull && docker compose up -d`.
* **Packages:** install the new package. The service restarts, database migrations run
  automatically at start (versioned, guarded by an advisory lock, so instances starting
  at once wait for each other).
* **Several instances:** one after the other, waiting for `/readyz` on each; some releases
  need a full stop ([Upgrades](../installation/high-availability.md#upgrades)).
* **0.15 to 0.16:** stop every instance first, check health checks, proxies and the release
  key: [Upgrading from 0.15 to 0.16](#upgrading-from-015-to-016).

Back up the database before upgrading ([Operations](index.md)). Agents are updated from the console
([Agent updates](../installation/agent/updates.md)).
