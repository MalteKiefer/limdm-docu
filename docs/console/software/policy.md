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
  not affected. The desktop app shows a note that software comes from the catalog.

AppImages are not supported on purpose: no signature checks, no updates, no central removal.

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
