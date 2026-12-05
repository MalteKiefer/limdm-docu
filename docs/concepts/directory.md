---
title: "Directory"
description: "People and groups from SCIM 2.0 or Google Workspace and how they relate to devices."
sidebar_position: 4
---

# Directory

People and groups come from SCIM 2.0 or Google Workspace ([Directory](../console/directory.md#directory)).

* A device's **primary user** links it to a person; their groups and department become
  rule facts, and group assignments select the blueprint.
* **Desktop users** are listed per device (user name, mail address, admin flag). The agent creates
  these accounts and manages admin group membership ([Desktop login (PAM)](../installation/desktop-login.md)).
* A person deactivated in the directory is removed from the account list of every device
  at its next check in; the agent then locks the account (home directory kept). Accounts
  without a directory entry are not affected.
* Directory groups can grant console roles and limit helpdesk and auditor accounts to the
  devices of their members ([Roles and permissions](../console/roles.md#roles-and-permissions)).
* Directory groups can be targets of [software catalogs](../console/software/catalogs.md#tenants-and-shared-catalogs).
  A tenant admin sees and targets the groups with an active member bound to a desktop user
  of the tenant's devices. Tenant admins edit those user lists themselves, so adding an
  address there shows that person's group memberships to the tenant admin.
