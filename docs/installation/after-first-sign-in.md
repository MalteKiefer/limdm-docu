---
title: "After the first sign in"
description: "What to set up in the console right after the first sign in."
sidebar_position: 3
---

# After the first sign in

1. **Settings:** configure OIDC (for example Google Workspace) under SSO, branding (company
   name and logo), the stale threshold, notification channels and the compliance webhook,
   and under Security the password policy, four eyes approval and the privacy opt ins. See
   [Console settings](../operations/settings.md).
2. **Users:** add console users with their role and scope, or map directory groups to
   roles ([Console users and roles](../console/roles.md#console-users-and-roles)).
3. **Library and Blueprints:** the `default` blueprint already contains a CIS Level 1
   baseline. See [Concepts](../concepts/index.md).
4. **Enrollment:** create a token and roll out the agent ([Agent installation](agent/index.md)).

Once an OIDC administrator exists you can disable local login in the settings; keep one
local account disabled but present as break glass access.
