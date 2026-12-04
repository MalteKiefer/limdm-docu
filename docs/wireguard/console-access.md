---
title: "Console access through the tunnel"
description: "Admin peers, LIMDM_WG_CONSOLE_ONLY, break glass access with wg-admin and split horizon DNS."
sidebar_position: 4
---

# Console access through the tunnel

Admins can reach the console through the hub with their own WireGuard peer, an admin peer.
The console stays public by default; `LIMDM_WG_CONSOLE_ONLY=true` makes the tunnel the only
way in.

## Admin peers

**Settings, WireGuard** shows the hub state, your console access peers and
**Create access**. Every console account can create its own access:

* The server makes the private key, shows a wg-quick configuration once as text and as the
  file `limdm.conf`, and stores the key nowhere. Lost configurations are revoked and
  created again.
* Save it as `/etc/wireguard/limdm.conf` (mode 0600) and run `sudo wg-quick up limdm`, or
  import it into the WireGuard app. wg-quick names the interface after the file.
* The configuration routes only the hub address into the tunnel (`AllowedIPs` is the hub
  /32), nothing else of your traffic.
* An account holds at most 5 console access peers and creates at most 10 within 5 minutes.
* Everybody sees and revokes their own peers; a global admin sees and revokes all of them.

Console access ends with the account: when it is disabled, deleted, loses its role, moves to
another tenant, its tenant is disabled or deleted, or it turns inactive in the directory. It
also ends with the account's sessions (sign out everywhere, a credential reset or change, an
account edit).

The API has the same functions: `GET /api/v1/wireguard` (hub state, every role),
`GET` and `POST /api/v1/wireguard/admin-peers`, `DELETE /api/v1/wireguard/admin-peers/{id}`.

## Split horizon DNS

Open the console through the tunnel by its public name, never by the hub address: the
certificate, the OIDC redirect and WebAuthn are bound to the name. Let the name resolve to
the hub address on the admin's machine, with split horizon DNS or a line in `/etc/hosts`:

```
10.88.0.1 mdm.example.com
```

The configuration names the exact line in its comments.

## Console only through the tunnel

`LIMDM_WG_CONSOLE_ONLY=true` limits the console to admin peers.

* These paths stay open for everyone: `/healthz`, `/readyz`, `/install.sh`, `/scim/` and
  `/network/crl.pem`. `/metrics` stays open only without the opt in; scrape it through the
  tunnel then.
* The console listener must be reached directly through the tunnel: `LIMDM_LISTEN` on the
  hub address or on all addresses, no reverse proxy, and its own certificate
  (`LIMDM_TLS_CERT`, `LIMDM_TLS_KEY`). `LIMDM_TRUSTED_PROXIES` set together with the opt in
  is refused at start.
* Admin peers are recognised by the far end of the socket alone. With the opt in they pass
  the console's allowed and blocked networks, whatever their role: the tunnel is the only way
  in and authenticated by its key.
* There is no host exemption. A request from the hub address (the host itself, or a reverse
  proxy on it whose upstream is the hub address) counts as outside the tunnel.
* Open the console ports on the hub interface in the host firewall
  ([Host firewall](server.md#host-firewall)).

Without the opt in, admin peers are treated like anybody else: the console's allowed and
blocked networks apply to them. When an allow list is set, add the pool (for example
`10.88.0.0/16`) to let them in.

## Break glass

When nobody can reach the console, create access on the host itself (over SSH):

```bash
sudo limdm-server wg-admin -env /etc/limdm-server/server.env \
  -out /root/limdm.conf add alice@example.com
```

* `add LOGIN` prints a wg-quick configuration for that account with a key shown once, or
  writes it with `-out` to a new file with mode 0600. The account must be enabled and in an
  enabled tenant (403 otherwise).
* `list` shows the peers, `revoke ID` revokes one. `revoke` refuses a device's tunnel:
  retire or delete the device instead, so the agent releases itself.
* `-env FILE` reads the `LIMDM_*` settings, for example from
  `/etc/limdm-server/server.env`. The command needs the hub settings there and the hub key
  `wg-hub.key` in `LIMDM_CA_DIR`, so the server must have started with the hub once.

Copy the configuration to the admin's machine and use it like one from the console.
