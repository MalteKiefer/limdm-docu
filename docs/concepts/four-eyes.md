---
title: "Four eyes approval"
description: "Make a second administrator approve sensitive changes and commands."
sidebar_position: 8
---

# Four eyes approval

**Settings**, **Security**, **Four eyes approval** makes a second administrator approve:
wipe, lost mode, scripts, package downgrades, role changes of console users, every change to an administrator
account (adding one, disabling or enabling one, resetting a local administrator's
credentials), admin API tokens, risk exceptions (the approving admin is recorded as their
approver), and optionally recovery key views, remote shell sessions and shutting down or
restarting containers and VMs ([Containers and VMs](../console/workloads.md)).
It also covers the declarations that act like a script, so one administrator cannot reach
root on devices without a second one:

* saving or rolling back a library item (console and admin API) of the types
  `com.limdm.scripts`, `com.limdm.sudo`, `com.limdm.localusers`, `com.limdm.repositories`,
  `com.limdm.login` (desktop login and its PAM setup), `com.limdm.ssh`, `com.limdm.polkit`,
  `com.limdm.certificates` (system trust anchors), `com.limdm.artifacts` (installs uploaded
  packages as root; the upload itself needs its own approval), and `com.limdm.files` when a path needs
  `allow_scripts` on the device (outside `/etc/motd`, `/etc/issue`, `/etc/issue.net`,
  `/etc/motd.d/`, `/srv/`, `/etc/opt/`, `/var/opt/`). Other types (packages from the
  configured repositories, firewall, updates, compliance and so on) are saved directly;
* catalog apps that are required or bring a vendor package repository (an icon uploaded
  with the request is not kept; Flathub icons are fetched again);
* console administrators from group mappings: while the setting is on, a mapping of a
  directory group or OIDC `groups` claim to `admin` is ignored, the person gets the strongest
  other mapped role or none, and accounts from groups do not count as administrators. Add
  administrators explicitly, which needs an approval.

The item, app or token is validated when requested and signed or created when approved, in
the name of the requester. A new admin API token is shown once to the approving admin, who
hands it over. Assigning an approved item to a blueprint needs no further approval. New local
administrator credentials after an approved add or reset are shown once to the approving
admin, who hands them over, so the requester never holds a second administrator account. A
remote shell approval names the local user: an approval for one account never opens a shell
as another. The action is stored as a request under **Approvals** (with an optional reason;
for recovery keys the reason or ticket reference is required) and announced as
`approval.request`. Another admin approves or rejects it; the requester can never decide
their own request, also not through an API token they created. An approved command or role change runs at once, in the name of the
requester, with the approval number and the approver in its audit entry. An approved
recovery key view or remote shell opens for the requester once, within one hour. Requests nobody decides
expire after 24 hours. Request, approval, rejection, expiry and use are audited. Bulk
scripts create one request per device; commands from the admin API create a request too
and answer `202` with its ID ([Commands](../api/endpoints.md#commands)).

The setting can only be switched on with at least two active administrators (with one,
nobody could approve), and while it is on the second to last admin cannot be demoted or
disabled. The recovery key and remote shell options require the main switch. With the
setting off everything runs directly as before. Roles derived from directory groups follow
the directory, except that they never grant the admin role while the setting is on. While it is on, the approver of a
[risk exception](../compliance/policy.md#risk-exceptions) must be someone other than the admin who
records it. With several tenants a request belongs to the requester's tenant (for a global
administrator: the tenant of the device or user concerned) and is decided there.
