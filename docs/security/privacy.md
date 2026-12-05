---
title: "Privacy"
description: "What the agent reports, what is redacted and which data collection is opt in."
sidebar_position: 11
---

# Privacy

* **Diagnostics.** Log bundles (the **Collect logs** command) are redacted on the device
  before they leave it, capped at 512 KiB, kept for the newest 10 per device and only
  downloadable by admins and the helpdesk; each download is audited. Redaction masks
  private keys, `key=value` pairs with secret names (password, token, secret, API key,
  preshared key, cookie and others), `Authorization` and `Proxy-Authorization` values,
  bearer, basic and token credentials, user info and token query parameters in URLs
  (`key`, `sig`, `code`, `access_token`, signed URL parameters), JWTs, GitHub, GitLab,
  Slack, AWS and `sk-` keys, recovery keys, and the user fields of failed logins (pam_unix
  `user=`, `ruser=`, `logname=`, sshd `invalid user`, `Failed password for`, `login`
  `FOR '...'`, sudo `password for [...]`), because users often type their password into
  the user name field. Redaction is pattern based: review a bundle before passing it on
  outside IT.

* By default the agent reports everything, including IP addresses, DNS, routes and logged
  in users. `com.limdm.privacy` switches items off per blueprint.
* The server records the public address of every check in (the agent port is never behind
  a proxy). Looking up its location (country, region, city, provider) is opt in: off by
  default, turned on in **Settings, Security, Privacy**. Then the server asks
  `LIMDM_GEOIP_URL`, default `https://ipwho.is/`, a third party possibly outside the EU.
  Only the address is sent, and only when it changed. `LIMDM_GEOIP_URL=off` disables the
  lookup regardless of the setting; the address is still shown. Devices
  with `network_info: false` get neither: the server stores no public address or location
  for them and deletes what was stored.
* Notification channels and the compliance webhook never reach loopback, link local or
  metadata addresses; private networks only from global channels with the setting for it,
  never from tenant channels ([Delivery](../operations/notifications.md#delivery)). Tenant
  channels sign with their own secret.
* Outbound connections: the server talks to the configured OIDC provider, the Google
  Directory API (if configured), the compliance webhook and notification channels (if
  configured: Slack, Discord, webhook URLs, SMTP servers), the syslog target
  (`LIMDM_SYSLOG`), GitHub for agent releases, Flathub for the app catalog and the location
  service (only when geolocation is on). Flathub gets the search terms of admins and users,
  the Flatpak IDs of catalog apps and of the apps users request, and the server's address,
  never a user or device name. There is no switch to turn the Flathub calls off; block them
  at the firewall if needed ([Outbound](../installation/index.md)). Devices talk to the
  LiMDM server, the identity provider during desktop login, their package repositories and
  the osquery repository. `/install.sh` downloads from GitHub and verifies the release
  signature before it installs.
