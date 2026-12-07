---
title: "Flatpak remotes and store policy"
description: "Manage Flatpak remotes and the store policy of the desktop app."
sidebar_position: 4
---

# Flatpak remotes and store policy
## Flatpak remotes

**Software**, **Remotes** lists the remotes IT manages, Flathub from the start:

* **allowed** remotes are added to the system installation of every device and kept enabled;
  **blocked** ones are disabled, in the system and in users' installations.
* **Only catalog apps**: with the store filter on (`restrict_flathub`), the remote gets a
  filter that allows runtimes and the catalog's apps from that remote only.
* **Found on devices, not managed** lists remotes devices have that IT does not manage
  (Fedora Flatpaks, FlatPark, own repositories) with the device count: **Take over** makes
  it a managed, allowed remote; **Block** disables it everywhere.
* **Add remote** takes a `.flatpakrepo` file, a repository or an `oci+https://` URL.

A catalog app installs its Flatpak from the remote chosen in its editor (Flathub by
default); Flatpaks taken over from devices keep the remote they came from. The agent applies
all of this every cycle, so changes users make to remotes do not last.

## Store policy

The store policy is set per blueprint with the library item **Software store policy**
(`com.limdm.softwarestore`):

```json
{"restrict_flathub": true, "stores_read_only": true, "only_managed_remotes": true}
```

`only_managed_remotes` disables every Flatpak remote that is not allowed under **Remotes**,
also in users' installations. Devices without such an item use the default under **Software**, **Settings**. Agents
before 0.10.1 report the item as invalid but keep working; the server applies the policy
either way.

* **Flathub offers only catalog apps.** A Flatpak remote filter (`deny *`, runtimes and the
  catalog's Flatpaks allowed) is set on the system's and every user's `flathub` remote, so
  users cannot install other Flathub apps with `flatpak --user` either.
* **GNOME Software and KDE Discover are read only.** A polkit rule
  (`/etc/polkit-1/rules.d/60-limdm-store-readonly.rules`) refuses installing, removing and
  repository changes through PackageKit and Flatpak for users. The agent runs as root and is
  not affected. The desktop app shows a note that software comes from the catalog. What the
  lock covers and where it ends: [Store lock](#store-lock).

AppImages are not supported on purpose: no signature checks, no updates, no central removal.

## Store lock

**Stores read only** (`stores_read_only`) is the store lock. While it is on:

* **Stores and PackageKit.** The polkit rule `/etc/polkit-1/rules.d/60-limdm-store-readonly.rules`
  denies users installing, removing, downgrading and repository changes through GNOME
  Software, KDE Discover, PackageKit, snapd, dnf5daemon, rpm-ostree, aptdaemon,
  software-properties, synaptic, Flatpak and pamac (AUR builds off). polkit 0.105 (Ubuntu
  22.04, Mint 21, Debian before 12) gets the same list as a `.pkla` file. polkit stops users
  only: root, and so `sudo`, always passes it. The actions of Mint's mintinstall and
  mintupdate are not verified on a device yet.
* **Firmware.** Every fwupd action (`org.freedesktop.fwupd.*`) is denied to users: no
  remotes such as LVFS testing, no configuration changes, no firmware install, downgrade or
  approval, no BIOS settings. LiMDM has no firmware deployment of its own: IT installs
  firmware with an [IT script](../../library/system/scripts.md) (`fwupdmgr update`, it runs as root)
  or at the device. Pending firmware updates show in the check `firmware.updates` (level 2).
* **Package managers, also with sudo.** The agent installs guards that refuse transactions
  it did not start:

  | Package manager | Guard |
  |---|---|
  | dnf 4 (Fedora, RHEL family) | plugin `limdm_lock.py` with `/etc/dnf/plugins/limdm_lock.conf` |
  | dnf5 (Fedora 41 and later) | `/etc/dnf/libdnf5-plugins/actions.d/limdm-lock.actions` |
  | apt (Debian, Ubuntu) | `/etc/apt/apt.conf.d/50limdm-lock` (`DPkg::Pre-Invoke`) |
  | pacman (Arch, Manjaro) | `/etc/pacman.d/hooks/00-limdm-lock.hook` (`PreTransaction`, `AbortOnFail`) |
  | zypper (openSUSE) | none, detection only: commit hooks cannot abort a transaction |
  | xbps (Void) | none, detection only (needs socklog) |
  | rpm-ostree (Silverblue, Kinoite) | none: polkit stops users, `sudo rpm-ostree install` is detected only |
  | apk (Alpine) | none, no detection |
  | snap (Ubuntu) | none for root: polkit stops users, `sudo snap install` is neither stopped nor detected |

  The apt, pacman and dnf5 guards call `/usr/libexec/limdm/pkg-guard`, the dnf 4 plugin makes
  the same check itself. A transaction passes when the lock is off, when it carries the token
  of a running agent job, or when it runs in the distribution's automatic update unit
  (`apt-daily-upgrade.service`, `dnf-automatic`, `dnf5-automatic`), so devices without an OS
  update rule keep their security updates. Otherwise it stops with `Software is installed
  through LiMDM on this device (store lock). Ask IT.` A guard removed or changed by someone
  else is restored at the next agent cycle and reported; new guard content from an agent
  update is written without a report. While IT allowed the uninstall in the console, the
  guards are off so the agent's removal passes.
* **Detection.** The agent reads the package history (dnf and dnf5 history, apt
  `history.log` and `dpkg.log`, zypper history, `pacman.log`, xbps through socklog) and
  reports every transaction it did not make as the device event `package transaction outside
  LiMDM by <user>: <action> <packages>`. A transaction counts as the agent's only inside one
  of its run windows, without a user in the record and without a sudo call of the tool in that
  window; a `sudo dnf install` during an agent run is reported. Sudo calls and the user of a
  transaction come only from journal lines of sudo itself (`_UID=0`, `_COMM=sudo`), not from
  lines a user writes with `logger -t sudo` (since 0.49.1). What no history records
  (`rpm -i`, `dpkg --log=/dev/null`, history switched off) shows as a package new or changed
  in the inventory: the event names the action `install (no history)` or `change (no
  history)` and the user `unknown`. On ostree the layered packages of rpm-ostree are compared.
  Packages are not rolled back.
* **Tamper reports.** Package transactions outside LiMDM and restored guards count as tamper
  attempts: the device page shows the tamper notice, the audit log an `agent.tamper` entry,
  and the `device.tamper` notification and webhook go out.
* **Compliance.** The check [`store.sudo`](../../compliance/checks.md#storesudo) fails while
  local users that LiMDM does not manage as admins can reach root.

The agent's own jobs, uploaded artifacts, IT scripts and agent updates pass the guards. The
support shell from the console does not: it is bound by the lock like any root shell, so IT
installs through the catalog or an IT script.

Limits: the lock holds against users without root; keep `store.sudo` passing. Root can
remove the guards, skip them with one flag (`dnf --noplugins`, `apt -o DPkg::Pre-Invoke::=`,
`pacman --hookdir`), call `rpm` or `dpkg` directly or edit the history before the agent reads
it; detection still sees most of that through the history or the inventory. The dnf5 guard
needs `libdnf5-plugin-actions` with `raise_error` (dnf5 5.2); without it dnf5 is detection
only. A root login without sudo during an agent run is not told apart from the agent. Not
covered at all: `sudo snap install`, system Flatpak installs from an added remote, apk on
Alpine, and installs in user space (toolbox and distrobox containers, AppImage, user Flatpak
outside the catalog filter, binaries in the home directory); `noexec` on `/home` or
application allowlisting are the controls for those. See
[Troubleshooting](../../operations/troubleshooting.md).

## Per user apps

Apps from [per user catalogs](catalogs.md#per-user-apps) change the store policy only in
these points:

* The filter of a remote (`/etc/flatpak/limdm-<remote>.filter`) is one file for the system
  and all users. It allows the device's apps and the per user apps of every user of the
  device; every local account can read it. The users' remotes use the same file.
* Per user limits apply only while the stores are read only or only managed remotes count.
  The agent then allows in each user's installation the device's apps, the apps of that
  user's own section and the apps it installed for that user; another user's per user app
  counts as outside the catalog. An app the agent installed for a user stays when the
  catalog no longer reaches the user.
* The agent runs `flatpak --user` as that user to read, install and set up remotes. The user
  owns that installation and can change its remotes or filter: per user restrictions and
  required per user apps are best effort.
* `flatpak --user` gets the agent's proxy only when no proxy URL carries credentials, since a
  user could read them from the process. Otherwise it runs without a proxy, and a failed
  install says that the proxy was left out. Where devices reach Flathub only through a proxy,
  give per user installs a proxy without credentials (for example one that allows the
  devices by address).
* A per user install puts a missing runtime into the system installation, but never updates
  a runtime that is there already: runtimes are updated with the other system Flatpaks.
* When a remote no longer needs a filter (filter off, remote blocked or no longer catalog
  only), its filter file is not deleted but allows every app. A user remote the agent could
  not reach in that cycle (home not mounted) still points to a valid file.

## Audit

Saving and deleting apps, settings and every request decision are in the audit log
(`catalog.*`, catalog changes as `catalog.assign` and `catalog.drop`, an approval with install as `catalog.request.approve+install`); requests also
record the user and their note. Installs and removals on a
device are device events.
