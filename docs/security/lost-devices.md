---
title: "Lost and stolen devices"
description: "Lost mode, lock and wipe for lost or stolen devices."
sidebar_position: 6
---

# Lost and stolen devices
## Disk encryption on lost devices

Two admin actions on the device page (Actions menu), each confirmed by typing the host name
and written to the audit log. With four eyes approval on, both wait for a second
administrator under **Approvals** first ([Four eyes approval](../concepts/four-eyes.md)).
Sending either one raises the notification event `command.wipe_lost`. They run when the
device checks in the next time; a device that stays offline is covered by
`offline_lock_hours` ([Offline lock](../installation/desktop-login.md#offline-lock)).

**Lost mode** blocks every login (`/etc/nologin` with your message, local passwords locked),
ends running sessions and, for every LUKS volume with an escrowed recovery key, removes every
other key slot. The server adds the recovery keys to the command only at delivery; they are
never stored in the command. After the next power off only IT can open the disk, with the
recovery key from the console. Volumes without an escrowed key keep their slots; the result
on the device page says so.

**End lost mode** lifts the login block; it needs no approval. The user's passphrase was removed: unlock the disk
with the recovery key at boot and set a new passphrase, for example with
`cryptsetup luksAddKey` using the recovery key, then rotate the viewed recovery key.

**Wipe** of a device whose root file system is on LUKS erases the LUKS headers of all volumes
(`cryptsetup luksErase`), which makes the data unrecoverable, and restarts the device two
minutes later, after reporting the result (the agent reports it with a quick check in right
away and waits up to one more minute for it). The restart also follows when an erase failed:
the disks then need their passphrase again. The restart is forced: sleep is blocked until
then, a device that slept through the two minutes restarts as soon as it wakes up, inhibitors
are ignored, and the agent tries one way after the other: `systemctl reboot --force` (30
seconds), `systemctl reboot --force --force` (15 seconds), `reboot -f` (15 seconds), then the
kernel directly through `/proc/sysrq-trigger` (sync, remount read only, reboot). The command
result names the planned restart time; every attempt and its error is an agent event in the
device's activity and in the journal. While `/run/limdm/wiped` exists the agent asks nobody
for a recovery key (the key slots are gone on purpose) and the tray and the LiMDM app show
that IT wiped the device and it restarts. The marker is on tmpfs, so the restart removes it.
After the restart the disk cannot be unlocked any more. The result names the root volume when
its erase failed. Devices whose root file system is not on a LUKS volume (no LUKS at all, or
only a USB stick or a second disk is encrypted) get a firmware erase of the root disk or a
best effort deletion and power off instead (agent 0.26 and later, [Wipe](wipe.md)); older
agents refuse them.

## Lock and unlock

**Lock device** works the same on every desktop:

* `/etc/nologin` refuses new logins (also SSH, except root).
* The local passwords of all people's accounts (UID 1000 and up with a login shell) are
  locked, so neither a login screen nor the screen locker accepts them. The agent remembers
  which accounts it locked; **Unlock device** releases exactly those (SSO rules may keep
  managed users locked).
* Terminal and SSH sessions of people end (they cannot be locked); root's stay. While the
  device is locked, the agent ends such sessions again every minute. A text console session
  counts as graphical only while a verified compositor or X server in it drives a display
  device (`/dev/dri/card*`, `/dev/fb*`, `/dev/nvidia*`). A compositor started from the console
  without a display (headless or virtual backend, for example `WLR_BACKENDS=headless`,
  `weston --backend=headless`, `kwin_wayland --virtual`) does not count, and the session ends
  (since 0.49.1). A compositor started with a display device the user opened (for example Xorg
  with a dummy driver) still counts as graphical.
* Graphical sessions are locked, not ended, like on Windows and macOS (unsaved work stays):
  GNOME, KDE Plasma, Xfce, Cinnamon and MATE through logind (Xfce additionally with i3lock),
  compositors and window managers without a logind aware locker (labwc, sway, Hyprland,
  river, niri, Wayfire, i3 and others) get swaylock or i3lock started directly, again every
  minute while the device stays locked.

Whether a session still needs the agent's locker is decided only from what the session's
user cannot fake. The agent skips a session whose logind `Desktop` (set by the display
manager at login) is GNOME, KDE Plasma, Cinnamon or MATE, whose shell locks itself on
logind's request. So that the user cannot make these shells ignore the request with their
own `disable-lock-screen` setting (`org.gnome.desktop.lockdown`, `org.cinnamon.desktop.lockdown`,
`org.mate.lockdown`), the agent sets it to `false` in the dconf system database with a lock
while the device is locked or lost (`/etc/dconf/db/local.d/50-limdm-device-lock`), and removes
it on unlock. KDE Plasma has no such dconf key; its user restriction `action/lock_screen` in
`kdeglobals` is not overridden. On systems where logind leaves `Desktop` empty (Void Linux)
a session counts as locked by its desktop only when `LockedHint` is set after the request and
gnome-shell or kwin_wayland drives the display in that session; the user's own
`XDG_CURRENT_DESKTOP` no longer counts (since 0.49.1). Every other graphical session gets swaylock or i3lock started by the
agent, even when a locker seems to run already: logind's `LockedHint` (the session owner
sets it), process names (any program can be called `i3lock`) and a locker's environment
(a real locker can run on another, nested or virtual display) are not trusted. A second
locker on an already locked session fails harmlessly. Xfce sessions therefore may get
i3lock on top of their own locker.

Sessions are found through logind, one by one (also several sessions of one user), and
each gets the display and D-Bus environment of its own processes.

After unlocking, users unlock their screen with their usual password. Lost mode locks the
passwords the same way and ends the sessions. The device page shows the latest lock,
unlock, lost mode, wipe and uninstall release with who sent it and whether the device
carried it out.
