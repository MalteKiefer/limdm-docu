---
title: "Manual installation and other systems"
description: "Install the agent by hand, verify the release signature and run it on other systems."
sidebar_position: 4
---

# Manual installation and other systems

```sh
# SHA256SUMS and SHA256SUMS.sig of the release next to the package; the key is the
# RELEASE_KEY line of https://mdm.example.com/install.sh
sudo LIMDM_RELEASE_PUBLIC_KEY=<hex> sh install-agent.sh ./limdm-agent_0.16.0_linux_amd64.deb   # adds osquery, installs both
sudo limdm-agent enroll --config /etc/limdm/enroll.conf
sudo systemctl enable --now limdm-agent
```

or with flags: `limdm-agent enroll --server URL --fingerprint FP --token-file FILE [--allow-scripts] [--allow-remote-shell]`.
`--token-file -` reads the token from standard input; `LIMDM_ENROLL_TOKEN` works too. Both
keep the token out of the process list and the sudo log; `--token TOKEN` still works but
is visible there. `enroll.conf` must be owned by root and not writable by others; the agent
tightens it to mode 0600 before use.

On a device that is already enrolled, `limdm-agent enroll` needs the uninstall release from
the console, or `--force-reenroll`; either way the re-enrollment is reported to IT. Moving
`/etc/limdm/device.pem` away does not count as a never enrolled device.
`install-agent.sh` verifies the signature of `limdm_<version>_SHA256SUMS` and the package
checksum before it installs anything; there is no way to skip it. Packages you build yourself
are signed with your own release key (`limdm-server keygen`, see [Release key](../../operations/releases.md#release-key)).
Both installers need OpenSSL 3. A missing `openssl` command is installed from the
distribution first (stock Fedora Workstation, Alpine or minimal Debian); a system whose
OpenSSL is older than 3 is refused. Both pick the package format from `/etc/os-release`
like the agent, install the agent even when osquery cannot be installed, and refuse image
based systems (Fedora Silverblue, Kinoite, bootc) with a clear message. On Void Linux they
pick the musl package on musl systems, update xbps first and install the verified package
from a temporary local repository.
Distributions without apt, dnf, zypper, pacman, apk or xbps use the tar.gz release; the
agent falls back to native inventory when osquery is missing.
