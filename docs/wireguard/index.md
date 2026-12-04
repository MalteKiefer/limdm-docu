---
title: "WireGuard transport"
description: "Agents reach the server only through a WireGuard tunnel: when to use it and how it works."
sidebar_position: 1
---

# WireGuard transport

Since 0.44.0 the server can run a WireGuard hub. With the hub on, agents reach the agent
API only through a WireGuard tunnel, and the only public LiMDM port for devices is one UDP
port. The hub is off by default: without `LIMDM_WG_ENDPOINT` nothing changes and agents
talk to port 8444 as before.

## When to use it

* The agent port (8444) should not be reachable from the internet. With the hub, port 8444
  is closed on every interface except the tunnel, and WireGuard answers no packet without a
  known key.
* Devices sit behind networks that allow UDP but where you do not want to expose a TLS
  service.
* Admins should reach the console only through the tunnel
  ([Console access](console-access.md)).

Keep the default when your agents already reach 8444 through a load balancer or VPN you
trust, when the server runs as the Docker image (the hub needs a host install), or when
devices run agents older than 0.44.0.

## How it works

```
 device                                         server host
 limdm-agent ── limdm0 ══ WireGuard, UDP 51820 ══ limdmhub0 ── limdm-server
 10.88.0.5/32                                   10.88.0.1 (hub address)
              └─── mTLS, TLS 1.3, inside the tunnel, to https://10.88.0.1:8444 ───┘
```

* **Hub.** The server creates the WireGuard interface `limdmhub0` and takes the first
  address of the pool `LIMDM_WG_POOL` (default `10.88.0.0/16`, so `10.88.0.1`). The agent
  listener binds that hub address.
* **Peers.** Every device, every enrolling installer and every admin gets one /32 of the
  pool and its own key. A device makes its private key itself; it never leaves the device.
  The server stores only public keys.
* **Slots.** A new enrollment token comes with an enrollment bundle. The bundle holds one
  bootstrap slot (its own peer and key) per token use, so installers running at the same
  time never share a key. A slot reaches only the enrollment routes and only with its own
  token ([Enrollment](enrollment.md)).
* **mTLS inside.** The tunnel replaces nothing: the agent still talks mTLS with its device
  certificate. A request counts as coming from a peer only when its connection arrived at
  the hub address; the peer is the far end of the socket. `X-Forwarded-For` and PROXY
  headers never name a peer. A device address works only with that device's certificate.
* **Device side.** The agent sets up `limdm0` with the kernel module and iproute2,
  independent of NetworkManager, so servers and minimal installs work too. It routes only
  the hub address into the tunnel, never the default route. An nftables table
  `inet limdm_tunnel` drops every connection the hub side opens towards the device: the
  device talks to the server, never the other way round.
* **Coexistence (0.45.0).** The agent hides `limdm0` from NetworkManager and routes its
  encrypted packets past catch all tunnel routes of full tunnel VPNs through the physical
  uplink (not past IPsec policies), respects a VPN route for the endpoint and falls back to
  normal routing when the bypass gets no handshake, while the hub address stays on `limdm0`.
  `"wg_bypass": false` in `/etc/limdm/agent.json` turns the bypass off on a device. The
  preferences 42 and 43, table 4242 and the mark `0x1092` are reserved
  ([Other VPNs](troubleshooting.md#other-vpns)).
* **Server side.** The hub keeps its own nftables table `inet limdm_wg`. Peers reach only
  the agent port of the hub address, admin peers also the console ports, nothing else of
  the host. Nothing is forwarded to or from the hub interface
  ([nftables](server.md#nftables)).
* **Changes reach the fleet.** Poll and check in answers carry the device's current tunnel,
  so a changed endpoint reaches every device. A new tunnel that gets no handshake within 3
  minutes is dropped and the agent goes back to the last working one. Behind a full tunnel
  VPN that drops the bypassed UDP this takes one more window: the first one falls back to
  routing through the VPN. The hub key cannot
  be changed this way: a device reaches the hub only with the key it has.

The console stays public unless `LIMDM_WG_CONSOLE_ONLY=true`.

## Requirements

Server:

* A host install (deb, rpm or tarball). The distroless container image has neither `ip`,
  `nft` nor the capability to run the hub.
* The kernel modules `wireguard` and `nf_tables`, loaded at boot.
* `nft` (nftables) and `ip` (iproute2). Without `nft` the hub refuses to start.
* The systemd drop in that grants `CAP_NET_ADMIN` and `AF_NETLINK`
  ([Enable the hub](server.md#enable-the-hub)).
* Every instance on 0.44.0 or newer before the hub goes on.

Device:

* Agent 0.44.0 or newer.
* The `wireguard` kernel module (part of every current distribution kernel) and iproute2.
* nftables for the inbound filter of `limdm0`. The agent installs it when it is missing (at
  most once an hour); until then the tunnel works without the filter and the agent reports
  an event.

## Pages in this section

* [Server](server.md): enable the hub, environment variables, firewall rules, several
  instances, backup of the hub key, turning it off.
* [Enrollment](enrollment.md): bundles and slots, install commands, moving an existing
  fleet onto the tunnel, outbound deny.
* [Console access](console-access.md): admin peers, `LIMDM_WG_CONSOLE_ONLY`, break glass
  access and split horizon DNS.
* [Troubleshooting](troubleshooting.md): tunnel status, NetworkManager, other VPNs,
  firewalld and ufw, NetBird.
