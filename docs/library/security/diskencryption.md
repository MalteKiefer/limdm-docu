---
title: "com.limdm.diskencryption"
description: "Escrow LUKS recovery keys and rotate them after they were viewed."
sidebar_position: 10
sidebar_label: "com.limdm.diskencryption"
---

# `com.limdm.diskencryption`

Console: **Disk encryption recovery**.

```json
{"escrow": true, "rotate_after_view": true, "require_all": true, "exclude": ["/boot"],
 "tpm2": {"pcrs": [7], "pin": false, "require": true}}
```

| Field | Type | Rules |
|---|---|---|
| `escrow` | true or false | every LUKS volume needs a recovery key stored on the server (check `disk.recovery`) |
| `rotate_after_view` | true or false | replace a key once someone viewed it in the console |
| `require_all` | true or false | every local volume must be on LUKS, not only `/` |
| `exclude` | list of text | absolute mount points other than `/` exempt from `require_all` |
| `tpm2.pcrs` | list of number | PCRs 0 to 23, each once; default 7 |
| `tpm2.pin` | true or false | the TPM also needs a PIN at boot |
| `tpm2.require` | true or false | the check `disk.tpm` fails while a volume is not bound |

LUKS recovery key escrow, rotation, four eyes approval for key views and TPM 2.0 binding:
[Disk encryption recovery keys](../../security/disk-encryption.md). The `tpm2` entry binds every LUKS volume to the TPM
with `systemd-cryptenroll` when its recovery key is escrowed; the recovery key stays valid
([TPM unlock](../../security/tpm.md)).

How the recovery key gets onto the volume:

* The desktop helper asks the user for the disk passphrase at the device itself (refused
  from SSH, D-Bus activated processes, and while the same user has an SSH session). It
  tells a wrong passphrase apart from other cryptsetup failures and removes a key slot it
  added when the key could not be verified or stored. The reminder waits longer each time
  it is closed (10 minutes, 1 hour, then daily) and offers **I do not know it**, which
  informs IT and stops the reminders for that disk.
* Wrong passphrases are counted per user over all volumes and kept across agent restarts:
  5 within 15 minutes block that user, never another one (since 0.42.0).
* New recovery keys use Argon2id on volumes that already use Argon2 (since 0.35.0). The
  check `disk.kdf` flags LUKS1 headers and PBKDF2 key slots ([Check catalog](../../compliance/checks.md)).
* `limdm recovery-key --all` adds no second key to escrowed or pending volumes; with a
  `tpm2` entry it binds the TPM with the passphrase. TPM binding is refused in lost mode.
* `disk.tpm` covers system volumes only and fails when no TPM token matches the declared
  PCRs and PIN.

Without `require_all` the check `disk.encryption` only looks at `/`. With it, every local
volume must be on LUKS except the mount points in `exclude`; an entry covers everything below
it (`/boot` also covers `/boot/efi`). The device page marks excluded volumes. The default
library item "Disk encryption on all volumes, /boot excluded" is a ready made start.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.diskencryption`

Console: **Disk encryption recovery**. Escrow of LUKS recovery keys with the server.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `escrow` | boolean | **Escrow recovery keys** Every LUKS volume needs a recovery key stored on the server. |  |
| `rotate_after_view` | boolean | **Rotate after view** Replace a key once someone viewed it in the console. |  |
| `require_all` | boolean | **Every volume** Every local volume must be on LUKS, not only the root file system. |  |
| `exclude` | list of string | **Exempt mount points** For example /boot. |  |
| `tpm2` | object | **TPM** Also unlock the volumes with the TPM. |  |
| `tpm2.pcrs` | list of integer | **PCRs** PCR indexes the key is sealed to; 7 (Secure Boot state) when empty. |  |
| `tpm2.pin` | boolean | **PIN at boot** The user sets it with limdm-agent recovery-key. |  |
| `tpm2.require` | boolean | **Require TPM binding** The compliance check fails while a volume is not bound. |  |

<details>
<summary>Example payload</summary>

```json
{
  "escrow": true,
  "rotate_after_view": true,
  "require_all": true,
  "exclude": [
    "/boot"
  ]
}
```

</details>

