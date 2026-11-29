---
title: "Compliance and rollback"
description: "Compliance checks for pending updates, and rolling back packages."
sidebar_position: 5
---

# Compliance and rollback
## Compliance

`updates.security_age` fails when security updates have been pending
longer than `security_max_days` of `com.limdm.updates` (14 days when
unset). The agent remembers since when security updates are pending
without a break. `updates.security` and `updates.auto` stay as before;
`updates.auto` passes when a rule installs OS updates.

## Rollback

Two device commands, admins only:

* `package_hold` keeps a package at its installed version
  (`apt-mark hold`, `dnf versionlock`, `zypper addlock`; dnf4 needs the
  versionlock plugin) or releases it again (`release`). Arch and Alpine
  are not supported. For a hold on many devices use `hold` in
  `com.limdm.updates`.
* `package_downgrade` installs an older version (the given one, or the
  highest available below the installed one) and holds the package
  there, so the next run does not upgrade it again. Debian family
  (`apt-get install --allow-downgrades name=version`) and dnf
  (`dnf downgrade`) only, and only when the older version is still in a
  configured repository. With four eyes approval on it needs a second
  admin, like wipe.
