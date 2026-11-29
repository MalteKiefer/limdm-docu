---
title: "Profile and passwords"
description: "Your profile, password changes and the password policy."
sidebar_position: 3
---

# Profile and passwords
## Profile

Every user opens the profile by clicking their name in the sidebar:

* **Language:** English or German, stored in the browser. Without a choice the browser's
  `Accept-Language` decides.
* **Local accounts only:**
  * change the password (current password required, 12 to 256 characters, and the
    password policy),
  * move TOTP to a new authenticator app: a QR code is shown, the new secret takes effect
    only after a code from the new app was entered,
  * recovery codes: ten one time codes, usable instead of a TOTP code at sign in. They are
    shown once and stored as SHA-256 hashes; the profile shows how many are left.
    Generating new codes invalidates the old ones.

Password checks in the profile count towards the same lockout as the sign in (5 failures within
a day from one client network lock it there for 15 minutes). OIDC accounts are managed by the identity provider.

## Password policy

**Settings, Security, Password policy** sets the rules for passwords chosen in the console:
initial and reset passwords of local accounts on devices, and the passwords of local
console accounts. The minimum length is 12 to 128 characters (default 12); uppercase,
lowercase, digit and special character can be required, and the user name can be ruled out.
Generated passwords (new local console accounts, resets) are random and not affected.
Passwords people set on their devices follow the compliance check `accounts.pwquality`.
