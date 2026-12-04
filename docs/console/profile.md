---
title: "Profile and passwords"
description: "Your profile, password changes and the password policy."
sidebar_position: 3
---

# Profile and passwords
## Profile

Every user opens the profile by clicking their name in the sidebar:

* **Language:** one of the six console languages ([Languages](../development/i18n.md)),
  stored in the browser and sent to the server as a cookie, so texts the server writes follow
  it. Without a choice the browser's `Accept-Language` decides.
* **Local accounts only:**
  * change the password (current password required, 12 to 256 characters, and the
    password policy),
  * move TOTP to a new authenticator app: needs the current password and a current
    authenticator or recovery code; a QR code is shown, and the new secret takes effect only
    after a code from the new app was entered. A pending new authenticator expires after 10
    minutes,
  * recovery codes: ten one time codes, usable instead of a TOTP code at sign in. Creating
    new ones needs the current password and a current authenticator or recovery code. They
    are shown once and stored as SHA-256 hashes; the profile shows how many are left. New
    codes invalidate the old ones and end the account's other sessions.

Password checks in the profile count towards the same lockout as the sign in (5 failures within
a day from one client network lock it there for 15 minutes). Wrong second factors after a
right password are counted per account across all sources: 10 within a day lock the local
account for 15 minutes everywhere. OIDC accounts are managed by the identity provider.

Idle sessions end after 30 minutes. The live event stream and the console's background
refreshes do not count as activity.

## Password policy

**Settings, Security, Password policy** sets the rules for passwords chosen in the console:
initial and reset passwords of local accounts on devices, and the passwords of local
console accounts. The minimum length is 12 to 128 characters (default 12); uppercase,
lowercase, digit and special character can be required, and the user name can be ruled out.
Generated passwords (new local console accounts, resets) are random and not affected.
Passwords people set on their devices follow the compliance check `accounts.pwquality`.
