---
title: "Custom installs"
description: "Uploaded package files and install scripts per distribution, including PKGBUILD."
sidebar_position: 3
---

# Custom installs

Two kinds of apps install software the distribution and Flathub do not have:

* **Upload** (kind `upload`): package files you upload; the agent installs the one that fits
  the device's family and architecture.
* **Custom script** (kind `script`): an install script you write; the agent runs it as root.

Both are [root risk apps](add-software.md#root-risk-apps): a second admin approves them,
devices need `allow_scripts` and agent 0.49.0 or later. Prefer Flathub, a distribution package
or a vendor repository whenever one exists.

## Per distribution

| Family | Upload | Installed with | Notes |
|---|---|---|---|
| debian | `.deb` | apt, after `apt-get update` | the agent guard is restored after the install |
| fedora | `.rpm` | dnf | `/etc/dnf/protected.d/limdm.conf` keeps dnf from removing limdm-agent |
| suse | `.rpm` | zypper with `--allow-unsigned-rpm` | the SHA-256 pin replaces the package signature; not offered on transactional systems |
| arch | `.pkg.tar.zst` | `pacman -U`, waits for `db.lck` | build it from a PKGBUILD: [PKGBUILD](#pkgbuild) |
| alpine | `.apk` | `apk add --allow-untrusted` for this local file only | removal by `apk del <pkgname>`; OpenRC, no bash by default |
| void | `.xbps` (new in 0.49) | xbps | runit; glibc and musl told apart by the architecture |

One app may hold up to 20 uploads, for example one `.deb`, one `.rpm` for Fedora and
openSUSE and one `.pkg.tar.zst` for each architecture. Each device installs the one for its
family and architecture and skips the app when none fits (the review step shows why).

Image based and transactional systems (ostree, `transactional-update`) get only Flatpak
apps: package uploads and scripts are not offered there.

## Uploading

The upload step takes any file. The browser sends it in chunks of 16 MiB and resumes after
an interrupted connection; at most three uploads of a tenant are open at once, and an upload
left open for 24 hours is discarded. The limit is shown as "Up to N MB per file".

The server then:

1. computes the SHA-256 over the whole file;
2. decides the kind from the content: deb archive, rpm lead, apk (gzip with `.PKGINFO`),
   pacman or xbps (zstd or xz; `.xbps` in the file name means xbps). An app takes these five
   kinds. Other files are refused with an explanation of what they are (a Windows program, a
   macOS file). A script belongs in the card **Custom install with a script**, not in an
   upload;
3. reads the metadata of rpm, apk and deb packages (name, version, architecture, and what the
   package obsoletes, conflicts with, replaces or provides). For pacman and xbps packages and
   debs with another compression, the console says "The device checks the package metadata before installing.";
4. refuses any package that names limdm-agent in Obsoletes, Conflicts, Replaces or Provides;
5. checks size and quota as before ([Package repository](packages.md)).

The console prefills families and architecture from the metadata; you confirm them. Every
upload declares an architecture (`x86_64`, `aarch64` and so on, or `any`). An `.rpm` asks for
Fedora, openSUSE or both. rpm packages built for `x86_64_v2` or `x86_64_v3` are not
supported; build them for `x86_64`.

### On the device

Before every install the agent checks the package itself with the native tools (`dpkg-deb`,
`rpm -qp`, `tar` for `.PKGINFO` and `props.plist`, the apk index) and refuses it when the
architecture or C library does not fit, or when it names limdm-agent in Obsoletes, Conflicts,
Replaces or Provides. After the install the agent checks that limdm-agent is still installed,
restores its package manager guard and reports a change as a tamper event. The package name
it read is reported back and used for detection and removal.

Downloads come from the server over the device's mTLS connection, checked against the signed
SHA-256 and size.

### Unsigned packages

`.apk` and openSUSE `.rpm` uploads are usually not signed with a key the device trusts. The
agent installs them with `--allow-untrusted` or `--allow-unsigned-rpm` for that one file, after
checking the SHA-256 that the signed catalog names, and a second admin approved the upload.
That pin plus the approval replaces the package signature; see
[Security](../../security/devices.md).

## PKGBUILD

LiMDM installs built packages, never a PKGBUILD, and builds nothing on devices; there is no
AUR support. Build the package on a build machine of the same architecture and upload the
result:

```sh
git clone https://aur.archlinux.org/example.git && cd example
# read the PKGBUILD before building it
makepkg --syncdeps --cleanbuild
ls *.pkg.tar.zst
```

Upload the `.pkg.tar.zst` (not the `-debug` package); it installs on Arch and Manjaro. Build once per
architecture: Pine and other ARM devices need an `aarch64` build.

Give the package a name no repository uses. `pacman -Syu` replaces a local package with a
repository package of the same name and a newer version, and the agent then sees another
package than the one you uploaded. A new version is a new upload: change `pkgver` or `pkgrel`,
build, upload, and the app changes (and waits for approval).

## Custom install scripts

A custom script is the install step of the app: the agent runs it like a
[hook](hooks.md) with a default timeout of 30 minutes (at most 60). Add a check script so
the agent can tell whether the software is installed: exit code 0 means installed, and the
remaining steps are skipped. Without a check, the agent records the app as installed after a
successful run and runs the script again only after a change of the app. Make the check
compare the installed version with `$PARAM_VERSION`, otherwise it keeps reporting the old
version as installed ([Run order](hooks.md#run-order)).

```sh
#!/bin/sh
set -eu
url="https://downloads.example.com/agent-$PARAM_VERSION.tar.gz"
curl -fsSL -o "$TMPDIR/agent.tar.gz" "$url"
echo "$PARAM_SHA256  $TMPDIR/agent.tar.gz" | sha256sum -c -
tar -xzf "$TMPDIR/agent.tar.gz" -C /opt
install -m 0644 /opt/example-agent/example.service /etc/systemd/system/example.service
if command -v restorecon >/dev/null; then restorecon -R /opt/example-agent /etc/systemd/system/example.service; fi
systemctl daemon-reload
systemctl enable --now example.service
```

Check the download against a hash from a param, never run what you fetched unchecked. The
install script gets the package manager token, so it may call apt, dnf, zypper, pacman, apk or
xbps.

## Removal

Removing an app from a catalog uninstalls it only when its mode was Required and it has an
uninstall hook or a package name. The agent runs the uninstall hook from its last verified
copy of the app (never from a newer, unapproved one), then removes the package by the name
it read from the package on the device, with the same protections as other removals. When it
knows no name and the app has no uninstall hook, it removes nothing and reports that the
package must be removed by hand. A device that is offline removes it
on its next contact.
