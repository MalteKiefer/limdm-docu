---
title: "Console settings"
description: "Every tab of the console settings and who may change it."
sidebar_position: 2
---

# Console settings

**Settings** is open to admins (edit) and auditors (read). It has the tabs General,
Security, SSO, Notifications, Branding, Data retention, Operations, Enrollment, CVE data and
Backup (saving and Backup: global admins only); each form saves only its own fields, changes
take effect at once on every instance and are written to the audit log (`settings.save`).
Accounts of a tenant see only the Notifications tab with their own channels
([Tenants](../concepts/tenants.md)).

## General

* **Access.** **Allow local accounts (password + TOTP)**. Local accounts can only be switched
  off while OIDC is configured, an OIDC administrator exists and you are signed in with
  OIDC, so nobody locks everyone out. **Device counts as stale after (hours)**: 1 to 2160.
  The public URL is shown read only.
* **Console access by network.** **Allowed networks** and **Blocked networks**: addresses
  or CIDR ranges, separated by spaces or lines. Empty allowed networks means every network;
  blocked networks are refused even when allowed. Loopback is always allowed, the agent API
  is not affected. Saving is refused when your own address would be locked out. Behind a
  proxy on another host set `LIMDM_TRUSTED_PROXIES`, otherwise the proxy's address is checked.
  **SCIM allowed networks** limits `/scim/` to the provisioning addresses of the identity
  provider (empty: every network). SCIM ignores the console lists, because the identity
  provider calls it from its own networks; a refused request answers 403 and is logged.

## Security

* **Password policy.** See [below](../console/profile.md#password-policy).
* **Four eyes approval.** **Require a second administrator's approval** for wipe, lost mode,
  scripts and role changes of console users; optionally **Also for recovery key views** (the
  viewer gives a reason or ticket reference) and **Also for remote shell sessions** (the
  approved session must be opened within one hour). Needs at least two active
  administrators ([Four eyes approval](../concepts/four-eyes.md)).
* **Audit log retention** moved to **Data retention** (below). A period saved here before
  still applies until that tab is saved.
* **Privacy.** Both off by default: **Look up the location of device public addresses**
  (sends them to `LIMDM_GEOIP_URL`) and **Agents may ask public DNS over HTTPS resolvers
  (Cloudflare, Google) when the system resolver fails** ([Privacy](../security/privacy.md)).
* **Remote shell.** **Allow remote shells (admins)**, **The helpdesk role may start
  sessions**, **Sessions may run as root**, **Maximum duration (minutes)** (5 to 480,
  empty 60) and **Idle timeout (minutes)** (1 to 120, empty 15). A device also needs
  `allow_remote_shell` at enrollment ([Remote shell](../security/remote-shell.md)).
* **Keys.** Only for global administrators without a scope. Lists the device CA, network CA,
  command key, session key and webhook signing secret with the active and retiring key,
  rotation progress and where each is stored, and starts and finishes rotations
  (**Rotate**, **Finish**, optional **force**). The session key is rotated with
  `limdm-server keys rotate session`. Each step is audited and takes effect after every
  instance restarted ([Keys and HSM](../installation/keys.md)).

## SSO

* **Single sign on (OIDC).** Issuer, client ID, client secret (stored encrypted, **Remove the
  stored secret** clears it) and allowed domain (Google `hd` claim or email domain). Changes
  are checked against the provider's discovery document before they take effect, no
  restart needed. Redirect URI: `<LIMDM_PUBLIC_URL>/auth/callback`.
* **Require multi factor authentication (amr claim of the id token).** An OIDC sign in is
  refused unless the `amr` claim names `mfa` (or `mca`), or two methods one of which is a
  second factor (`otp`, `hwk`, `swk`, `sms`, `tel`, `sc`, `pop`, `fpt`, `face`, `iris`,
  `retina`, `vbm`). With **Accepted acr values** (up to 10, separated by spaces) the `acr`
  claim must be one of them instead, and the sign in request asks for them (`acr_values`).
  Refused sign ins are audited as `login.denied`. Google sends neither claim: enforce two
  step verification in the Workspace admin console, or use acr values your provider sets.
* **Console roles from groups.** One mapping per line, `group; role; tags`, for example
  `support; helpdesk; berlin,munich`. See [role groups](../console/roles.md#role-groups). At most 100 lines.

## Notifications

* **Notification channels.** Slack, Discord, email (SMTP) or a signed webhook, each
  subscribed to chosen events (none selected: all events); **Send test**, **Switch off**,
  **Delete** ([Notifications](notifications.md)).
* **Compliance webhook.** One `https` URL that receives signed JSON when a device becomes
  non compliant, independent of the channels. Admins see the **Signing key**
  (`X-LiMDM-Signature: sha256=HMAC-SHA256(key, body)`), also used by signed webhook
  channels; rotate it in **Settings, Security, Keys** ([Webhook](../compliance/evidence.md#webhook),
  [Webhook signing secret](key-rotation.md#webhook-signing-secret)).

## Branding

Company name (up to 80 characters, one line) and a PNG logo (16 to 1024 pixels per side, up
to 256 KiB, square works best; **Remove logo**). Shown in the console, on the sign in page and
in the desktop helper's dialogs and notifications on devices. Only PNG is accepted because an
SVG served from the console's origin could carry script. With multi tenancy each tenant can
have its own name, logo and accent color, this one is the fallback ([Branding](../concepts/tenants.md#branding)).

## Data retention

One period in days per data type: audit log (default 3 years, 0 keeps everything), device
events, compliance history, finished commands, script results, diagnostics bundles, remote
shell transcripts, device metrics and the notification log. Each has bounds that keep
security evidence and a hint on the legal reasoning. Defaults, bounds and the reasoning:
[Data retention](retention.md).

## Operations

Runtime behavior of every instance, applied within seconds without a restart (an instance
that missed the change notification loads it on reconnect):

* Log level (`debug`, `info`, `warn`, `error`), the access log (one line per request), and
  which admin API reads are audited (`off`, `sensitive`, `all`).
* Load limits per instance: agent package downloads and check ins processed at once. After a
  change, requests already running finish under the old limit.
* PROXY protocol sources of the agent listener: the load balancers that send a PROXY v2
  header; empty turns the PROXY protocol off. Applies to new connections.
* Syslog target (`udp://`, `tcp://` or `tcp+tls://host:port`, empty: off) and the CA
  certificate (PEM) of a private collector. Forwarding reconnects to a new target and
  continues where it stopped.

The environment variables of the same name are only the values until the first save here.

## Enrollment

Limits and defaults of new enrollment tokens: maximum uses (1 to 500) and days (1 to 30),
default uses and days (1 and 1, within the limits), and **Require TPM bound key** for every
tenant (a tenant can also require it on its own). Section `enrollment` of
`PATCH /api/v1/settings/{section}` with `max_uses`, `max_days`, `default_uses`,
`default_days`, `require_tpm`. Every token use is audited
([TPM bound device key](../installation/agent/enrollment.md#tpm-bound-device-key)). The domain of EAP-TLS device certificates is
under **Network** (`network_cert_domain`, [Network profiles and device certificates](../security/network.md)).

## CVE data

Daily import of the security data on the leading instance, per feed on or off (each off
by default, they download from third parties) with its URL (empty: the public one; https
only): Debian Security Tracker, Ubuntu OSV export, Arch Security Tracker (`issues/all.json`),
Alpine secdb (base address). One download limit per feed in MB (1024 when empty, at most
4096). Section `cve_feeds` of `PATCH /api/v1/settings/{section}` with `debian`, `ubuntu`,
`arch`, `alpine`, `debian_url`, `ubuntu_url`, `arch_url`, `alpine_url`, `max_mb`. Details in
[CVE data for Debian, Ubuntu, Arch and Alpine](../patching/cve-data.md#cve-data-for-debian-ubuntu-arch-and-alpine).

## Backup

Targets (local directory, S3 with Object Lock, Backblaze B2, SFTP, WebDAV) with a connection test,
the age recipients, the time zone, schedules (every N hours, weekdays at times, monthly,
cron) with their own targets and retention, and the history of runs with size, checksum verification
and restore test. **Back up now** starts a run. Only global administrators see the tab;
restores run on the command line ([Backup](backup/index.md)).
