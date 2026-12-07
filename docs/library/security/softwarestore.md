---
title: "com.limdm.softwarestore"
description: "Restrict Flathub and the software stores on the desktop."
sidebar_position: 8
sidebar_label: "com.limdm.softwarestore"
---

# `com.limdm.softwarestore`

Console: **Software store policy**.

```json
{"restrict_flathub": true, "stores_read_only": true, "only_managed_remotes": true}
```

| Field | Type | Rules |
|---|---|---|
| `restrict_flathub` | true or false | remotes marked "Only catalog apps" offer only runtimes and catalog apps |
| `stores_read_only` | true or false | GNOME Software and KDE Discover cannot install, remove or change repositories; this also covers PackageKit downgrade, reinstall, signing key trust and offline updates, snapd (Ubuntu App Center, `snap install` for non root users), dnf5daemon, rpm-ostree, aptdaemon, software-properties, synaptic and Fedora's third party repository switch, Manjaro's pamac (AUR support off while the lock holds), Flatpak bundles and every fwupd action. Package manager guards in dnf, apt and pacman refuse installs outside LiMDM also with `sudo`; the distribution's automatic updates pass. Installs outside LiMDM are reported |
| `only_managed_remotes` | true or false | every Flatpak remote not allowed under **Software**, **Remotes** is disabled, also in users' installations |

With the store lock or `only_managed_remotes` on, apps a user installs into their own Flatpak
installation from a remote the catalog does not allow are removed on the next cycle and
logged as events. `only_managed_remotes` leaves an unmanaged remote enabled while it still has
installed apps or runtimes, so they keep getting updates, and reports it instead.

With the store lock or `only_managed_remotes` on, a remote in a user's installation that has
the name of a managed remote but another repository or no signature check is deleted, and its
apps are removed (since 0.49.1). The device event is `deleted_forged_flatpak_remote`
("deleted Flatpak remote NAME (USER): not the managed repository"). The agent adds the managed
remote again when the catalog needs it.

What the store lock covers (fwupd, package manager guards also against `sudo`, detection of
installs outside LiMDM) and its limits: [Store lock](../../console/software/policy.md#store-lock).

Store policy of the software catalog per blueprint; see [Store policy](../../console/software/policy.md#store-policy).

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.softwarestore`

Console: **Software store policy**. What users may install from the software stores.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `restrict_flathub` | boolean | **Only catalog apps** Remotes marked catalog only offer only catalog apps. |  |
| `stores_read_only` | boolean | **Stores read only** GNOME Software and KDE Discover cannot install. |  |
| `only_managed_remotes` | boolean | **Only managed remotes** Every other Flatpak remote is switched off. |  |

<details>
<summary>Example payload</summary>

```json
{
  "restrict_flathub": true,
  "stores_read_only": true
}
```

</details>

