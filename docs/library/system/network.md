---
title: "com.limdm.network (list)"
description: "WLAN, wired 802.1X and VPN profiles for NetworkManager."
sidebar_position: 7
sidebar_label: "com.limdm.network (list)"
---

# `com.limdm.network` (list)

Console: **Network profiles**.

```json
{"profiles": [{"name": "office", "type": "wifi", "ssid": "Corp", "security": "wpa2-enterprise", "eap": {"method": "tls", "ca_cert": "corp-root", "server_domain": "radius.example.com"}}]}
```

WLAN (WPA2 and WPA3, personal and enterprise), wired 802.1X (EAP-TLS, PEAP, TTLS), WireGuard
and OpenVPN profiles as NetworkManager keyfiles; merged by profile name, at most 100. Fields
of a profile: `name`, `type`, `auto_connect`, `ssid`, `hidden`, `security`, `psk`, `eap`
(`method`, `identity`, `anonymous_identity`, `password`, `phase2`, `ca_cert`,
`server_domain`), `wireguard` (`interface`, `addresses`, `dns`, `mtu`, `peers` with
`public_key`, `preshared_key`, `endpoint`, `allowed_ips`, `persistent_keepalive`) and
`openvpn` (`content`). EAP pins a CA of a certificates item (`ca_cert`) and the server domain.
EAP-TLS uses a device certificate the server issues from its network CA. Secrets are masked
in the console, the audit log, the version history, the admin API, the desktop app and
`limdm blueprint`. Every field with its limits, the device side and the CRL for the RADIUS
server: [Network profiles](../../security/network.md).

Managed profiles follow the declaration; local edits do not survive. On Ubuntu, where
NetworkManager moves a locally changed profile to netplan, the agent resets managed WLAN,
EAP and WireGuard profiles to the declaration, so passphrase changes and removals apply
again, and OpenVPN profiles are imported once, removed ones are deleted from netplan too
(since 0.33.0). Retiring the device or removing the agent package removes the profiles
LiMDM deployed, with their secrets. An EAP-TLS certificate is revoked only after the agent
confirmed that it stored the replacement.

These profiles are for networks the device joins. The LiMDM tunnel itself (`limdm0`) is
not a profile: the agent keeps it unmanaged by NetworkManager
([WireGuard troubleshooting](../../wireguard/troubleshooting.md#networkmanager)).

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.network`

Console: **Network profiles**. WLAN, wired 802.1X, WireGuard and OpenVPN profiles; secrets stay masked in the console.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `profiles` | list of object | **Profiles** |  |
| `profiles[].name` | string | **Name** |  |
| `profiles[].type` | string | **Type** | one of `"wifi"` (WLAN), `"ethernet"` (Wired), `"wireguard"` (WireGuard), `"openvpn"` (OpenVPN) |
| `profiles[].auto_connect` | boolean | **Connect automatically** Not for OpenVPN. | default `true` |
| `profiles[].ssid` | string | **SSID** WLAN only. |  |
| `profiles[].hidden` | boolean | **Hidden network** |  |
| `profiles[].security` | string | **Security** WLAN: WPA2 or WPA3, personal or enterprise; wired: 802.1X. | one of `"wpa2-personal"` (WPA2 Personal), `"wpa3-personal"` (WPA3 Personal), `"wpa2-enterprise"` (WPA2 Enterprise), `"wpa3-enterprise"` (WPA3 Enterprise), `"802.1x"` (802.1X) |
| `profiles[].psk` | string | **Passphrase** WLAN personal; shown masked, kept when unchanged. | secret (sealed on the server) |
| `profiles[].eap` | object | **802.1X** |  |
| `profiles[].eap.method` | string | **Method** | one of `"tls"` (EAP-TLS (device certificate)), `"peap"` (PEAP), `"ttls"` (TTLS) |
| `profiles[].eap.identity` | string | **Identity** TLS: the device certificate's common name when empty. |  |
| `profiles[].eap.anonymous_identity` | string | **Anonymous identity** Outer identity for PEAP and TTLS. |  |
| `profiles[].eap.password` | string | **Password** PEAP and TTLS; empty asks the user. | secret (sealed on the server) |
| `profiles[].eap.phase2` | string | **Inner method** | one of `"mschapv2"` (MSCHAPv2), `"pap"` (PAP (TTLS only)) |
| `profiles[].eap.ca_cert` | string | **CA certificate (PEM)** Checks the RADIUS server. |  |
| `profiles[].eap.server_domain` | string | **Server domain** Expected domain of the RADIUS certificate. |  |
| `profiles[].wireguard` | object | **WireGuard** |  |
| `profiles[].wireguard.interface` | string | **Interface** wg- plus the profile name when empty. |  |
| `profiles[].wireguard.addresses` | list of string | **Addresses** CIDR, for example 10.8.0.2/32. |  |
| `profiles[].wireguard.dns` | list of string | **DNS** |  |
| `profiles[].wireguard.mtu` | integer | **MTU** 1280 to 9000, empty for the default. | max 9000 |
| `profiles[].wireguard.peers` | list of object | **Peers** |  |
| `profiles[].wireguard.peers[].public_key` | string | **Public key** |  |
| `profiles[].wireguard.peers[].preshared_key` | string | **Preshared key** | secret (sealed on the server) |
| `profiles[].wireguard.peers[].endpoint` | string | **Endpoint** host:port |  |
| `profiles[].wireguard.peers[].allowed_ips` | list of string | **Allowed IPs** CIDR networks routed through the tunnel. |  |
| `profiles[].wireguard.peers[].persistent_keepalive` | integer | **Keepalive (seconds)** | min 0; max 65535 |
| `profiles[].openvpn` | object | **OpenVPN** |  |
| `profiles[].openvpn.content` | string | **Configuration (.ovpn)** Inline certificates and keys allowed. |  |

<details>
<summary>Example payload</summary>

```json
{
  "profiles": [
    {
      "name": "office",
      "type": "wifi",
      "ssid": "Corp",
      "security": "wpa2-enterprise",
      "eap": {
        "method": "tls",
        "ca_cert": "corp-root",
        "server_domain": "radius.example.com"
      }
    },
    {
      "name": "guest",
      "type": "wifi",
      "ssid": "Corp Guest",
      "security": "wpa3-personal",
      "psk": "change me please",
      "auto_connect": false
    },
    {
      "name": "vpn",
      "type": "wireguard",
      "wireguard": {
        "addresses": [
          "10.8.0.2/32"
        ],
        "dns": [
          "10.8.0.1"
        ],
        "peers": [
          {
            "public_key": "xTIBA5rboUvnH4htodjb6e697QjLERt1NAB4mZqp8Dg=",
            "endpoint": "vpn.example.com:51820",
            "allowed_ips": [
              "10.0.0.0/8"
            ],
            "persistent_keepalive": 25
          }
        ]
      }
    }
  ]
}
```

</details>

