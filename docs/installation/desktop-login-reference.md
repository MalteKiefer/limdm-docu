---
title: "Desktop login reference"
description: "Desktop login details: removed users, the console view, files, login managers and security notes."
sidebar_position: 10
---

# Desktop login reference
## Users removed or deactivated

* Removed from the device's user list: the agent removes admin rights and locks the account
  (`usermod -L -e 1`) at the next check in. The home directory is kept. The agent remembers
  the account as removed: **Unlock account** and password resets are refused for everyone
  (helpdesk and admins), the console shows the account as removed and no longer offers
  either action, and the inventory carries `removed`. Only adding the user to the device
  user list again brings the account back (or delete it).
* Deactivated in the directory (SCIM `active: false`, Google suspended user): the server
  drops the user from the list of every device at its next check in, with the same effect.
  Saving the device user list wakes the device, so removals and admin revocations do not
  wait for the regular check in.
* Device user entries are bound to their directory person. An entry whose person left stays
  off, also when the address is given to a new person. To give such an address to someone
  new, remove the entry, save, add it again and save. Changing the email of an entry counts
  as a new user: the SSO confirmation is forgotten and the local password is locked in the
  same cycle.
* Since 0.49.1 an SSO confirmation counts only for the email it was made for. After an
  account is mapped to another email, also while the login item is off or while a
  confirmation runs, the previous holder's local password no longer works. Confirmations
  stored before 0.49.1 keep counting.
* With the login item switched off, the signed device user list still locks, expires and
  logs out removed people and revokes admin rights it no longer grants.

Together with `reverify_hours` and `offline_lock_hours` this bounds how long a removed
person keeps access: immediately for online devices, at the latest after the shorter of
both periods for offline ones.

## What the console shows

The device page lists for every managed account the last SSO confirmation and whether the
local password is currently locked. Every SSO login (success and failure, with reason) is
written to `/var/lib/limdm/auth-events.log`, reported with the next check in and shown under
**Device events** on the device's **Commands** tab (kept 365 days). A user deactivated in
the directory also raises the notification event `directory.user_disabled`.

## Files on the device

| File | Content |
|---|---|
| `/etc/limdm/users.json` | username to email mapping of managed users (0600) |
| `/etc/limdm/login.json` | login configuration incl. client secret and offline limit (0600) |
| `/var/lib/limdm/sso-verified.json` | last SSO confirmation per user (0600) |
| `/var/lib/limdm/auth-events.log` | login results until the next check in (0600) |

## Security notes

* Users must only confirm codes they see on their own device's login screen. The device
  authorization grant is open to phishing when someone sends a code to a victim; MFA does
  not prevent that.
* The local password never leaves the device. It is stored by `chpasswd` with the system's
  password hashing (yescrypt on current distributions).
* The client secret of the device flow client is stored encrypted on the server: the console
  seals `client_secret` of a `com.limdm.login` item with AES-256-GCM under a key derived from
  `LIMDM_SESSION_KEY` (the editor then shows `sealed:v1:…`; type a new secret in clear to
  replace it). Items saved by older versions are sealed at the first start, and after a
  session key rotation the secrets are sealed again with the new key
  ([Session key](../operations/key-rotation.md#session-key)). The audit log and the version history record the
  sealed form only. The server opens the secret when it builds a device's
  declarations and sends it over mTLS.
* On the device the secret stays in clear (`/etc/limdm/login.json` and the agent state, root
  only, 0600): the agent sends it to the provider in the device authorization grant and has
  no key the server could seal it for. Device flow clients are public clients at most
  providers; treat the secret as not confidential and restrict the client to the device
  flow.
* Unmanaged local accounts keep their normal password login, except during an offline lock
  or device lock (see below).

## Sign in rules

Since 0.30.0, after an audit of sign in on the client:

* **One flow per request.** An SSO flow belongs to the request that started it. A screen
  locker's flow is its own, and its code is shown only to that locker. While one
  confirmation runs for an account, another is refused ("a confirmation is already
  running"); locker flows end after 5 minutes.
* **Locked and expired accounts** (an IT lock with `user_lock`, an expired account) get no
  device login and no new local password.
* **Failed flows lock first.** When SSO is required but the flow fails, is cancelled or the
  new password is refused, the hook has locked the local password before, so `pam_unix`
  cannot let the old password in.
* **PAM account phase.** With `com.limdm.login` enabled, the account stack gets
  `limdm-agent pam-account`. Managed users whose SSO confirmation is due are refused at
  login screens and screen lockers whatever the authenticator (fingerprint, smartcard,
  U2F). While a device lock or the offline lock is on, every account except root is
  refused there, directory accounts included. Lockers without an account phase (i3lock,
  swaylock) are not covered.
* **SSH.** sshd with `UsePAM yes` ignores a locked password for key logins. The agent
  writes `/etc/ssh/sshd_config.d/00-limdm-sso.conf` with `DenyUsers` for every managed user
  whose password the SSO, device or offline rules lock, keys included. In login mode
  without `local_password` this applies to every managed user.
* **Automatic login** is turned off in GDM, SDDM and LightDM while `com.limdm.login` is
  enabled, also when a screen lock item allows it; `auth.sso` fails while it is on.
* **Hook missing.** SSO password locks apply only while the PAM hook is active in the auth
  stack; without it they are released and the missing hook line is reported as an error.
  Offline and device locks still apply.
* **Offline lock and clock.** While the device is overdue, the agent locks the passwords
  of all people accounts (not only managed ones) and releases them when contact returns,
  unless a device lock or lost mode is active. The agent remembers the latest time it has
  seen; a clock more than 15 minutes behind it or behind the last contact counts as
  overdue, and a confirmation dated in the future counts as due. The SSO offline grace
  starts after three missed check ins, at least 30 minutes.
* **Unlocks wait for locks.** A declaration that unlocks a local account waits until an IT
  lock, a device lock or the offline lock has ended. A declared lock is applied before
  shell or group changes.
* **Admin revocation.** `admin` off in the device user list, or `user_admin` with admin
  off, removes the account from every admin group and every root equivalent group
  (`docker`, `lxd`, `incus-admin`, `libvirt`, `disk`, `shadow`, `empower`). Remaining
  routes to root (primary group, sudoers or doas rule) are reported as an error at every
  cycle, and `accounts.admins` fails for such accounts.
* **Sessions end without logind.** Account locks fall back to `pkill` when `loginctl` is
  not available, and a failure to end sessions is reported.
* **polkit.** SSO in a polkit dialog only runs the device login for the admin picked in
  the dialog; it sets no password and records no confirmation for that admin.
* **Input from the provider.** The agent accepts only https verification URIs and codes
  without control characters; error texts of the provider are cut to one printable line.
  Email addresses and allowed domains are compared with ASCII case folding only.
* **Login item errors.** When a login item's signature does not verify or its sealed
  client secret does not open, the server withholds the whole declaration set and logs an
  error; the device keeps its current declarations instead of turning SSO off.
* **Text console.** The hook waits only `LOGIN_TIMEOUT` from `/etc/login.defs` (60 seconds
  by default) for the device login there.
* **Removal.** Removing the agent package releases SSO password locks (not IT, device or
  offline locks), removes `login.json`, LiMDM's sudo rules (`70-limdm-*`), polkit rules
  (`60-limdm-*`), `00-limdm-keys.conf`, `00-limdm-sso.conf` and
  `/etc/ssh/limdm_authorized_keys`, and removes only LiMDM's line from the PAM stack.
  Local accounts and group memberships stay.

## Login managers

GDM, SDDM and LightDM show the PAM messages (URL and code) as text; how they look depends
on the theme. QR codes are not shown. A plain text console shows the same text. SSH shows
nothing of it, because remote services never run the device flow. swaylock and i3lock do
not run the device login: a user whose password is SSO locked confirms the company account
first (tray or `limdm sso confirm`) or uses another locker.
