---
title: "Release"
description: "How a LiMDM release is made."
sidebar_position: 4
---

# Release

Requirements in the GitHub repository, both in the protected `release` environment:

| Name | Kind | Content |
|---|---|---|
| `UPDATE_PUBKEY` | variable | public release key printed by `limdm-server keygen -out release.key` |
| `RELEASE_SIGNING_KEY` | secret | content of `release.key` |

The workflow fails when either is missing. See [Release key](../operations/releases.md#release-key).

1. Merge to `main`.
2. `git tag -s vX.Y.Z -m "LiMDM vX.Y.Z" && git push origin vX.Y.Z`
3. Approve the `release` environment in GitHub Actions.

The workflow runs goreleaser (packages, archives, SBOMs, checksums, the server image
`ghcr.io/maltekiefer/limdm-server`), signs `SHA256SUMS` with
`limdm-server sign -key-env RELEASE_SIGNING_KEY` and uploads `SHA256SUMS.sig`, and attests
build provenance for packages (deb, rpm, pacman, apk and the four Void Linux xbps packages,
built with `scripts/build-xbps.sh` in a Void container pinned by digest), archives,
checksums, `scripts/install-agent.sh` and the image. The server fetches a release only when
every package listed in its `SHA256SUMS` is present and the signature verifies against
`LIMDM_RELEASE_PUBLIC_KEY`; releases without a valid signature are not rolled out.
