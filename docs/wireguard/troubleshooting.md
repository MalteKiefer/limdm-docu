---
title: "WireGuard troubleshooting"
description: "Check the management tunnel and fix conflicts with NetworkManager, other VPNs, systemd-networkd, host firewalls and NetBird."
sidebar_position: 5
---

# WireGuard troubleshooting

## Status {#status}

On the device:

* `limdm status` shows the line **Management tunnel**: `up, last handshake ...` or `down`.
  Without a tunnel the line is missing.
* `ip route get 10.88.0.1` (the hub address) must name `dev limdm0`. Any other interface means
  another route or policy rule takes the hub address ([Other VPNs](#other-vpns)).
* `sudo nft list table inet limdm_tunnel` shows the inbound filter of `limdm0`: established
  connections pass, everything else from the tunnel is dropped.
* `sudo wg show limdm0` (wireguard-tools) shows the peer, endpoint and last handshake.
* `journalctl -u limdm-agent` and the device's events in the console name what failed, for
  example `management tunnel limdm0 not up: ...` with the reason, or a missing kernel module
  (`modprobe wireguard`).

In the console the device's network tab shows the tunnel address and last handshake. With
several server instances a handshake on another instance shows as unknown.

On the server:

* `sudo nft list table inet limdm_wg` shows the hub filter
  ([nftables](server.md#nftables)).
* `sudo wg show limdmhub0` lists the peers and their handshakes.
* **Settings, WireGuard** counts the devices that still have no tunnel.

The agent checks the tunnel before each check in and poll and builds it again when the
interface is missing, has another address, or the kernel routes the hub address elsewhere.
A tunnel without a handshake for 3 minutes is built again with a fresh endpoint lookup.

| Symptom | Check |
|---|---|
| Plain token enrollment answers 400 `wg_public_key` | the server runs the hub: enroll with the bundle ([Enrollment](enrollment.md)) |
| Installer tries every slot and fails | UDP to the endpoint blocked on the way, a used or revoked token, or the bundle of another server; check the UDP port in the host firewall ([below](#firewalld-and-ufw)) |
| Handshake works, check in times out | the host firewall drops the agent port on the hub interface ([below](#firewalld-and-ufw)) |
| Event "the server address ... lies in the network ..." | a device network uses the pool: choose a `LIMDM_WG_POOL` no device network uses |
| Event "inbound filter not loaded" | nftables is missing; the agent installs it within an hour, or install `nftables` yourself |
| Server refuses to start after a pool or port change | devices have a tunnel: see [Turning it off](server.md#turning-it-off) |
| Event "routing past other VPNs not set up ..." | a rule or the table 4242 route could not be set: the reason follows in the event; the tunnel works with normal routing ([Other VPNs](#other-vpns)) |
| Event "... got no handshake within 3m0s with its UDP routed past the other VPN ..." | the bypassed UDP is dropped (kill switch, a hub that answers only the VPN's addresses): the tunnel now runs through the VPN; add an exception or set `wg_bypass: false` ([Other VPNs](#other-vpns)) |
| Event "... its UDP to ... goes through the other VPN, not past it ...: the reverse path filter ..." | strict `rp_filter` on the uplink without nftables: install `nftables` |
| Event "... firewall mark not set ..." | the WireGuard netlink call failed: without the mark the encrypted UDP follows normal routing; rule 43 still keeps the hub address on `limdm0` |
| Event "... NetworkManager drop in ..." or "NetworkManager still manages it ..." | see [NetworkManager](#networkmanager) |
| Event "... removed since the last check (another program or the network configuration), restored" | another program removed a rule, the mark or the drop in; on networkd hosts see [systemd-networkd](#systemd-networkd) |
| `install-agent.sh` stops with "place limdm_..._SHA256SUMS ..." | put `limdm_<version>_SHA256SUMS` and `limdm_<version>_SHA256SUMS.sig` of the release next to the package |

## Agent restart {#agent-restart}

`systemctl restart limdm-agent` is refused: the unit has `RefuseManualStop` as tamper
protection, and a restart includes a stop. You do not need it after an enrollment:
`limdm-agent enroll --bundle` restarts a running agent itself (about 10 seconds), and when the service was not
running, the watchdog timer starts it within 5 minutes. Check with `limdm status`.

## NetworkManager {#networkmanager}

The agent creates `limdm0` with iproute2, not through NetworkManager, so servers and minimal
installs work too.

Since 0.45.0 the agent writes `/etc/NetworkManager/conf.d/90-limdm-tunnel.conf` (only where
`/etc/NetworkManager` exists):

```
[keyfile]
unmanaged-devices+=interface-name:limdm0
```

and reloads the configuration (`nmcli general reload conf`, else
`systemctl reload NetworkManager`). NetworkManager then leaves `limdm0` alone, and GNOME does
not show it, since desktops hide unmanaged devices. This holds by default: a configuration
that manages `limdm0` anyway is reported, see below. The file goes with the tunnel (release,
retire, wipe). Check with `nmcli device status`: `limdm0` shows as `unmanaged`. A later
conf.d file that sets `unmanaged-devices=` without `+=` replaces the list; when NetworkManager
manages `limdm0` anyway, or a runtime override such as `nmcli device set limdm0 managed yes`,
the agent reports a device event once, naming the overriding file where it finds one. A
removed drop in is restored at the next check and reported as a device event.

With agents 0.44.x the desktop may list `limdm0` as a connection. Leave it alone: when
NetworkManager or a user takes the interface down or flushes its route, the agent builds it
again at the next check in.

## Other VPNs {#other-vpns}

The tunnel carries only the hub address. Its encrypted UDP packets must reach the hub
endpoint; how they get there next to another VPN depends on the kind of VPN.

Since 0.45.0 the agent keeps both paths apart with two policy routing rules (a layout close
to Tailscale's):

* **Hub traffic into `limdm0`.** The rule `to <hub address> lookup main` (preference 43) runs
  before the tables of Tailscale, NetBird, wg-quick and NetworkManager WireGuard connections,
  so they cannot capture the hub address. It is set on every device with a tunnel.
* **Encrypted packets past a catch all tunnel route.** `limdm0` sets the firewall mark
  `0x1092` (4242) on its UDP packets. The rule `fwmark 0x1092 lookup 4242` (preference 42)
  sends them through table 4242, which holds one route: the hub endpoint through the physical
  uplink. An unmarked `ip route get` to the endpoint decides whether to bypass: only when that
  route goes through a tunnel interface, is a catch all route (`ip route get fibmatch`: IPv4
  /1 or shorter, as in `0.0.0.0/1` plus `128.0.0.0/1`, IPv6 /4 or shorter) and the endpoint
  is a public address. This covers full tunnel VPNs: OpenVPN with `redirect-gateway` (also
  `def1`), FortiClient, openfortivpn, openconnect and Cisco AnyConnect with a full tunnel,
  and route based NetworkManager VPNs, NetworkManager WireGuard included.
* **A VPN route for the endpoint is respected.** When the VPN routes the endpoint itself (a
  specific route, for example because the hub is reachable only through the corporate
  network), the agent sets no bypass and the packets go through the VPN.
* The table `inet limdm_tunnel` saves and restores the mark through conntrack, and the agent
  sets `net.ipv4.conf.all.src_valid_mark=1`, so a strict reverse path filter keeps the
  answers. `limdm-agent enroll --bundle` loads this table before it tries the slots.

The uplink is the default route of the main table through a gateway on an interface that is
no tunnel (the lowest metric wins), else a host route through a gateway on such an
interface. An interface counts as a tunnel by its type (tun, wireguard, ppp, ipip, sit, gre)
or when it is a tun or tap device; an interface backed by hardware (Ethernet, Wi-Fi, an LTE
modem) counts as uplink, a dummy interface never.

**Automatic fallback.** When the tunnel gets no handshake within 3 minutes after the bypass
was set, the agent builds it again without the bypass (the endpoint through normal routing,
that is through the VPN) and reports a device event. While it waits for the first handshake
the agent checks the tunnel every 60 seconds, independent of the poll interval, so the
tunnel is back through the VPN after about 3 to 6 minutes. The agent keeps the fallback
while it works and tries the bypass again when the uplink route or the endpoint changes,
after 24 hours and after an agent restart; behind a VPN that drops the bypassed UDP each of
these costs the same 3 to 6 minutes. When the tunnel also gets no handshake through the VPN,
the normal endpoint and tunnel fallback continues with the bypass. `limdm-agent enroll
--bundle` tries a slot once more without the bypass when it gets no handshake with it, and
keeps the bypass off for the following slots and for the device tunnel of the same run.

**Turning the bypass off.** `"wg_bypass": false` in `/etc/limdm/agent.json` (default
`true`) turns the bypass off on one device: the agent sets no rule 42 and no table 4242
route and removes those it set, and the WireGuard UDP follows normal routing as with 0.44.
Rule 43 and the NetworkManager drop in stay. The agent reads the setting at its start (after
a reboot or an agent update; `systemctl restart` is refused, see [Agent
restart](#agent-restart)). Use it for a policy that forbids UDP outside the VPN, or for a
hub that is reachable only through the VPN.

**Reserved numbers.** On devices with a tunnel the preferences 42 and 43, table 4242 and the
mark `0x1092` belong to the agent; do not use them for other rules. Rules and route carry
`protocol kernel`. The agent owns rule 42 exactly, preference 43 rules only for hub
addresses it knows, and empties table 4242 only while the device has a tunnel. Other rules at these
preferences, and routes in table 4242 of a device without a tunnel, stay.

Rules and route cover IPv4 and IPv6, are checked at every tunnel check and are removed with
the tunnel. After a boot table 4242 does not exist until the agent adds its route:
`ip route show table 4242` then prints `Error: ipv4: FIB table does not exist.`, and the
agent treats that as empty. When the uplink route is gone (the interface is down), table
4242 is emptied and the endpoint uses normal routing until an uplink is back. A rule 42 or
43, the mark or the NetworkManager drop in that disappears between two checks is restored
and reported as a device event; the table 4242 route is restored without an event, since
the kernel drops it with the uplink's address (sleep, roaming). These are device events,
not tamper audit entries: root on the device can suppress them. A failure is a device
event; the tunnel stays.

**Trade off.** With the bypass, the device's local network (and its operator) sees that the
device talks to the hub endpoint and when; the content stays encrypted by WireGuard. A
security policy that requires all traffic inside the corporate VPN needs either an exception
for this UDP flow, a VPN route for the endpoint (then the agent respects it) or
`wg_bypass: false`. A hub endpoint that answers only to the VPN's egress addresses needs
that route too.

Check on the device:

```bash
ip rule show                 # 43 always; 42 only while bypassing
ip route show table 4242     # the endpoint through the uplink (empty or "FIB table does not exist": no bypass)
ip route get 10.88.0.1       # dev limdm0
ip xfrm policy               # IPsec policies, see below
```

Limits:

* **IPsec is not bypassed.** strongSwan and libreswan (also through NetworkManager, and
  FortiClient in IPsec mode) select traffic by xfrm policy after routing, so the route in
  table 4242 does not help. With a policy for all traffic (`ip xfrm policy` shows
  `dst 0.0.0.0/0`), the WireGuard UDP is encapsulated in IPsec and works only when the IPsec
  gateway lets it through.

  A passthrough policy for UDP to the hub endpoint works only when the IPsec client has no
  virtual IP. A road warrior full tunnel with a virtual IP (strongSwan routes through table
  220 with the virtual IP as source) would send the UDP unencrypted with the virtual IP as
  source, which the uplink network drops, so the passthrough breaks a working setup. With a
  virtual IP let the IPsec gateway carry the UDP to the endpoint, or exclude the endpoint at
  the gateway (its traffic selectors). Without a virtual IP, a passthrough policy with
  strongSwan in `swanctl.conf` (endpoint 203.0.113.10:51820):

  ```
  connections {
    limdm-bypass {
      children {
        limdm-bypass {
          local_ts = 0.0.0.0/0[udp]
          remote_ts = 203.0.113.10/32[udp/51820]
          mode = pass
          start_action = trap
        }
      }
    }
  }
  ```

  or with libreswan in `/etc/ipsec.d/limdm-bypass.conf`:

  ```
  conn limdm-bypass
      type=passthrough
      authby=never
      left=%defaultroute
      leftprotoport=udp
      right=203.0.113.10
      rightprotoport=udp/51820
      auto=route
  ```

  NetworkManager strongSwan (charon-nm) and NetworkManager libreswan ignore `swanctl.conf`
  and `/etc/ipsec.d`: there only the gateway side helps.
* **Kill switches.** A kill switch that drops UDP outside its tunnel (Mullvad's nftables
  rules, enterprise clients with a kill switch or lockdown mode such as FortiClient, Cisco
  Secure Client, GlobalProtect always on) drops the bypassed packets. The tunnel then
  recovers through the VPN with the automatic fallback above, with an outage of 3 to 6
  minutes after each uplink or endpoint change, agent restart and every 24 hours. An
  exception for UDP to the address (every address the name resolves to) and port of
  `LIMDM_WG_ENDPOINT` avoids it; that port differs from `LIMDM_WG_LISTEN_PORT` behind NAT or
  a port forward. Consumer VPNs cannot except kernel WireGuard traffic, since their
  exceptions work per process: set `wg_bypass: false` there. A kill switch made of routes
  (ProtonVPN on Linux, not verified with the app) does not stop the bypass. NetworkManager
  and OpenVPN have no kill switch of their own.
* **No bypass**, the endpoint keeps normal routing: an endpoint with a private or
  100.64.0.0/10 address (the agent assumes it is reachable only through the corporate VPN),
  kernels without `ip route get fibmatch` (before 4.13), an uplink without a gateway (many
  LTE modems in raw IP mode), PPP and PPPoE uplinks (they count as tunnels) and multipath
  default routes.
* Without nftables and with a strict reverse path filter on the uplink (`rp_filter` 1), the
  agent sets no bypass and reports an event: the answers would be dropped. The agent
  installs nftables when it is missing.
* **Reverse path filter in the raw table.** An IPv6 reverse path filter in the raw table
  (`ip6tables -t raw` with `rpfilter`, firewalld before 0.9) runs before the mark is
  restored and drops the answers. Add an exception for UDP from the endpoint or use
  `--validmark`; otherwise the tunnel falls back through the VPN. The current firewalld
  (nftables `fib` rpfilter) runs after the restore and is fine.
* The mark must match exactly: a foreign rule that tests `0x1092` under a mask, or a program
  that rewrites the mark of the WireGuard packets, is not covered.
* busybox `ip` may lack `ip -6 rule`; the agent reports an event.
* `src_valid_mark` stays 1 after the tunnel is removed.
* **Overlapping networks.** Choose a pool that no VPN and no device network uses: a VPN
  that routes the pool collides with the hub address and the device's tunnel address.
* With agents 0.44.x a full tunnel VPN carries the WireGuard packets too; the tunnel then
  works only when the VPN lets UDP to the endpoint through.

## systemd-networkd {#systemd-networkd}

systemd-networkd removes routing policy rules and routes it did not create
(`ManageForeignRoutingPolicyRules=` and `ManageForeignRoutes=`, both on by default) when it
starts or reconfigures a link, which happens with every systemd upgrade. The agent's rules
and its table 4242 route carry `protocol kernel`, which networkd does not count as foreign
(not verified for every networkd version). When a device event "... removed since the last
check ..., restored" follows `systemctl restart systemd-networkd` on such a host (Ubuntu
server with netplan, Debian with networkd), set both to `no`, for example in
`/etc/systemd/networkd.conf.d/limdm.conf`:

```
[Network]
ManageForeignRoutingPolicyRules=no
ManageForeignRoutes=no
```

and run `systemctl restart systemd-networkd`.

## firewalld and ufw {#firewalld-and-ufw}

The hub never edits firewalld or ufw. An interface that firewalld puts in no zone lands in
the default zone, and ufw denies incoming traffic by default: the handshake works, but the
agent port on the hub interface is dropped. Open the UDP port publicly and on `limdmhub0`
only the agent port (plus the console ports with `LIMDM_WG_CONSOLE_ONLY`), as shown under
[Host firewall](server.md#host-firewall). Never put the hub interface into the `trusted`
zone.

On devices, firewalld and ufw need no change: the agent's own table `inet limdm_tunnel`
filters `limdm0`, and outgoing UDP is allowed by default. With an outbound `deny` policy the
agent opens the endpoint itself ([Outbound deny](enrollment.md#outbound-deny)).

## NetBird {#netbird}

On a server that also runs NetBird, `sudo nft list table inet limdm_wg` may show
`iifname "wt0" accept` rules: NetBird adds them to the hub table. They accept traffic
arriving on NetBird's interface `wt0`, also ahead of the hub's drops for that interface,
never traffic of `limdmhub0`, whose rules stay. The agent API still refuses every request
that does not come from a tunnel peer at the hub address. The hub reloads its table at
every sync, which drops them until NetBird adds them again. Nothing to do.
