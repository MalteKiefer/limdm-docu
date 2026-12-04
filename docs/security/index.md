---
title: "Security"
description: "How LiMDM protects the console, the agent channel, the devices and the data."
sidebar_position: 1
---

# Security

How LiMDM protects the console, the agent channel, the devices and the data, and the security
features administrators use. ISO 27001 and BSI IT-Grundschutz certify an organisation's ISMS,
not a tool: LiMDM provides technical controls and evidence for Linux clients
([Compliance](../compliance/index.md)).

## Architecture

| Topic | Page |
|---|---|
| Agent channel: mTLS, TLS 1.3, private device CA, signed commands and items | [Agent channel and mTLS](../concepts/agent-channel.md) |
| Optional WireGuard transport: agent port only through a tunnel, peer identity from the socket, own nftables tables on hub and device | [WireGuard transport](../wireguard/index.md) |
| Console sessions, sign in, rate limits, sealed values | [Console security](console.md) |
| Roles and device scopes | [Roles and device scopes](../concepts/roles-and-scopes.md) |
| Tenant isolation | [Tenants](../concepts/tenants.md#tenant-isolation) |
| Four eyes approval | [Four eyes approval](../concepts/four-eyes.md) |
| Database | [Database](../installation/database.md) |
| Keyed, hash chained audit log | [Audit log](../concepts/audit-log.md) |
| Keys, HSM, rotation and compromise | [Keys and HSM](../installation/keys.md), [Key rotation and compromise](../operations/key-rotation.md) |
| Host hardening of the server | [Hardening the host](../installation/hardening.md) |
| Device protection and known limitations of the agent | [Device security](devices.md) |
| Privacy | [Privacy](privacy.md) |
| Reporting vulnerabilities | [Reporting vulnerabilities](reporting.md) |

## Security features

| Feature | Page |
|---|---|
| LUKS recovery keys, escrow, rotation | [Disk encryption](disk-encryption.md) |
| TPM 2.0 unlock | [TPM unlock](tpm.md) |
| Lock, lost mode and wipe | [Lost and stolen devices](lost-devices.md) |
| Audited remote support shell | [Remote shell](remote-shell.md) |
| Host firewall declaration | [`com.limdm.firewall`](../library/security/firewall.md) |
| Read only inventory of foreign firewall rules | [Firewall inventory](firewall-inventory.md) |
| Boot loader protection | [`com.limdm.bootloader`](../library/security/bootloader.md) |
| WLAN, 802.1X and VPN profiles, EAP-TLS device certificates | [Network profiles](network.md) |
| Console single sign on | [Single sign on](sso.md) |
| Console only through the WireGuard tunnel, break glass access | [Console access through the tunnel](../wireguard/console-access.md) |
| Desktop login through the identity provider | [Desktop login](../installation/desktop-login.md) |
