---
title: "Directory sync"
description: "Connect the console to SCIM or Google Workspace to sync people and groups."
sidebar_position: 4
---

# Directory sync
## Directory

**Directory** (its own page, not a Settings tab) connects people and groups:

* **SCIM 2.0** at `<LIMDM_PUBLIC_URL>/scim/v2` (filters: `attribute eq "value"` only, others
  are answered with 400 `invalidFilter`; no ETags) with a bearer token created on the page
  (Okta, Microsoft Entra ID, authentik, JumpCloud). Limit it to the provider's addresses
  with **Settings**, **General**, **SCIM allowed networks**. SCIM groups never make anyone a
  console administrator ([role groups](roles.md#role-groups)).
* **Google Workspace:** a service account with domain wide delegation for the scopes
  `admin.directory.user.readonly`, `admin.directory.group.readonly` and
  `admin.directory.group.member.readonly`, plus an admin email to impersonate. The service
  account key is stored encrypted. Synced hourly and on demand.
* **Groups** select blueprints with a priority; **People** lists the synced users.

How groups select blueprints and what deactivation does: [Directory](../concepts/directory.md).
