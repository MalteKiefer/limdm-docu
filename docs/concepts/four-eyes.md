---
title: "Four eyes approval"
description: "Make a second administrator approve sensitive changes and commands."
sidebar_position: 8
---

# Four eyes approval

**Settings**, **Security**, **Four eyes approval** makes a second administrator approve
what one administrator could otherwise use to take over devices, accounts or the approval
itself. With the setting off everything runs directly.

## What waits for approval

* **Commands:** wipe, lost mode, scripts, package downgrades and the removal of firewall
  rules (`firewall_remove_rule`), also as bulk actions and through the admin API. Retiring a
  device (single or bulk) becomes a request too. Optional: recovery key views, remote shell
  sessions, and stopping or restarting containers and VMs
  ([Containers and VMs](../console/workloads.md)).
* **Library items that act like a script:** saving or rolling back (console and admin API)
  an item of the types `com.limdm.scripts`, `com.limdm.sudo`, `com.limdm.localusers`,
  `com.limdm.repositories`, `com.limdm.login` (desktop login and its PAM setup),
  `com.limdm.ssh`, `com.limdm.polkit`, `com.limdm.certificates` (system trust anchors) and
  `com.limdm.artifacts` (installs uploaded packages as root). Some types only in part:
  `com.limdm.files` when a path needs `allow_scripts` on the device (everything except
  `/etc/motd`, `/etc/issue`, `/etc/issue.net` and `/etc/motd.d/`), `com.limdm.logging` with
  custom log roots, `com.limdm.firewall` with a remove list, and `com.limdm.customchecks`
  with an osquery query. Other types (packages from the configured repositories, updates,
  compliance and so on) are saved directly. Assigning an approved item to a blueprint needs
  no further approval.
* **Uploaded packages:** an upload becomes installable only after approval.
* **Root risk apps** (since 0.49.0): an app with an uploaded package, a custom install script
  or any hook always waits for a second admin, **also with four eyes off**. The request holds
  the app, all its catalog entries and the SHA-256 of the signed app, which is checked again
  when it is applied; any change opens a new request, and so does adding the app to a catalog
  (`catalog.assign`) in every mode. In a tenant with a single admin a global admin decides,
  unless a global admin accepted the [single admin risk](tenants.md#single-admin-risk) for it
  ([Root risk apps](../console/software/add-software.md#root-risk-apps)).
* **Software catalogs:** saving an app that brings a vendor package repository or that a
  catalog holds as required (`catalog.save`); saving a catalog that adds an app as required
  or raises one to required, adds an app with a vendor repository, or changes its targets or
  sharing while it holds such an app (`catalog.assign`). The same applies to **Approve for
  everyone**, approving a request into a catalog and adding from Flathub. A catalog request fails when the catalog changed after it was filed
  ([Catalogs](../console/software/catalogs.md#four-eyes)).
* **Accounts and tokens:** adding an administrator, every change of an administrator account
  and every role change, resetting a local administrator's credentials, and admin API
  tokens.
* **Risk exceptions:** the approving admin is recorded as their approver.
* **Settings that weaken four eyes** (`settings.save`, decided by global admins only; the
  settings `PATCH` answers `202`): turning four eyes or one of its options off, changing the
  SSO issuer, client ID, client secret, allowed domain or role groups, enabling local login,
  switching off `require_mfa` and changing `mfa_acr`. The audit entry of such a request names
  the settings section and what it weakens, not the whole settings document.
* **Backup recipients and targets** (`backup.config`, decided by global admins only; the
  save answers `202`): a new recipient, a new target, or a change of where or how a target
  writes (endpoint, bucket, prefix, directory, host, user, keys, Object Lock and the other
  target fields). The inbox lists the changes; the API shows only `what` and `changes`, the stored
  configuration with its sealed secrets stays on the server. An approval is refused when the backup configuration changed after the
  request. Every enabled global channel gets the notice, whatever events it chose
  ([Changes to recipients and targets](../operations/backup/index.md#changes-to-recipients-and-targets)).
* **Administrators from group mappings:** while the setting is on, a mapping of a directory
  group or OIDC `groups` claim to `admin` is ignored, the person gets the strongest other
  mapped role or none, and accounts from groups do not count as administrators. Add
  administrators explicitly, which needs an approval.

## How a request is decided

The action is stored as a request under **Approvals** (with an optional reason; for recovery
keys the reason or ticket reference is required; reasons up to 500 characters) and announced
as `approval.request`. The item, app or token is validated when requested and signed or
created when approved, in the name of the requester. An approved command or role change runs
at once, with the approval number and the approver in its audit entry. An approved recovery
key view or remote shell opens for the requester once, within one hour; a remote shell
approval names the local user and never opens a shell as another account. Requests nobody
decides expire after 24 hours. Request, approval, rejection, expiry and use are audited.
Bulk scripts create one request per device; commands from the admin API create a request too
and answer `202` with its ID ([Commands](../api/endpoints.md#commands)).

Before an approval runs, the server checks again:

* **Nobody decides their own request**, also not through an identity they hold. Each side is
  traced to every person behind it: an API token to its creator (a token made by a token to
  that one's creator, and so on), and to whoever received the secret of a token or the
  credentials of a local account (`handed_to`). A new admin API token or new local
  administrator credentials are shown once to the approving admin, who hands them over and is
  recorded as their holder. So neither the requester nor the approver can use a handed over
  identity to decide alone.
* **The requester may still ask for it:** the account is enabled (or the token valid and not
  read only), still has the role the request needs and still sees the device it is about.
  Otherwise the approval is refused.
* **Nothing changed in between:** an approved settings or account change made against an
  older state is refused instead of undoing the changes saved since (for example a disabled
  account enabled again).
* **Software managers** decide only `catalog.*` and `software.*` requests of another person
  in their tenant, never their own and never other actions
  ([Software manager](../console/roles.md#software-manager)).
* **Scope limited tokens** (API tokens with `scopes`) cannot approve requests for accounts or
  tokens (`user.add`, `user.update`, `user.reset`, `token.add`).

## Tenants

A request belongs to the tenant the requester works in: a tenant account's tenant, or the
tenant a global administrator views; in the all tenants view the tenant of the device or
account concerned. Requests for catalogs and apps belong to their tenant, those of the
Default tenant to no tenant. Requests that act for the whole installation (settings,
global accounts and tokens, library items of the all tenants view) belong to no tenant:
tenant accounts cannot read them, and they are decided in the all tenants view only. An
approval is refused when its content names another tenant than the one it was filed in.
Settings payloads in the approval list are reduced for callers without the admin scope. See
[Tenants](tenants.md#audit-notifications-approvals).

## Switching it on and off

Four eyes needs at least two active global administrators (accounts without a tenant, not
derived from a directory group): with one, nobody could approve. While it is on, the last two
administrators cannot be demoted or disabled. The recovery key, remote shell and workload
options require the main switch. Switching four eyes or an option off is itself a request
another global administrator approves. While it is on, the approver of a
[risk exception](../compliance/policy.md#risk-exceptions) must be someone other than the admin
who records it.
