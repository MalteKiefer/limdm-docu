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

or with flags: `limdm-agent enroll --server URL --fingerprint FP --token TOKEN [--allow-scripts] [--allow-remote-shell]`.
`install-agent.sh` verifies the signature of `limdm_<version>_SHA256SUMS` and the package
checksum before it installs anything; there is no way to skip it. Packages you build yourself
are signed with your own release key (`limdm-server keygen`, see [Release key](../../operations/releases.md#release-key)).
Both installers stop at once on a system without OpenSSL 3.
Distributions without apt, dnf, zypper, pacman or apk use the tar.gz release; the agent
falls back to native inventory when osquery is missing.
