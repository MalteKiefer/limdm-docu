---
title: "Agent API"
description: "The API between agent and server: versioning, check in and the remote shell relay."
sidebar_position: 7
---

# Agent API

This page covers the agent API. The REST API for administrators and integrations is in
[Admin API](index.md).

The agent talks to the server over its own listener (`LIMDM_AGENT_LISTEN`), TLS 1.3 only. The
server certificate comes from the device CA; the agent pins that CA by its SHA-256
fingerprint at enrollment. Every endpoint except `GET /api/v1/ca`, `POST /api/v1/enroll`
and `POST /api/v1/enroll/check` needs the device's client certificate from the device CA,
and the server accepts only the serial currently registered for the device (or its pending
successor after a renewal). JSON bodies are UTF-8 (RFC 8259), times RFC 3339. The agent
listener uses the connection address (after a PROXY header) and ignores `X-Forwarded-For`.

With the [WireGuard transport](../wireguard/index.md) on, agents reach this listener only
through the tunnel: it binds the hub address, and a device address works only with that
device's client certificate. New devices then enroll through a bootstrap slot of an
enrollment bundle ([Enrollment through the tunnel](../wireguard/enrollment.md)).

## Versioning

All paths carry the version prefix `/api/v1/`. There is no version negotiation: new fields
are added as optional JSON fields (`omitempty`), so an older agent ignores what it does not
know and a newer agent leaves out what an older server does not read. The agent reports
its version as `agent_version` in every check in, and the console shows it per device and on
**Agents**. A change that breaks this would get a new prefix.

## Errors

Errors are RFC 9457 problem details:

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json

{"type": "urn:limdm:problem:forbidden", "code": "forbidden", "title": "Forbidden", "status": 403, "detail": "certificate revoked"}
```

| Status | Meaning |
|---|---|
| 400 | malformed JSON, body above the limit of the endpoint, or an invalid certificate signing request; with the WireGuard hub on, a plain token enrollment without `wg_public_key` |
| 401 | no valid client certificate from the device CA; through a WireGuard bootstrap slot an invalid or expired enrollment token (the installer then stops instead of trying the next slot) |
| 403 | certificate not the registered one (revoked, replaced), enrollment token invalid, expired or used up (outside a slot), a bootstrap slot refused with the header `X-Limdm-Slot: refused` (used, ending, revoked or of another token; the installer tries the next slot), tenant disabled, or no EAP-TLS network profile for `network-cert`; `device wiped` for a device whose wipe was reported (it still checks in and reports, but gets no new declarations, catalog, agent update, certificate renewal, network certificate or artifacts) |
| 404 | unknown remote shell session; agent packages, catalog icons and Flathub icons answer a plain `404` without problem details |
| 409 | remote shell session already connected; an enrollment with a WireGuard key a live peer already uses |
| 410 | the device was retired (also when its record was deleted since): the answer carries the signed retirement proof, and the agent releases management and stops checking in |
| 429 | rate limit (failed enrollments per token and address, check ins and polls per device, Flathub search and icons, artifacts, network certificates per device), with `Retry-After` |
| 500 | internal error; details only in the server log |
| 503 | database busy (enrollment, with `Retry-After`), remote shell relay to another server instance unavailable, or an instance without the WireGuard hub while the hub runs elsewhere |

A body above the limit ends the JSON decoding, so it answers `400`, not `413`.

## Endpoints

| Method and path | Auth | Body limit | Purpose |
|---|---|---|---|
| `GET /api/v1/ca` | none | | the device CA certificate (PEM) |
| `POST /api/v1/enroll` | token | 64 KiB | `{"token", "csr", "hostname", "machine_id"}`, optional `tpm` evidence and, with the WireGuard hub, `wg_public_key` → `{"device_id", "cert"}`, with the hub also `wg` (the device's tunnel). Only failed attempts count: 20 per 5 minutes for one token from one address, and 200 per 5 minutes and address, so a rollout behind one NAT is not slowed. The device joins the tenant and blueprint of its token. A second enrollment of the same `machine_id` in the same tenant is recorded in the audit log (`device.duplicate`); retiring the older record is left to an admin, because the machine ID proves nothing. A database error answers `503`, never "invalid token". |
| `POST /api/v1/enroll/check` | token | 4 KiB | `204` when `enroll` would accept the token now, otherwise the answer `enroll` gives. Uses no token use; failures count against the enrollment rate limit. `/install.sh` calls it before it installs anything. |
| `POST /api/v1/renew` | device (expired allowed) | 64 KiB | `{"csr"}` → `{"device_id", "cert"}`. The new certificate becomes active at its first use and revokes the old one then. A certificate that expired less than 180 days ago may still renew. |
| `POST /api/v1/checkin` | device | 16 MiB | status, inventory, packages, command results, events → declarations, users, commands, catalog, branding, update offer, key fields. See [Check in](#check-in). |
| `POST /api/v1/poll` | device | | → `{"pending": true}` when commands, a due agent update or a directory change for a device user wait; the agent then checks in |
| `POST /api/v1/logs` | device | 4 MiB | shipped log lines ([Logs](../operations/logs/index.md)), optionally gzip (`Content-Encoding: gzip`, 4 MiB also decompressed); at most 2000 lines per batch (`413` above), 30 batches a minute per device (`429`), `429` when the daily quota (UTC day) of the device or tenant is reached (`Retry-After` until midnight, at most an hour), `503` while the log store is full |
| `POST /api/v1/network-cert` | device | 64 KiB | `{"csr"}` → `{"device_id", "cert"}`: EAP-TLS certificate from the network CA, only when an EAP-TLS network profile applies to the device; 5 per 10 minutes and device. See [Network profiles](../security/network.md#device-certificates-for-eap-tls). |
| `GET /api/v1/agent-packages/{version}/{file}` | device | | agent package of a release that is not blocked; the file must be listed in the release's `SHA256SUMS` |
| `GET /api/v1/artifacts/{sha}` | device | | an uploaded package or script of an artifacts item ([Uploaded packages](../console/software/packages.md)); 10 per 10 minutes and device |
| `GET /api/v1/catalog/icons/{id}` | device | | catalog app icon (PNG) of an enabled app the device's tenant may see; 300 per 10 minutes and device across all icons |
| `GET /api/v1/catalog/search?q=` | device | | Flathub search through the server; 30 per 10 minutes and device, cached for an hour |
| `GET /api/v1/catalog/flathub-icon?u=` | device | | Flathub icon proxy, only `dl.flathub.org` and PNG; 300 per 10 minutes and device, cached |
| `POST /api/v1/shell/{session}` | device | stream | remote shell relay, only for the device of the session. See [Remote shell relay](#remote-shell-relay). |

A device checks in once per check in interval and polls every 30 seconds. The interval comes
from the agent declaration (`checkin_seconds`, 30 to 86400, default 300 in the seeded
library item); without one the agent uses five minutes. Up to 10% jitter spreads the
fleet. After failures the poll doubles its wait three times (up to four minutes), plus up to
10 seconds of jitter. After a poll answered `pending` the agent polls every 10 seconds for
five minutes, and a check in for queued commands skips converging and the inventory (see
[Command delivery](../concepts/commands.md#command-delivery)). One check in per device runs
at a time (row lock). Each device may send 40 check ins and 120 polls per ten minutes; beyond
that the server answers `429` with `Retry-After: 60` and logs the device, so one runaway
agent cannot take the check in slots. Check ins are idempotent: one resent after a lost
answer does not duplicate script results, events, tamper alerts, webhooks or audit entries.
A check in carries at most 500 command results (unknown command IDs are ignored), 64
recovery keys and 50 software requests.

## Check in

The request carries `agent_version`, `arch`, the hashes of what the agent already has
(`declarations_token`, `status_hash`, `packages_hash`, `branding_hash`, `catalog_hash`,
`ca_hash`), and, when needed, `status`, `packages`, `results` (command results with
`id`, `ok`, `output` and for scripts and diagnostics their structured result), `metrics`,
`recovery_keys` (new LUKS recovery keys to escrow), `update_result`, `events`,
`app_requests` (self service requests), `script_results` (recurring scripts) and
`command_key` (the pinned command key). `status_hash` leaves out small changes (free space
within 5 % of a volume, SSO confirmations on the same day), so the full `status` is sent
only when something relevant changed; the compliance detail of a pending reboot names the
date since when, not a running duration. In `status`, `apps` holds the catalog state of each
app (`id`, `installed`, `via`, `error`); since 0.46.0 an entry with `user` is the state of a
per user install for that local account.

Since 0.46.0 the server compresses a larger answer with gzip when the request accepts it
(`Accept-Encoding: gzip`, which agents send).

The response carries:

| Field | When |
|---|---|
| `declarations_token`, `declarations` | always the token; the declarations only when the token differs |
| `users` | always: the directory users of the device |
| `commands` | pending commands, signed (see [Integrity](#integrity)) |
| `need_status`, `need_packages` | the server asks for the full status or package list because its hash differs |
| `agent_update` | a due agent release: `version`, `sums` (`SHA256SUMS`), `sums_sig` |
| `server_time` | always |
| `recovery_rotate` | escrowed recovery keys that were viewed and must be replaced |
| `branding` | company name and logo of the device's tenant, when `branding_hash` differs ([Customer branding](../development/brand.md#customer-branding)) |
| `catalog` | the self service app catalog, when `catalog_hash` differs; every app and remote carries `signature` (command key over `limdm-catalog-app-v1` or `limdm-catalog-remote-v1` and the signed fields, [Agent channel](../concepts/agent-channel.md#agent-channel)). `apps` are the device's apps with the mode of the winning catalog entry and `catalog`, its name (display only, not signed). Since 0.46.0 `users` holds one section per local account (`username`, `apps`, `requests`) with the apps of [per user catalogs](../console/software/catalogs.md#per-user-apps) that are stronger than the device's; the server sends it only to agents 0.46.0 and newer (release candidates such as 0.46.0-rc1 count) and hashes what the agent gets. The agent takes a section only for an account on the signed device user list (`signed_users`); a section of any other account is dropped and reported as refused, since usernames are not signed. Requests carry `user` |
| `signed_data`, `signed_users` | the server signs catalog entries and the user list; `signed_users` is `{"users", "signature"}`, the list as saved (signature over `limdm-users-v1`, the device ID and the list), of which `users` may be a subset |
| `fallback_dns` | the server setting that allows public DNS over HTTPS when the system resolver fails |
| `command_key` | always: the public command key (hex) |
| `command_key_rollover` | during a command key rotation: `{"key", "signature"}`, the new key signed by the old one |
| `device_cas` | the PEM bundle of the device CAs to trust (both during a CA rotation), when `ca_hash` differs |
| `renew_cert` | the client certificate was issued by a device CA that is being retired: renew now |
| `renew_network_cert` | the same for the EAP-TLS certificate during a network CA rotation |
| `wg` | with the WireGuard hub: the device's current tunnel (`address`, `server_public_key`, `endpoint`, `server_address`, `allowed_ips`, `keepalive`); the agent stores and applies it, so a changed endpoint reaches the fleet. Also in poll answers. The hub key cannot change this way |

Agents renew their client certificate and their EAP-TLS certificate 30 days before expiry
(both are valid 90 days), or at once when `renew_cert` or `renew_network_cert` is set.
Rotation steps: [Rotation](../operations/key-rotation.md#rotation).

## Remote shell relay

A session starts as a signed `shell` command that carries the session ID, the local user,
the console user and the time limits. The agent then opens `POST /api/v1/shell/{session}`:
the request body streams terminal output, the response streams frames to the agent. A frame
is one type byte (`i` input, `r` resize with columns and rows as two big endian uint16),
a big endian uint16 length and the payload (at most 65535 bytes). Only the device of the
session may connect, and only once (`409` otherwise). With several server instances the
session is relayed to the instance that holds the console side. See
[Remote shell](../security/remote-shell.md).

## Related endpoints on the console listener

These are not part of the agent listener but serve devices and network infrastructure:

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /install.sh` | none | installer script for the newest agent release from the release repository (deb or rpm, SHA-256 verified, osquery with pinned key) with the server URL and the device CA fingerprint filled in. Reads `LIMDM_TOKEN`, `LIMDM_ALLOW_SCRIPTS=true` and `LIMDM_ALLOW_REMOTE_SHELL=true`, or an existing `/etc/limdm/enroll.conf`. Contains no secret. `404` when no release repository is configured. |
| `GET /network/crl.pem` | console session or bearer token | CRL of the network CA (valid 7 days) for RADIUS servers. Send the CRL token (`lmc_...`) from **Network certificates** as `Authorization: Bearer`; the server stores only its SHA-256. Failed tokens: 20 per 5 minutes and address, then `429`. |
| `GET /network/ca.pem` | console session | network CA certificate; during a rotation both CAs |

The CRL token is created or replaced under **Network certificates** with **Create token**
or **Rotate token** (audited as `network.crl_token`, announced as a warning notification). See
[Revocation](../security/network.md#revocation).

## Integrity

* **Commands** carry an Ed25519 signature over device ID, command ID, type, creation time
  and payload, made with `command.key` when the command is created. The agent pins the public
  key (`command_key` in the check in response) and refuses unsigned or altered commands.
  The recovery keys a lost mode command carries are added at delivery and not signed.
* **Library items** are signed with the same key when saved in the console or through the
  admin API. The server checks the signature before it merges items into a device's
  declarations; an item changed outside the console is not delivered and logged as an error.
* **Agent packages** are verified against the release's `SHA256SUMS`, and the agent accepts
  `SHA256SUMS` only with a valid signature of the release key compiled into it
  ([Release key](../operations/releases.md#release-key)).

`command.key` lives in the CA directory (or the HSM), never in the database. Back it up with
the CA key. During a command key rotation the check in response also carries
`command_key_rollover` and the agent reports its pinned key as `command_key`, so the console
can show how far the rotation has reached the fleet; during a device CA rotation the response
carries `device_cas` and `renew_cert`, during a network CA rotation `renew_network_cert`
([Keys and HSM](../installation/keys.md)).
