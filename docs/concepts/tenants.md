---
title: "Tenants"
description: "Serve several companies from one server with tenant accounts, shared items and branding."
sidebar_position: 6
---

# Tenants

One LiMDM server can serve several companies: an MSP with its customers, or a group of
companies. Each company is a **tenant** (Mandant). A tenant's admins, helpdesk and auditors
see only its devices and configuration. The agent is unchanged; a device belongs to the
tenant of the enrollment token it enrolled with.

Tenants separate access, not storage: all tenants share one database, one CA and one backup.
A backup and a restore always cover every tenant ([Limits](#limits)).

Multi tenancy is off by default. A single company install sees no change: all data belongs
to the tenant **Default**, and every existing console user is a global administrator.

## Turning it on

Set `LIMDM_MULTI_TENANT=true` in the server environment and restart
([Server](../operations/environment.md#server)). Global administrators then get
**Tenants** in the navigation and a tenant switcher at the bottom of the side bar. The
variable only shows these pages: the isolation below applies at all times, also when the
variable is switched off again later.

## Model

* **Tenant 1, Default**, owns everything from before tenants existed and the objects global
  administrators create in the global view. It cannot be disabled.
* **Owned by one tenant**: devices, enrollment tokens, library items, blueprints, software
  catalogs and catalog apps, risk exceptions, approvals, network certificates, device
  events, compliance history and the tags on its devices. Catalogs and apps of the Default
  tenant can be shared with every tenant ([Catalogs](../console/software/catalogs.md#tenants-and-shared-catalogs)).
* **Tenant or global**: console users (OIDC and local), API tokens and notification
  channels. A NULL tenant means global.
* **Global only**: server settings (listeners, OIDC, password policy, four eyes, retention,
  remote shell, privacy), the CA and signing keys, the directory (SCIM, Google Workspace,
  role mappings), Flatpak remotes and the store settings, agent releases, the network CA
  and its CRL, the Prometheus metrics, and backups with their history and audit entries.

## Global administrators (super admins)

A console user without a tenant is global. Accounts from `LIMDM_ADMINS`, `LIMDM_AUDITORS`
and `limdm-server local-admin` are global, and so are administrators from directory group
mappings. With multi tenancy on, helpdesk and auditor accounts from group mappings belong to
the Default tenant, also when an account created as admin later drops to a lower role: a
global helpdesk or auditor would see every tenant.

* **Tenants** (`/app/settings?s=tenants`): create tenants, open one to rename, disable or brand it, and
  choose the **shared objects** (below).
* **Tenant switcher**: "All tenants (global)" shows every tenant; choosing a tenant narrows
  every page to it. The choice lives in the signed session cookie and is checked on every
  request. Objects created in a tenant belong to it, objects created in the global view
  belong to Default. Users and API tokens created in a tenant belong to it, created in the
  global view they are global. The console's CSRF token is bound to the view: switching the
  tenant reloads every other open tab, and a tab still showing another view gets 403 and
  reloads.
* **Tenant shown everywhere**: super admins see the tenant of devices (list, header, search
  and destructive dialogs), approvals, API tokens and risk exceptions. The current tenant
  stays visible with a collapsed sidebar and on small screens. Forms that need a tenant
  (a risk exception, for example) ask to pick one in the all tenants view; other forms name
  where the object lands.
* **Global audit view**: the audit log in the global view shows every entry.

To set up a customer: create the tenant, switch to it, add its first admin under **Users**,
create an enrollment token under **Enrollment** and roll out the agent with it.

## Tenant accounts

A tenant admin works like an admin of a single company install, limited to the tenant:
devices, commands, remote shell, compliance and its history, risk exceptions, blueprints,
library items, enrollment tokens, users, approvals, audit log and exports, API tokens,
notification channels (the only tab of **Settings** they see), network certificates of
their devices, **Company** for the branding, and under **Software** the catalogs, apps and
requests of the tenant ([Catalogs](../console/software/catalogs.md#tenants-and-shared-catalogs)). Helpdesk and auditor accounts of a tenant
can be limited further with device scopes ([Console users and roles](../console/roles.md#console-users-and-roles)).
A tenant admin works only on what belongs to the tenant: shared items and blueprints of
Default are readable, never writable.

Every other page answers 403: Directory, Agents, Flatpak remotes and store settings, the other settings tabs
(including the **Keys** card), the network CRL and its token, Tenants, **Verify whole
chain** on the audit log (the chain is global), and pages added later until they are made
tenant aware.
Objects of other tenants answer 404, whether addressed in the console, in an export or in
the admin API.

## Shared library items and blueprints

On **Tenants**, **Shared objects**, global administrators mark library items and blueprints
of the Default tenant as shared. Every tenant can read them and use them in its own
blueprints (a shared blueprint as parent, a shared item in an assignment), but cannot change
or delete them. There is one `default` blueprint for the whole installation: it belongs to
Default, applies to every device of every tenant without another blueprint, and is shared
(the server shares it again at every start, even if it was unchecked).

A blueprint can only reference items the tenant can see, and a parent of its own tenant or a
shared blueprint of Default; saving any other reference is refused. When a device's
declarations are resolved, only library items of the device's tenant and of Default are
loaded, so a reference across tenants never delivers another tenant's item.

**Installation wide configuration is changed in the all tenants view only.** Accounts and
tokens of the Default tenant, and super admins viewing Default, cannot change, roll back,
pilot, rename or delete the `default` blueprint, shared blueprints, their parents, shared
items or items those blueprints name, because every tenant's devices receive them. The
server answers "only the all tenants view changes what other tenants receive".

* A shared blueprint that other tenants still use (devices, enrollment tokens, child
  blueprints, pilots) cannot be unshared or deleted (409); `default` always stays shared.
  Unsharing an item that blueprints of other tenants still name is refused with 409 too, and
  deleting a library item checks its use in every tenant.
* A pilot copy is created in the original blueprint's tenant with its shared flag and
  reaches only devices allowed to use it.
* Firewall rule merges, upload deletes, version histories and group assignments stay within
  the tenant. Tenants see versions of a shared item or blueprint only from the time it was
  shared.

## Branding

**Company** (tenant admins) or the tenant's page (global administrators) sets the company
name, the logo (PNG) and an accent color. They are shown in the console of the tenant and
sent to the desktop helper on its devices. Empty fields fall back to the global branding of
**Settings**, **Branding**.

## Disabling a tenant

A disabled tenant's users and API tokens can no longer sign in and its enrollment tokens
stop working. Its devices keep checking in and keep their configuration; enable the tenant
again to manage them. Deleting a tenant is not supported: retire and delete its devices,
then disable it.

## Audit, notifications, approvals

* Audit entries carry the tenant they belong to: the tenant the request acts for, else the
  tenant of the device the entry is about, else none (a global entry). The chain stays one
  global chain; the tenant is hashed as a fifth field when set, so entries from before
  tenants keep their hashes and moving an entry to another tenant breaks verification.
  Tenant admins see their tenant's entries; global entries only global administrators.
  Entries land in the tenant of the object or account they are about, also when a global
  administrator acts: library, blueprints, pilots, uploads, approvals, exceptions,
  enrollment tokens, channels, alerts, accounts, tokens, tenant edits and switches, sign ins
  of tenant accounts and failed token sign ins. Syslog forwarding adds the tenant as SD
  parameter `tenant`.
* Device events reach the notification channels of the device's tenant and all global
  channels. Approval requests reach the channels of the request's tenant and the global
  ones, role change notices the account's tenant. Events of the whole installation (a broken
  audit chain, key rotations) reach global channels only.
* Four eyes requests belong to the tenant the requester works in (a global administrator's
  current view; in the all tenants view the tenant of the target device or account). They
  are decided by an admin of that tenant or a global administrator. Requests that act for
  the whole installation (settings, global accounts and tokens, catalogs and apps of the
  Default tenant) belong to no
  tenant and are decided in the all tenants view only
  ([Four eyes approval](four-eyes.md#tenants)).
* Saved views, report schedule channels and notification channel names are separated per
  tenant (channel names are unique per tenant). Role change notices go to the account's
  tenant. Inbox warning mutes are kept per account and tenant.
* A risk exception belongs to one tenant: adding one in the all tenants view asks to pick a
  tenant. `exceptions.csv` has a `tenant_id` column. Global CVE risk acceptances are shown to
  tenants as such and cannot be reopened there.
* Network certificates name the device's tenant (`OU=tenant-<id>` and the URI SAN
  `urn:limdm:tenant:<id>`), so a RADIUS server can require its own tenant. There is one
  network CA for all tenants.
* The automatic block of an agent release needs install failures from at least two tenants
  when tenants are on.
* With the [WireGuard transport](../wireguard/index.md), `LIMDM_WG_TENANT_QUOTA` limits the
  tunnel addresses one tenant may hold ([Pool and limits](../wireguard/server.md#pool-and-limits)).

Library item and blueprint names are unique per tenant: two tenants can each have an item
called `firewall`, and a name another tenant uses is neither refused nor revealed. The name
`default` belongs to the Default tenant's baseline blueprint and is refused in other tenants.

## Single admin risk

[Root risk apps](../console/software/add-software.md#root-risk-apps) (uploads, custom
scripts, hooks) always need a second admin. A tenant with only one admin then waits for a
global admin. When that is not workable, a **global admin** can accept the single admin risk
for the tenant: **Tenants**, the tenant, **Accept single admin risk** (API `GET` and
`PUT /api/v1/tenants/{id}/single-admin-risk`).

* Off by default. Only global admins switch it, never tenant admins or software managers;
  switching it on needs a reason. The Default tenant can use it too, set from the global view.
* The change is audited as `tenant.single_admin_risk` with the reason and the old and new
  state. The tenant page shows who set it and when.
* Effect: a root risk change by an **admin of that tenant** applies without a second admin,
  whether four eyes is on or off. Every such apply is audited as `catalog.single_admin_apply`
  with the SHA-256 of the signed app and the reason, and included in the
  [evidence export](../compliance/evidence.md) like approvals.
* Not covered: changes by a [software manager](../console/roles.md#software-manager) still
  need an admin or another software manager.
* The software pages of the tenant show a yellow banner ("Software with scripts is approved
  without a second admin (risk accepted by X on Y)"), and the review step of
  [Add software](../console/software/add-software.md) says "Applied right away (single admin
  risk accepted)".

This deviates from separation of duties (ISO 27001 A.5.3) for that tenant on purpose; the
compliance report lists the tenants that accepted it.

## Limits

* Version history: restoring a deleted library item or blueprint is available in the all
  tenants view only. Versions remember tenant and sharing, so the restored object returns to
  its tenant while that tenant exists; versions saved before 0.27.0 carry no tenant and
  restore into Default.
* A CA per tenant (device CA or network CA) is not supported.
* Backup and restore cover the whole installation: one archive holds every tenant, a restore
  takes every tenant back to the archive, and there is no export, restore or deletion of a
  single tenant. Data of a removed tenant stays in the archives until they expire by their
  retention (with Object Lock not before the lock ends) ([Backup, Tenants](../operations/backup/index.md#tenants)).
* Directory, SSO, Flatpak remotes and the store settings are per installation. App IDs are
  unique across tenants, so an ID in use by another tenant is refused (409). Directory group role
  mappings create global accounts. A directory group assigned to a blueprint applies only to
  devices of that blueprint's tenant (or to all, for a shared blueprint of Default); devices
  of other tenants fall through to their default blueprint.

## Tenant isolation

With several tenants ([Tenants](tenants.md)) isolation is deny by default on two levels.
A session or API token bound to a tenant reaches only the console routes on an explicit
list (`tenantRoutes` in `tenant.go`); every other route, including routes added later,
answers 403. The listed handlers filter by tenant: devices through the same central filter
as the device scopes (`scopeCond`), so device lists, pages, commands, exports, compliance
history, the remote shell, recovery keys and the admin API share one condition, and every
route with a device ID checks that device before its handler runs. Other tables are
filtered by their tenant column, and the shared save and delete functions of the console
and the API refuse objects of other tenants. Objects of other tenants answer 404.
Blueprints cannot reference another tenant's library items, and declaration resolution
loads only items of the device's tenant and of Default. A test walks every console route as
an admin of one tenant against the data of another.

The tenant of an account is read from the database on every request; the tenant a super
admin switched to is kept in the signed session cookie and checked against the tenants
table. A database error while loading an account's tenant ends the request instead of
falling back to the global view. A disabled tenant ends the sessions and API tokens of its
accounts and stops its enrollment tokens. Metrics, server settings, keys, the directory and the network CRL are
global only.
