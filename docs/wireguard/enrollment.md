---
title: "Enrollment through the tunnel"
description: "Enrollment bundles and bootstrap slots, install commands, moving an existing fleet onto the tunnel and outbound deny."
sidebar_position: 3
---

# Enrollment through the tunnel

With the hub on, the agent port is not reachable before a device has its tunnel. A plain
token enrollment is refused (400, `wg_public_key`) with a text that points to the bundle.
Devices enroll with an enrollment bundle instead.

## Bundles and slots

When the hub runs, every new enrollment token comes with a bundle: a JSON file holding the
token, the CA fingerprint, the agent URL inside the tunnel and one bootstrap slot per token
use. A slot is a WireGuard peer with its own address and private key.

* An installer picks a random slot and enrolls through it. When the server refuses the slot
  (403 with the header `X-Limdm-Slot: refused`: used, ending, revoked or of another token) or
  the network fails, it tries the next one. Every slot gets 6 seconds per endpoint address
  for its first handshake. A bad token answers 401; other 403 answers (TPM) end the attempts.
* Behind a full tunnel VPN the agent routes the slot's UDP past the VPN
  ([Other VPNs](troubleshooting.md#other-vpns)). When a slot gets no handshake that way,
  `limdm-agent enroll --bundle` tries the same slot and address once more through the VPN
  and keeps the bypass off for the following slots and for the device tunnel of the same
  run.
* A slot enrolls only with its own token and reaches only the enrollment routes.
* During enrollment the device makes its own WireGuard key and gets its own address. The
  slot is used up.
* The same WireGuard key, certificate key and token within 10 minutes get the same answer
  again without a second token use, so an answer lost on the way strands nothing.
* All slots end with the token, also when you revoke it. The last use ends the other slots.

The bundle holds the token and the bootstrap keys: treat it like the token. It is deleted
after a successful enrollment unless you keep it on purpose.

## Install commands

**Add device** offers the bundle as `limdm-enroll-<id>.json` and a one line command that
hands the file to root and runs the console installer with it:

```sh
sudo chown root:root limdm-enroll-1a2b3c4d.json && sudo chmod 600 limdm-enroll-1a2b3c4d.json && \
  curl -fsSL https://mdm.example.com/install.sh | LIMDM_BUNDLE=limdm-enroll-1a2b3c4d.json sudo --preserve-env=LIMDM_BUNDLE sh
```

`install.sh` with `LIMDM_BUNDLE`:

* takes only a bundle that is root's, not writable by group or others and not a symbolic
  link,
* checks the bundle's CA fingerprint and tunnel server against the ones pinned in the script,
* refuses an approved agent release older than 0.44.0 before it writes anything,
* writes `bundle =` into `/etc/limdm/enroll.conf` and skips the token check (the agent port is
  not reachable before the tunnel),
* deletes the bundle after enrolling unless `LIMDM_KEEP_BUNDLE=true`,
* enables and starts the service also when the enrollment failed, then reports the failure.

On a device that has its tunnel already it installs nothing and exits 0 with a note.

Other ways with the same bundle:

* `sudo limdm-agent enroll --bundle FILE [--keep-bundle]` with the agent installed (`-` reads
  the bundle from standard input).
* `sudo LIMDM_RELEASE_PUBLIC_KEY=<hex> sh install-agent.sh <package> --bundle FILE
  [--keep-bundle]` for offline installs. Place `limdm_<version>_SHA256SUMS` and
  `limdm_<version>_SHA256SUMS.sig` of the same release next to the package; without them the
  script stops.
* Mass deployment: `bundle = /path/to/limdm-enroll.json` in `/etc/limdm/enroll.conf`
  instead of `server`, `fingerprint` and `token`
  ([enroll.conf](../installation/agent/enrollment.md#mass-deployment-enrollconf)). The bundle
  is removed together with `enroll.conf`.

All of them need the `wireguard` kernel module and iproute2 on the device.

## Moving an existing fleet

Turning the hub on cuts off every device without a tunnel at once: those agents keep
calling port 8444, which is now closed outside the tunnel. Plan the change:

1. Update every server instance to 0.44.0 or newer and every agent to 0.44.0 or newer.
2. Switch the [offline lock](../installation/desktop-login.md#offline-lock) off, or extend it,
   for the time of the change: devices cannot check in until they enrolled again.
3. Enable the hub ([Server](server.md#enable-the-hub)).
4. Create an enrollment token with enough uses and download its bundle.
5. Run the bundle installer (`install.sh` with `LIMDM_BUNDLE`, or
   `limdm-agent enroll --bundle`) on the enrolled devices, for example with your
   configuration management. No release in the console is needed: the agent takes a bundle
   without one when its CA fingerprint matches `/etc/limdm/ca.crt` (the same server) and the
   device has no tunnel yet. Anything else still needs the release in the console (**More
   actions**, **Agent**, **Allow uninstall for 1 hour**, then one check in) or
   `--force-reenroll` (reported to IT).
6. Each device enrolls again under a new record. **Settings, WireGuard** counts the
   devices still without a tunnel and leaves replaced records out. Retire the old records
   afterwards.
7. Switch the offline lock back on.

After an enrollment `limdm-agent enroll --bundle` restarts a running agent itself (about 10
seconds) to pick up the new identity. When the service was not running, the watchdog starts
it within 5 minutes. `systemctl restart limdm-agent` is
refused by design ([Troubleshooting](troubleshooting.md#agent-restart)).

## Retire, wipe and release

* The agent removes the tunnel and its key on release, retire and wipe.
* A retired device keeps its peer until the retire answer was delivered (then two minutes),
  at most until its certificate can no longer be renewed. A retired WireGuard device comes
  back only with a new bundle.
* A wiped device keeps its peer one hour for its final reports.
* A device deleted without retirement loses its peer at once.
* An enrollment that sends a WireGuard key a live peer already uses is refused (409).

## Outbound deny

With an outbound `deny` policy in the [firewall declaration](../library/security/firewall.md)
the agent keeps its way to the server open on its own:

* Enrolled: the firewall sync allows UDP to the tunnel endpoint (and, while a new tunnel from
  the server waits for its first handshake, to the previous one) and TCP to the agent URL
  inside the tunnel.
* Enrolling: `limdm-agent enroll --bundle` opens UDP to the bundle's endpoint addresses and
  TCP to the hub address and agent port in the firewall that drops (nft table `inet limdm`,
  firewalld policy `limdm-egress` or ufw). It records them in
  `/etc/limdm/enroll-egress.json`. The next successful firewall sync, which then carries the
  tunnel, closes them, at the latest after one hour.
