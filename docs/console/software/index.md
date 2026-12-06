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

## Apps

Which device and which user gets an app, and in which mode, is set in
[catalogs](catalogs.md): **Software**, **Catalogs**. **Software**, **Apps** lists the app
definitions. A new installation starts with 25 well known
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
| Sources | Flatpak ID (from Flathub or another managed remote) and package names; apps created before 0.49 have Debian/Ubuntu and Fedora names (SUSE devices use the Fedora names), newer ones a name per family (debian, fedora, suse, arch, alpine, void). Since 0.49 also [uploaded package files and custom scripts](custom-installs.md). **Install from** sets which comes first, the other is the fallback |
| Extra instructions | optional [hooks and variables](hooks.md) run before and after the install and before removal |
| Vendor package repository | for packages the distribution does not ship: repository URL (Debian: suite and components) and the vendor's ASCII armored signing key, for Debian and for Fedora (also used on SUSE) |
| Also installed when | further package names that count as installed (`firefox-esr`, `code`) |
| Tenant, shared | the tenant the app belongs to, set on create; apps of the Default tenant can be shared with every tenant ([Tenants and shared catalogs](catalogs.md#tenants-and-shared-catalogs)) |
| In catalogs | the catalogs that hold the app, with its mode there (read only, edited in the catalog) |
| Icon | Flatpak apps on Flathub get theirs from Flathub; upload a PNG for others or to replace it |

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
package. A [per user app](catalogs.md#per-user-apps) the agent installed counts for that user
only. Firefox installed as `firefox` (rpm) or `firefox-esr` (deb) is shown as installed
and never offered again as Flatpak. The device page (**Software**, **Catalog**) shows each
app's state and how it is installed.

## Taking over installed Flatpaks

Flatpaks that users or IT installed before the catalog can be taken over: **Software**,
**Apps** lists Flatpaks installed on devices but not in the catalog, with the number of
devices; **Take over** creates the apps (icon from Flathub) and puts them as available into
the catalog chosen next to the button. It proposes the shared catalog `Standard` of the
Default tenant, found by that name: after renaming it, choose a catalog yourself. The API
takes the catalog as `catalog` and falls back to `Standard` the same way (400 `choose a
catalog` without it; [Endpoints](../../api/endpoints.md)). The apps belong to the catalog's
tenant and are shared when the catalog is shared. Only global admins take over Flatpaks.
On a device page (**Software**, **Flatpak**) each app has **Add to catalog**. Devices that
have such an app count it as installed and managed right away; nothing is installed again.
Take over what you want to keep before switching on the Flathub filter: apps outside the
catalog get no updates once it is on.

## Adding apps from Flathub

Since 0.49.0 apps are added with the [Add software](add-software.md) stepper, which also
covers distribution packages, vendor sources, [uploads and custom scripts](custom-installs.md)
and [hooks](hooks.md). Its first step searches Flathub; the hits leave out Flatpaks your tenant or a
shared app has already. For global admins they leave out the Flatpaks of every tenant. **Add to catalog** asks for a catalog (none is preselected) and a
mode and takes over name, summary, category and icon; the app belongs to the catalog's
tenant (shared when the catalog is shared) and opens for editing. Adding a required app or
one with a vendor repository may need [four eyes approval](catalogs.md#four-eyes). The app is
then created, but sits in no catalog until the second admin approves; do not add it again. The console asks Flathub through the
server, so browsers need no access to Flathub and the strict content security policy stays.

## Refreshing metadata and icons

Flathub's texts and icons change over time. **Software**, **Apps**, **Refresh metadata and
icons** fetches summary, category and icon of every catalog app with a Flatpak source on
Flathub again. Apps from other remotes and package only apps are skipped. The same run looks
up the open [requests for apps outside the catalog](requests.md#requests-for-apps-outside-the-catalog)
again. The console then shows how many apps were checked, updated and failed, and how many
requests were looked up.

What an admin changed stays. The server remembers the summary, category and icon it last
fetched from Flathub and replaces a field only while it is empty or still that value:

| Field | Refreshed when |
|---|---|
| Summary, category | empty, or unchanged since the last fetch |
| Icon | none, or still the icon last fetched; an uploaded icon stays |
| Name | never: the name is part of the signed catalog entry and belongs to the admin |

Apps added from Flathub count as fetched from the start, and so do the summary and category
of seeded apps nobody edited. Icons that apps with a Flatpak source on Flathub had before
0.46.0 count as Flathub's, so a refresh replaces them; upload such an icon again afterwards
to keep your own. An icon uploaded later stays.

A refresh calls Flathub for up to four apps at once and ends after four minutes; an app
Flathub does not answer for counts as failed and keeps its values. When Flathub answers 429
(too many requests) or 502 to 504, the server pauses every call to Flathub as long as Flathub
asks (`Retry-After`, one minute without it, at most an hour); the running refresh ends early
and the apps it did not reach count as failed. Only one refresh runs at a time, also with several server
instances (a second answers 409). The request lookups run the same way, one at a time per
installation. Only global admins may start it; the audit log records
`catalog.refresh` with the counts. Independent of the button, the server checks apps that
miss an icon, summary or category against Flathub once a day, with the same rules as the button.
