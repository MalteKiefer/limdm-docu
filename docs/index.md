---
hide:
  - navigation
---

# Welcome to LiMDM

**Manage your Linux fleet the declarative way.** You describe the desired state once, every
device works towards it on its own, also offline, and reports back. Compliance checks map to
BSI IT-Grundschutz, CIS Benchmarks (Level 1 and 2) and ISO/IEC 27001:2022 Annex A.

LiMDM consists of `limdm-server` (console and agent API on PostgreSQL) and `limdm-agent` on
every device. Agent and server talk only over mTLS (TLS 1.3, private device CA, pinned
fingerprint).

<div class="grid cards" markdown>

-   :material-rocket-launch:{ .lg .middle } **Get started**

    ---

    One server and one device in about 15 minutes.

    [:octicons-arrow-right-24: Getting started](getting-started.md)

-   :material-lightbulb-on-outline:{ .lg .middle } **Understand the model**

    ---

    Declarations, library, blueprints, tenants, four eyes and the audit log.

    [:octicons-arrow-right-24: Concepts](concepts/index.md)

-   :material-server:{ .lg .middle } **Install**

    ---

    The server, then the agent on Debian, Ubuntu, Fedora, SUSE, Arch, Alpine and Proxmox VE.

    [:octicons-arrow-right-24: Installation](installation/index.md)

-   :material-book-open-variant:{ .lg .middle } **Configure devices**

    ---

    Every library item with example, fields and per distribution behaviour.

    [:octicons-arrow-right-24: Library reference](library/index.md)

-   :material-shield-check-outline:{ .lg .middle } **Stay compliant**

    ---

    The full check catalog, frameworks and evidence exports.

    [:octicons-arrow-right-24: Compliance](compliance/index.md)

-   :material-api:{ .lg .middle } **Automate**

    ---

    The admin API with an interactive reference.

    [:octicons-arrow-right-24: API](api/index.md)

</div>

!!! note "Status"
    LiMDM is young. Server and agent run on a Debian 13 installation; desktop features (login,
    disk recovery keys, desktop helper) are not yet verified on every desktop. See
    [Limitations](#limitations).

!!! tip "Found a security issue?"
    Write to [security@limdm.com](mailto:security@limdm.com) or use
    [GitHub private vulnerability reporting](https://github.com/MalteKiefer/limdm/security/advisories/new).
    Details: [Reporting vulnerabilities](security/reporting.md).

## Features

* **Library items and blueprints.** Reusable, strictly validated configuration items
  (packages, updates, firewall, SSH, sudo, polkit, package sources, certificates, proxy,
  printers, WLAN and VPN profiles, dconf, local accounts, screen lock and more) are assigned
  through blueprints with nested conditions and inheritance. Every change is versioned with
  diff, review step, rollback and restore. File content and firewall rules can be templates
  rendered per device; scripts run on a schedule. See [Concepts](concepts/index.md).
* **Patch management:** update rules per source (OS security, all OS updates, vendor
  repositories, Flatpak), update rings with waves, deferral, pause and approval, pending
  updates and CVEs per device and fleet wide, package hold and downgrade. See
  [Patch management](patching/index.md).
* **Host firewall** on ufw, firewalld and nftables (Alpine) with zones and optional outbound
  filtering, and a read only inventory of every rule on the device. See
  [Firewall inventory](security/firewall-inventory.md).
* **Containers and VMs** (Docker, Podman, LXC, LXD, Incus, Proxmox, libvirt) per device, with
  start, shut down and restart behind a policy switch. See [Containers and VMs](console/workloads.md).
* **Proxmox VE** nodes are recognised and handled with full upgrades and protected packages.
  See [Proxmox VE](installation/agent/proxmox.md).
* **Compliance** with automatic remediation, grace periods, automatic lock, custom checks,
  risk exceptions, compliance history and CSV evidence for auditors. See
  [Compliance](compliance/index.md).
* **Device commands** for lock and unlock, lost mode, wipe, restart, scripts, updates,
  software removal, local accounts, log collection and an audited remote support shell.
  Every command is signed with Ed25519 and checked by the agent before it runs. See
  [Commands](concepts/commands.md).
* **Single sign on** for the console (OIDC, for example Google Workspace) and for the
  desktop login. See [Single sign on](security/sso.md) and
  [Desktop login](installation/desktop-login.md).
* **Directory** sync via SCIM 2.0 or the Google Directory API. See [Directory](concepts/directory.md).
* **Software store** in the desktop app: a curated catalog from Flathub and vendor
  repositories, requests for other apps and approval in the console. See
  [Software catalog](console/software/index.md).
* **Notifications** to email, Slack, Discord and signed webhooks. See
  [Notifications](operations/notifications.md).
* **Disk encryption recovery keys** created on the device with the user's passphrase,
  escrowed and sealed on the server, optional TPM 2.0 binding. See
  [Disk encryption](security/disk-encryption.md).
* **Log management** for journal, container and file logs of the devices, with search,
  alerts and an encrypted archive. See [Log management](operations/logs/index.md).
* **Governance:** roles (admin, helpdesk, auditor) with device scopes, multi tenancy, a keyed
  and hash chained audit log, key rotation without enrolling devices again and an optional
  PKCS#11 HSM. See [Roles and device scopes](concepts/roles-and-scopes.md),
  [Tenants](concepts/tenants.md) and [Audit log](concepts/audit-log.md).
* **Integrations:** admin REST API with OpenAPI, Prometheus metrics, several server
  instances behind a load balancer. See [Admin API](api/index.md) and
  [High availability](installation/high-availability.md).
* **Agent self updates** with signed checksums and automatic rollback; packages for deb,
  rpm, Arch and Alpine, systemd and OpenRC. See [Agent updates](installation/agent/updates.md).
* **Six languages** in console, server, desktop app and command line: German, English,
  French, Spanish, Italian, Russian. See [Languages and translation](development/i18n.md).

## Supported distributions

| Family | Distributions | Packages |
|---|---|---|
| Debian | Debian 12 and later, Ubuntu 22.04 and later and its flavours, Mint 21 and later and LMDE, Pop!_OS 22.04 and later, Zorin, elementary OS, TUXEDO OS, KDE neon, AnduinOS, Kali | `.deb` |
| Debian | Proxmox VE 8 and 9 | `.deb` |
| Fedora | Fedora, Nobara, CentOS Stream 9 and later, RHEL, Rocky and Alma 9 and later (not the Atomic variants) | `.rpm` |
| SUSE | openSUSE Leap 16, openSUSE Tumbleweed, SLES and SLED 16 | `.rpm` |
| Arch | Arch (also installed with Omarchy), Manjaro, BigLinux, EndeavourOS, Garuda, CachyOS | `.pkg.tar.zst` |
| Alpine | Alpine 3.17 and later | `.apk` |

The agent needs OpenSSL 3, architectures are amd64 and arm64. Feature differences per family:
[Supported distributions](installation/agent/distributions.md). The server runs from deb or
rpm packages, a tar.gz or the container image ([Installation](installation/index.md#supported-systems)).

## Limitations

* Desktop login, the desktop helper and LUKS escrow still need testing on real GNOME and
  KDE desktops (GDM, SDDM, lock screen, SELinux context of `pam_exec` on Fedora).
* The BSI mapping is at module level; requirement IDs and the mapping to Grundschutz++
  (BSI Standard 300-1) need review by an information security officer.
* Official CIS Benchmarks exist for Ubuntu and Debian; Fedora uses the RHEL
  recommendations as reference.
* Server keys can live in a PKCS#11 HSM only with the separate `-tags pkcs11` build. Agent
  keys live in the TPM 2.0 when one exists, else in a file; the TPM attestation does not
  check the EK certificate against vendor roots.
* The client secret of the desktop login declaration is sealed on the server but stored in
  plain text on the device (0600, root only).
* SUSE support, TPM binding and printers are not yet verified on real SUSE, TPM and CUPS
  systems.

## Source

LiMDM is open source under the [MIT License](license.md):
[github.com/MalteKiefer/limdm](https://github.com/MalteKiefer/limdm).
