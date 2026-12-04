---
title: "Software catalog"
description: "The software catalog users install from in the desktop app, and how IT fills it."
sidebar_position: 1
---

# Software catalog

Users install approved software from the **Software** page of the LiMDM desktop app. They
need no admin rights: the desktop app hands the agent the ID of a catalog entry, never a
package name, and the agent installs only what the catalog offers that device.

```
LiMDM desktop app ── socket: install "firefox" ──► limdm-agent (root)
                                                     in this device's catalog?
                                                     Flatpak or package, first source that works
                                                     result to the app, inventory and audit
```

## Catalog

**Software** in the console lists the apps. A new installation starts with 25 well known
apps (Firefox, Thunderbird, Chromium, Google Chrome, LibreOffice, GIMP, Inkscape, VLC, Visual
Studio Code, Slack, Zoom, Spotify, Discord, Signal, Telegram, KeePassXC, Bitwarden, OBS Studio,
Audacity, Blender, Remmina, FileZilla, Nextcloud, Element, Postman). An update adds 53
more: 50 apps from Flathub (browsers like Brave, Vivaldi, Microsoft Edge, Mullvad Browser and
Tor Browser; office and notes like ONLYOFFICE, Obsidian, Joplin, Zotero, Okular; graphics and
video like Krita, darktable, Kdenlive, FreeCAD, KiCad, draw.io; chat like Mattermost,
Rocket.Chat, Zulip, Jitsi Meet; development like IntelliJ IDEA, PyCharm, VSCodium, DBeaver,
Wireshark, Podman Desktop; remote access like AnyDesk and RustDesk; and more), plus the VPN
clients **Mullvad VPN**, **Tailscale** and **NetBird** from their vendors' package
repositories. Apps deleted from the catalog are not added again.

Per app:

| Field | Meaning |
|---|---|
| Mode | **available**: users install and remove it; **on request**: users ask, an admin decides under **Requests** (see [Requests and decisions](requests.md#requests-and-decisions)); **required**: installed on every device that gets it |
| Sources | Flatpak ID (from Flathub or another managed remote) and Debian/Ubuntu or Fedora package names; SUSE devices use the Fedora names. **Install from** sets which comes first, the other is the fallback |
| Vendor package repository | for packages the distribution does not ship: repository URL (Debian: suite and components) and the vendor's ASCII armored signing key, for Debian and for Fedora (also used on SUSE) |
| Also installed when | further package names that count as installed (`firefox-esr`, `code`) |
| Blueprints | none: every device; otherwise only devices whose blueprint (or a parent) is listed |
| Icon | Flatpak apps get theirs from Flathub; upload a PNG for others |

## Vendor package repositories

Software that needs a system service (VPN clients, endpoint agents) does not work as a
Flatpak; it comes as a package from the vendor's own repository. An app can carry one
repository per family. The agent adds it right before installing the packages:

| Device | Source file | Key |
|---|---|---|
| Debian, Ubuntu | `/etc/apt/sources.list.d/limdm-app-<name>-<hash>.sources` | `/etc/apt/keyrings/limdm-app-<name>-<hash>.asc` |
| Fedora, RHEL family | `/etc/yum.repos.d/limdm-app-<name>-<hash>.repo` | `/etc/pki/rpm-gpg/RPM-GPG-KEY-limdm-app-<name>-<hash>` |
| SUSE (the Fedora repository) | `/etc/zypp/repos.d/limdm-app-<name>-<hash>.repo` | as for Fedora, also imported with `rpm --import` |

Files are named by repository name and a hash of URI and suites (`<hash>`), so apps that share a repository
share one file and removing one app never deletes a repository another app still uses.
Catalog repositories with the same URI and suite share one file, and an app repository
already served by another file is skipped. Saving an app whose repository name another app
uses with other settings is refused with 409. The agent writes vendor repositories of
installed apps again every cycle, so a changed key, URL or suite reaches the devices.

The agent keeps the repository for updates while the app is installed and removes it with
the app. Removing an app is refused when the removal would take other packages along or
touch a protected package (system and agent packages); the console, the desktop app and
`limdm software remove --with-dependents` show that list and remove them only after an
explicit confirmation. A package install counts only when the app is detected afterwards
(otherwise "not detected", retried after one hour). Unsigned repositories are refused. For
repositories that sign their metadata instead of each package (NetBird's RPM repository),
tick **the repository signs its metadata**; dnf and zypper then check `repo_gpgcheck`.
Package sources declared with a **Package sources** library item
([`com.limdm.repositories` (list)](../../library/software/repositories.md)) are separate and never touch
these files.

## Installed is installed

An app counts as installed when any of its sources or further names is installed, whatever
way it got there: system Flatpak, a user's own Flatpak installation, or a distribution
package. Firefox installed as `firefox` (rpm) or `firefox-esr` (deb) is shown as installed
and never offered again as Flatpak. The device page (**Software**, **Catalog**) shows each
app's state and how it is installed.

## Taking over installed Flatpaks

Flatpaks that users or IT installed before the catalog can be taken over: **Software**,
**Catalog** lists Flatpaks installed on devices but not in the catalog, with the number of
devices; **Add selected to catalog** creates entries (mode available, icon from Flathub).
On a device page (**Software**, **Flatpak**) each app has **Add to catalog**. Devices that
have such an app count it as installed and managed right away; nothing is installed again.
Take over what you want to keep before switching on the Flathub filter: apps outside the
catalog get no updates once it is on.

## Adding apps from Flathub

**Software**, **Add app** searches Flathub. **Add to catalog** takes over name, summary,
category and icon; the entry opens for editing. The console asks Flathub through the
server, so browsers need no access to Flathub and the strict content security policy stays.
