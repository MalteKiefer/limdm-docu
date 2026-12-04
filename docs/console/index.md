---
title: "Console"
description: "The web console: its areas, the console app and former addresses."
sidebar_position: 1
---

# Console

The web console runs on the console listener (`LIMDM_PUBLIC_URL`). After sign in the
server opens the console app under `/app/` (`/` leads there). This page names its areas,
the addresses of the former server rendered console and what each role may do.

## Console app

The app has a command palette (Ctrl+K), light and dark design, comfortable and compact
density, six languages (German, English, French, Spanish, Italian, Russian, see
[Languages](../development/i18n.md)), and works down to phone width. It talks only to the admin API
(`/api/v1`) with the session cookie and a CSRF header, so every action has the roles,
scopes, tenant rules, four eyes approval and audit entries of the API
([Console app](../api/endpoints.md#console-app)). The date notation picked in the profile (ISO,
German, British, US) follows the account across devices.

## Areas

| Area | Address | What it holds |
|---|---|---|
| Home | `/app/` | fleet state, what needs attention, first steps |
| Inbox | `/app/inbox` | approvals, software requests of users, warnings, open commands; the bell counts pending approvals and requests, live |
| Devices | `/app/devices` | device list with filters, saved views, exports and bulk actions (also blueprint assignment, retire and delete, confirmed by typing the number of devices; command actions skip retired devices and name how many); device page with every command, the **Network** tab with the WireGuard tunnel (address and last handshake), the remote shell, recovery keys, diagnostics and the **Firewall** tab (rules of the host firewall to adopt, keep or discard, see [Firewall inventory](../security/firewall-inventory.md#inventory)); **Add device** (`/app/devices/enroll`) with the enrollment tokens |
| Compliance | `/app/compliance` | checks, heatmap, history, policies, risk exceptions |
| Configuration | `/app/config` | blueprints, library items, software catalog, uploaded packages, with version history, preview and rollback |
| Updates | `/app/updates` | update rings and waves, open security updates and CVEs, installed package versions; the device page has an **Updates** tab ([Patch management](../patching/index.md)) |
| Activity | `/app/activity` | audit log with filters and chain verification |
| Reports | `/app/reports` | exports and scheduled reports |
| Settings | `/app/settings` | general and branding, console access (allowed and blocked networks), privacy, sign in and SSO, password policy, four eyes approval, remote shell, enrollment limits and TPM requirement, keys, **WireGuard** (hub state, console access peers, [WireGuard transport](../wireguard/index.md)), users and roles, tenants, API tokens, notifications, backup ([Backup](../operations/backup/index.md)), retention, operations, logs, directory, network certificates, agents and updates (with the hold for new agent releases, [Agent updates](../installation/agent/updates.md)), CVE data |
| Profile, Help | `/app/profile`, `/app/help` | password, authenticator app, recovery codes; glossary and roles |

Areas a role cannot use are hidden from its navigation, and the API answers 403
([Roles and permissions](roles.md#roles-and-permissions)). The sidebar shows the server
version under the user name (in the tooltip of the avatar when the sidebar is collapsed). With
tenants, super admins see the current tenant also with a collapsed sidebar and on small
screens ([Tenants](../concepts/tenants.md)).

## Former addresses

The server rendered console of earlier versions is gone. Its page addresses redirect to the
matching page of the app, so bookmarks keep working: for example `/devices/{id}` to
`/app/devices/{id}`, `/library/{id}` to `/app/config/library/{id}`, `/settings/api` to
`/app/settings?s=tokens` and `/audit` to `/app/activity`. Addresses without an obvious
match (`/classic`, `/shell/{sid}`) lead to `/app/`. The map is `classicPaths` in
`internal/server/web.go`. Still served by the server outside `/app/`: the sign in page,
`/install.sh`, the branding logo, catalog and Flathub icons, tenant logos, the network CA and
CRL (`/network/ca.pem`, `/network/crl.pem`) and the remote shell WebSocket.
