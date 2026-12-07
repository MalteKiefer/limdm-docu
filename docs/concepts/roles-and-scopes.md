---
title: "Roles and device scopes"
description: "The console roles admin, helpdesk and auditor and how device scopes limit them."
sidebar_position: 7
---

# Roles and device scopes

Console roles are `admin`, `helpdesk`, `auditor` and `software` ([Console users and roles](../console/roles.md#console-users-and-roles)).
Role, scope and tenant are read from the database on every request, so a change or removal
takes effect immediately. Open event streams check the permissions of their session or API
token before every poll (every 3 seconds) and end as soon as the role, tenant, device scope
or token changes, is revoked or expires; the browser reconnects with the new permissions.
Open remote shells end when their session is signed out, revoked or loses its role, tenant
or scope.

* **Admin:** everything, never scoped.
* **Helpdesk:** reads and runs the device commands sync, update, reboot, shutdown, lock,
  unlock, message, user password, user lock and unlock, and log collection; remote shells
  only with the helpdesk switch of the remote shell setting, never as root or a privileged
  account (**Allow root** applies to admins only), and it sees only its own remote shell
  commands. No wipe, lost mode, scripts, audit log, exports or administration pages.
* **Software manager** (`software`, since 0.49.0): reads, and manages catalogs, apps,
  uploads, hooks, variables and secret variables of its tenant; approves software requests of
  others, never its own. No device commands, scripts, audit log, users or settings
  ([Software manager](../console/roles.md#software-manager)).
* **Auditor:** reads, including the audit log and exports; changes nothing. Webhook and CVE
  feed URLs are shown without their secrets, as in the audit log.

Helpdesk and auditor accounts and API tokens can be limited to device tags or directory
groups (of the device's primary user). Roles can also come from directory groups or the
OIDC `groups` claim (**Settings**, **Sign in and SSO**, **Console roles from groups**; explicit console
users win). One condition (`scopeCond`) builds the device filter for every listing, device
page, command, export, compliance history, recovery key, remote shell and admin API path;
a device outside the scope is not found (deny by default).

Device scoped accounts and tokens (scope tags or groups, also an admin token with scope
tags) never read or change fleet wide configuration: blueprints, the library and its
templates, previews, version histories, rollbacks and pilots, the compliance policy catalog
and uploaded packages answer 403. Since 0.49.1 this includes `GET /api/v1/library-items`,
`/library-items/{id}`, `/blueprints` and `/blueprints/{id}`, and the global search lists no
library items and blueprints for them. They see the CVE feed state, catalog apps, audit status,
risk exceptions and the evidence bundle only for their own devices and tenant, and no log
alert counts.

A scheduled report file goes only to someone who still sees everything it was made from.
Each run records its tenant and, for an owner with a device scope, the devices it covered;
the export is capped at that list, and a scoped owner downloads a run only while it still
sees every one of those devices. Runs from before 0.41.1, whose scope is unknown, are
available to global accounts without a device scope only.
