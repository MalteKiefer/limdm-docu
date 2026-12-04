---
title: "Directory sync"
description: "Connect the console to SCIM or Google Workspace to sync people and groups."
sidebar_position: 4
---

# Directory sync
## Directory

**Settings, Directory** (group Fleet, global accounts only) connects people and groups:

* **SCIM 2.0** at `<LIMDM_PUBLIC_URL>/scim/v2` (filters: `attribute eq "value"` only, others
  are answered with 400 `invalidFilter`; no ETags) with a bearer token created in the section
  (**Create token**, **Renew token**: the previous token stops working at once). Providers:
  Okta, Microsoft Entra ID, authentik, JumpCloud. Limit it to the provider's addresses
  with **Settings**, **Console access**, **SCIM allowed networks**. SCIM groups never make anyone a
  console administrator ([role groups](roles.md#role-groups)). A `PUT` without `active` does
  not reactivate a user, attributes named with the core User URN work in `PATCH`, and emails
  must be plain addresses.
* **Google Workspace:** Google cannot push SCIM to custom apps, so LiMDM syncs hourly and
  with **Sync now**, using a service account with domain wide delegation for the scopes
  `admin.directory.user.readonly`, `admin.directory.group.readonly` and
  `admin.directory.group.member.readonly`, plus the email of a Workspace administrator to
  impersonate. The service account key is stored encrypted.
* **Groups** select blueprints with a priority (the lowest wins; a blueprint set on the
  device comes first); **People** lists the synced users with department and source. The
  mappings from groups to console roles are in **Settings, Sign in and SSO**.

A person deactivated or deleted in the directory is signed out of the console at once and
keeps no role from the group claim. With tenants, group derived helpdesk and auditor
accounts belong to the default tenant; a failed directory lookup never widens their view.

How groups select blueprints and what deactivation does: [Directory](../concepts/directory.md).
