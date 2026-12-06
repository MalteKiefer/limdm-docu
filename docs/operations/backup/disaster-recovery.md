---
title: "Disaster recovery"
description: "What to keep outside the archive and the ordered runbook for a lost server."
sidebar_position: 5
---

# Disaster recovery

The archive holds the database, the CA directory and locally stored packages of one moment
([What an archive holds](index.md#what-an-archive-holds)). A new host needs more than that.
Prepare the list below **before** you need it and check it at every restore test.

## Keep outside the archive

| Item | Why | Where to keep it |
|---|---|---|
| age private key (`-identity`) | decrypts the archive; the server never holds it | offline, a safe or hardware key; two recipients for two custodians |
| `LIMDM_SESSION_KEY`, **and every retired session key** | opens the sealed values (recovery keys, OIDC, target and channel secrets) in the archive; an archive made before a rotation needs the key of its time | password safe, held by another person than the age key ([Session key](../key-rotation.md#session-key)) |
| command key fingerprint (hex) of every generation | `restore -command-key` pins the signer; the archive's own claim proves nothing | your records; **Settings, Backup** and the restore dialog of the history show it per archive |
| `server.env` with every variable | `LIMDM_PUBLIC_URL` must stay (archive names, agent pins, OIDC redirects); database, listeners, artifact and release directories, proxy, syslog | configuration management or the safe (without the session key) |
| HSM token and its PIN (`LIMDM_KEY_PROVIDER`, `LIMDM_PKCS11_*`) | with an HSM the archive holds only the certificates, not the private keys | the HSM vendor's backup procedure |
| TLS certificate and key of the console and agent listeners | not in the archive | your PKI or ACME setup |
| WireGuard hub settings: `LIMDM_WG_ENDPOINT`, port, address pool, the systemd drop in and `modules-load.d` entry | devices dial the endpoint they were enrolled with; another IP literal strands every tunnel device | configuration management ([Hub key](../../wireguard/server.md#backup-and-restore-of-the-hub-key)) |
| systemd drop ins (`ReadWritePaths` and `Wants=` of local targets, `TMPDIR`) and the fstab entries of backup shares | the unit's `ProtectSystem` blocks writes outside the state directory | configuration management |
| package store on S3 (`LIMDM_ARTIFACT_*` on S3) | the archive holds only locally stored packages | the bucket's own replication or versioning |
| log archive objects | the archive holds the wrapped data keys, not the archived days | the log archive target ([Log archive](../logs/archive.md)) |
| release cache (`LIMDM_RELEASE_DIR`) | not needed: downloaded again | |

## Runbook

1. **Decide who restores** and fetch the age key, the session keys and the command key
   fingerprint from their custodians.
2. **Fetch the archive by hand.** `restore -from` needs a running server with the target
   secrets, so on a new host copy the newest archive first:

   | Target | How |
   |---|---|
   | local, NFS, SMB | copy the file; NFS files are mode 0600 for the service UID, read them as root or pin the UID and GID of `limdm` on both hosts |
   | S3, B2 | `aws s3 cp s3://BUCKET/PREFIX/NAME .` (or `rclone`, `mc`) with credentials from your records |
   | SFTP | `sftp USER@HOST:DIR/NAME .` |
   | WebDAV | `curl -u USER -O https://HOST/PATH/NAME` |

   Compare its name and SHA-256 with your records or the last notification.
3. **Prepare the host**: this server version or a newer one, `server.env` restored, HSM
   attached, TLS certificate in place, DNS still pointing at the old address or nowhere. Keep
   the agent port and the hub UDP port closed. Put the age key and the archive in a directory
   that only `limdm` reads.
4. **Create an empty database** and an empty or absent CA directory. Do not start the server
   before the restore: a start creates new keys in the empty CA directory.
5. **Verify and restore** with steps 4 to 7 of [Restore an archive](restore.md#steps), as
   `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env verify ...` and
   `... restore ...`. Review the WireGuard admin peers before any port opens.
6. **Start one instance** and check `/readyz`. The console accepts a sign in only under
   `LIMDM_PUBLIC_URL` (OIDC redirect and origin checks), so before the DNS change point that
   name at the new host in the hosts file of one admin workstation, sign in there, run
   **Audit, Verify chain** and then repoint DNS. Without such a workstation, repoint DNS and
   run the check right after. Open the agent port and the hub UDP port only after the check.
7. **Resume the outbound jobs** in the console banner, or with
   `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env resume`
   ([Outbound jobs after a restore](restore.md#outbound-jobs-after-a-restore)). Review the
   audit log for the time of the pause afterwards: notices of that time were discarded.
8. **Start further instances** with the same server version, `server.env` and CA directory
   ([Several instances](../../installation/high-availability-recovery.md)).
9. **Follow up**: enroll devices that joined after the backup, review the audit entries the
   restore listed, reissue WireGuard admin peers, run
   `sudo -u limdm limdm-server backup -env /etc/limdm-server/server.env create -reason "after restore"`,
   and record RTO and RPO.

All tenants are restored together. Tell tenant admins which time their data went back to.
