---
title: "WireGuard hub on the server"
description: "Enable the WireGuard hub: environment variables, systemd drop in, firewall rules, several instances, hub key backup and turning it off."
sidebar_position: 2
---

# WireGuard hub on the server

Read [Enrollment](enrollment.md#moving-an-existing-fleet) before you start: turning the hub
on cuts off every device without a tunnel at once.

## Enable the hub

The hub runs only on host installs (deb, rpm, tarball), not in the Docker image.

1. Install nftables and iproute2 (the deb and rpm packages suggest them) and load the kernel
   modules at boot. The unit may not load modules itself:

   ```bash
   printf 'wireguard\nnf_tables\n' | sudo tee /etc/modules-load.d/wireguard.conf
   sudo modprobe wireguard && sudo modprobe nf_tables
   ```

2. Install the systemd drop in shipped with the package. It adds `CAP_NET_ADMIN` and
   `AF_NETLINK` to `limdm-server.service`; servers without the hub keep running without
   any capability. A start with the hub but without the drop in fails with a message that
   names it. The tarball ships the file as `packaging/limdm-server-wireguard.conf`.

   ```bash
   sudo install -D -m 0644 /usr/share/limdm/limdm-server-wireguard.conf \
     /etc/systemd/system/limdm-server.service.d/wireguard.conf
   sudo systemctl daemon-reload
   ```

3. Set the hub variables in `/etc/limdm-server/server.env`. `LIMDM_WG_ENDPOINT` switches
   the hub on. Remove `LIMDM_AGENT_LISTEN` (the packaged `server.env` sets it), so the
   agent listener binds the hub address:

   ```bash
   LIMDM_WG_ENDPOINT=mdm.example.com:51820
   #LIMDM_WG_POOL=10.88.0.0/16
   ```

4. Open the firewall ([below](#host-firewall)), then restart the server:
   `sudo systemctl restart limdm-server`.

5. Check **Settings, WireGuard**: it shows the hub state, the peers by kind and the
   devices that have no tunnel yet. Then move the devices
   ([Enrollment](enrollment.md#moving-an-existing-fleet)).

## Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `LIMDM_WG_ENDPOINT` | | `host:port` the devices send WireGuard packets to, written into every configuration. Set: the hub is on. Empty: the hub is off and nothing changes. |
| `LIMDM_WG_LISTEN_PORT` | `51820` | UDP port of the hub interface (1 to 65535). |
| `LIMDM_WG_POOL` | `10.88.0.0/16` | IPv4 network of the tunnel addresses, at most /30, inside one private range (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16). The server takes the first address (the hub address). It must not overlap an address or route of another interface of the host (refused at start). Choose a pool no device network uses either; the agent reports a hub address inside a network of the device as an event. |
| `LIMDM_WG_INTERFACE` | `limdmhub0` | Name of the hub interface, up to 15 letters, digits, `_`, `.` or `-`. Never `limdm0` (the agent's own tunnel), so a server that is also a managed device keeps both. An existing interface of another kind under the name is refused. |
| `LIMDM_WG_MTU` | `1420` | MTU of the hub interface and of admin configurations (1280 to 9000). |
| `LIMDM_WG_CONSOLE_ONLY` | `false` | `true` limits the console to admin peers ([Console access](console-access.md#console-only-through-the-tunnel)). Needs the hub. |
| `LIMDM_WG_TENANT_QUOTA` | `0` | Addresses one tenant may hold, live and quarantined. `0`: only the pool size with one tenant, 1000 per tenant with more than one (logged at start). |
| `LIMDM_WG_FORCE` | `false` | `true` for one start: turn the hub off, or change its listen port or pool, although devices have a tunnel ([Turning it off](#turning-it-off)). A start that needs it for nothing is refused, so it cannot stay in the file unnoticed. |

Related variables:

* `LIMDM_AGENT_LISTEN`: with the hub, the agent listener binds the hub address on port 8444
  by default. All addresses (`:8444`) are still accepted and logged (the nftables table
  keeps the port closed outside the tunnel); any other specific address is refused.
* `LIMDM_WG_REQUIRED` is implied by the hub and kept only for configurations that set it:
  `false` is refused with the hub, `true` is refused without it.
* `LIMDM_TRUSTED_PROXIES` and `LIMDM_AGENT_PROXY_PROTOCOL` ranges that overlap the pool are
  refused at start. With the hub the agent listener reads no PROXY header at all.

## nftables

The hub loads its own table `inet limdm_wg` and never touches another table (Docker,
firewalld, ufw keep theirs):

* Input from the hub interface reaches only the agent port of the hub address; admin peers
  also reach the console ports (the console listener and the port of `LIMDM_PUBLIC_URL`).
  Everything else from the tunnel is dropped, also SSH.
* Nothing is forwarded to or from the hub interface. This covers ports published by Docker.
* The host only answers into the tunnel and opens no connection to a device.
* No other interface may send pool addresses or reach the agent port.

Every sync (once a minute and at each change) reloads the table atomically and checks the
interface, its address, key, MTU and peers in the kernel, repairing what differs. Every 10
seconds the hub checks that the table is still loaded and loads it again after a flushed
ruleset or an nftables restart. When the table is gone and cannot be loaded, every peer is
taken off the interface until a load succeeds: the interface is never open without the
filter. Show it with `sudo nft list table inet limdm_wg`.

## Host firewall

Because the hub never edits firewalld, ufw or your own ruleset, open there only what the hub
needs: the UDP port publicly, and on the hub interface the agent port (plus the console
ports with `LIMDM_WG_CONSOLE_ONLY`). Never put the hub interface into a trusted zone or
allow everything on it: the host firewall stays a second layer. Port 8444 no longer needs
to be open to the internet.

firewalld:

```bash
sudo firewall-cmd --permanent --add-port=51820/udp
sudo firewall-cmd --permanent --new-zone=limdm
sudo firewall-cmd --permanent --zone=limdm --add-interface=limdmhub0
sudo firewall-cmd --permanent --zone=limdm --add-port=8444/tcp
sudo firewall-cmd --reload
```

ufw:

```bash
sudo ufw allow 51820/udp
sudo ufw allow in on limdmhub0 to 10.88.0.1 port 8444 proto tcp
```

Plain nftables (your own input chain with policy drop):

```
udp dport 51820 accept
iifname "limdmhub0" ip daddr 10.88.0.1 tcp dport 8444 accept
```

With `LIMDM_WG_CONSOLE_ONLY` add the console ports on the hub interface the same way. Adapt
the port, interface name and hub address when you changed `LIMDM_WG_LISTEN_PORT`,
`LIMDM_WG_INTERFACE` or `LIMDM_WG_POOL`.

## Pool and limits

* A tenant holds at most 1000 bootstrap slots; revoked ones count during their 10 minute
  quarantine (409).
* `LIMDM_WG_TENANT_QUOTA` caps the addresses of a tenant. Slots of revoked or expired tokens
  count during their quarantine, so creating and revoking tokens cannot hold addresses
  outside the share.
* While the hub runs, an account creates at most 30 enrollment tokens within 5 minutes and
  holds at most 5 console access peers (10 created within 5 minutes).
* Revoked addresses wait 10 minutes before they are handed out again. The retention job
  deletes revoked peers after 30 days; their audit entries stay.
* A full pool answers 503 with a clear text.

## Several instances

* Enable the hub only once every instance runs 0.44.0 or newer. An instance with the hub
  refuses to start while a live instance runs without it.
* All instances use the same endpoint, listen port, pool, console rule and interface name.
  An instance with other values refuses to start; stop all instances to change them.
* All instances use the same hub key, `wg-hub.key` in the shared CA directory. An instance
  with another key refuses to start.
* An instance without the hub that finds the hub on while it runs logs an error and answers
  the agent API with 503 (with `LIMDM_WG_CONSOLE_ONLY` also the console with 403, except the
  open paths) until it is restarted with the hub settings.
* Every instance runs its own hub interface with the same hub address. Behind a UDP load
  balancer keep each device on one instance (source IP stickiness).
* Handshakes shown in the console come from the instance that answers. A handshake on
  another instance shows as unknown.

## Backup and restore of the hub key

The hub's private key is `wg-hub.key` in the CA directory (`LIMDM_CA_DIR`). It is created at
the first start with the hub. Every device trusts its public key, and the key cannot be
pushed to devices: losing it means every device enrolls again.

* Back it up with the CA directory. The [backup archives](../operations/backup/index.md)
  include the CA directory; a new hub key triggers a backup like a key rotation.
* A restore of the CA directory brings it back. A server that finds no `wg-hub.key` creates
  a new one, and the database records the public key of the first one: an instance whose
  key differs from that record refuses to start.
* After a deliberate key change (the file lost or replaced) remove the record:
  `DELETE FROM settings WHERE key = 'wg_hub_key'`. Every device then enrolls again.
* The archive holds the key, not the hub settings. On a new host keep `LIMDM_WG_ENDPOINT`,
  the listen port and the address pool, the systemd drop in and the `modules-load.d` entry
  ([Keep outside the archive](../operations/backup/disaster-recovery.md#keep-outside-the-archive)).
  Devices dial the endpoint they know: with a DNS name repoint it to the new host; an IP
  literal must stay the same address. Agents take a new endpoint only over a tunnel that still
  reaches the server, so a changed endpoint after a restore strands the devices (the server
  logs a warning and audits `wg.endpoint_change` with the old and the new endpoint) until they
  enroll again.
* A restored server whose port or pool differs from the backup's host refuses to start and
  says so. Set the `LIMDM_WG_*` values of the backup's host; never use `LIMDM_WG_FORCE` after
  a restore, it revokes every tunnel peer outside the new pool for good.
* Review the admin peers after a restore before the hub port opens
  (`limdm-server wg-admin -env FILE list`): peers revoked after the backup are live again unless
  `-replay` revoked them ([Steps](../operations/backup/restore.md#steps)).
* `restore-test` checks that the archived `wg-hub.key` matches the hub key the peers use.

## Turning it off

* Turning the hub off, or changing its listen port or pool, while devices have a tunnel is
  refused at start: those agents reach the server only through the tunnel. Set
  `LIMDM_WG_FORCE=true` for one start to do it anyway. Peers outside a new pool are revoked;
  those devices enroll again with a token.
* A start with the hub off removes the hub interface and the table `inet limdm_wg`. When that
  cleanup fails (no `CAP_NET_ADMIN`) the start is refused, so keep the drop in until each
  host started once with the hub off.
* A hub started under a new `LIMDM_WG_INTERFACE` removes the interface of the old name first.

## Downgrade

A server downgrade to 0.43 strands every device with a tunnel (0.43 has no hub) and leaves
the table `inet limdm_wg` behind, which keeps the agent port closed outside the tunnel. After
the downgrade run `sudo nft delete table inet limdm_wg` and enroll the devices again with a
token.

The server offers no agent downgrade; the watchdog rolls back a failed update to the previous
version. Do not install an agent older than 0.44.0 by hand on a device with a tunnel. An agent
rolled back from 0.45 to 0.44 leaves its routing rules behind: see
[Agent 0.45](../operations/upgrades.md#agent-045).
