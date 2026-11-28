---
title: "Roles and device scopes"
description: "The console roles admin, helpdesk and auditor and how device scopes limit them."
sidebar_position: 7
---

# Roles and device scopes

Console roles are `admin`, `helpdesk` and `auditor` ([Console users and roles](../console/roles.md#console-users-and-roles)).
Role, scope and tenant are read from the database on every request, so a change or removal
takes effect immediately.

* **Admin:** everything, never scoped.
* **Helpdesk:** reads and runs the device commands sync, update, reboot, shutdown, lock,
  unlock, message, user password, user lock and unlock, and log collection; remote shells
  only with the helpdesk switch of the remote shell setting. No wipe, lost mode, scripts,
  audit log, exports or administration pages.
* **Auditor:** reads, including the audit log and exports; changes nothing.

Helpdesk and auditor accounts and API tokens can be limited to device tags or directory
groups (of the device's primary user). Roles can also come from directory groups or the
OIDC `groups` claim (**Settings**, **SSO**, **Console roles from groups**; explicit console
users win). One condition (`scopeCond`) builds the device filter for every listing, device
page, command, export, compliance history, recovery key, remote shell and admin API path;
a device outside the scope is not found (deny by default).
