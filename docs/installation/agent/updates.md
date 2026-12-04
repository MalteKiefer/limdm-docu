---
title: "Agent updates"
description: "Automatic agent self updates with signed checksums, a release hold and automatic rollback."
sidebar_position: 7
---

# Agent updates

Agent updates are automatic, as in other MDMs. There is nothing to approve: every release
the server fetched and verified reaches every device. Since 0.28.0 the console has no
approved versions, no update policy, no pilot tag and no manual blocking.

## Releases

1. The server looks for releases in `LIMDM_RELEASE_REPO` on GitHub at start and every hour
   (one API request). **Settings, Agents and updates, Check for versions** runs the check at
   once. Drafts and pre releases are skipped.
2. **Hold for new releases** in the same section (since 0.43.0, default on, 10 minutes,
   1 minute to 90 days, in minutes, hours or days) delays a new release: the server
   fetches, shows and offers it only once the hold after its publication has passed. That
   leaves time to spot a broken release before any device installs it. Off: a release is
   fetched at the next check. The settings are `agent_release_hold` and
   `agent_release_hold_minutes` ([Settings](../../operations/settings.md)).
3. The server downloads the agent packages and verifies them against the release's
   `SHA256SUMS` and `SHA256SUMS.sig`. A release whose signature is not uploaded yet is
   listed as unsigned and offered to no device until a later check adds the signature.
   Verified packages are kept in `LIMDM_RELEASE_DIR`. A new release is written to the audit
   log as `agent_release.fetch` ("Agent version available").

**Settings, Agents and updates** lists the releases (published, checksums signed, blocked,
devices, failed updates) and the versions in the fleet. When devices run an older version
than the newest one, **Outdated devices in the device list** opens the device list
filtered to them (`agent:<VERSION>`), where they can be selected for a bulk update.

## Rollout

Every fetched release that is not blocked is available at once. Each device gets the
newest version within 6 hours after the release was fetched, at its own fixed point in that
window (derived from device and version), so a release reaches the fleet evenly instead of
within one poll minute. New devices install the newest release at enrollment.

The server serves at most `LIMDM_UPDATE_DOWNLOADS` packages at once per instance (default
20); further downloads wait up to 20 seconds, then get 503 with `Retry-After`, and the agent
tries again later without counting a failed update.

A version that failed or rolled back on a device is not offered to that device again by the
rollout. Agents never downgrade.

## Update agent

**Update agent to VERSION** on a device page (shown while the agent is older than the
newest release) installs the newest release on that device at its next check in, without
waiting for its point in the rollout window. The bulk action **Update agent to the newest
version** does the same for the selected devices. A request is also offered a version that
failed on the device before. When nothing newer exists, the request ends. Requests are
audited as `agent_update.request`; see [Commands](../../concepts/commands.md).

## On the device

1. The agent checks the Ed25519 signature of the checksums against the release key
   compiled into it (an agent built without one refuses every self update and reports
   why), downloads the package for its distribution and architecture over mTLS in the
   background (an interrupted download resumes) and verifies the checksum.
2. It keeps a copy of the running binaries in `/var/lib/limdm/rollback` and installs the
   package in a separate transient systemd unit (a detached process on OpenRC and runit)
   with apt, dnf, zypper, pacman, apk or xbps. On Void Linux the agent installs the xbps
   package for its libc from a temporary local repository.
3. The new agent marks itself alive after two minutes and confirms the update with its
   first successful check in.
4. The watchdog (`/usr/lib/limdm/limdm-watchdog.sh`, plain shell) judges the update 15
   minutes after it started. Only when the new agent did not stay up does it restore the
   previous binaries and restart the agent, which reports the rollback. An unreachable
   server never causes a rollback.

## Results and automatic blocking

The device page shows the update state (`offered`, `ok`, `failed`, `rolled_back`); every
outcome is in the audit log as `agent.update`. A release is blocked automatically when real
install failures of the offered version reach three devices or 5 % of the devices that
tried it, whichever is higher. Only devices enrolled at least 7 days before the release was
fetched count, devices an admin sent the version to do not, and with tenants the failures
must come from at least two tenants. The block is audited as `agent_release.block`; the next
release supersedes a blocked one. Blocking stops a rollout but does not downgrade devices.

How releases are signed is in [Releases and agent updates](../../operations/releases.md).

Hosting the packages in your own repository and updating with the package manager works as
well.
