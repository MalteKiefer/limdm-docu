---
title: "Check catalog"
description: "Every built in check of the catalog with its framework references."
sidebar_position: 2
---

# Check catalog

Every built in check of catalog version `2026.11.3`, read from the agent's catalog (`internal/agent/checks.go`). CIS numbers refer to the CIS Ubuntu Linux 24.04 LTS Benchmark v1.0.0; BSI to the IT-Grundschutz-Kompendium Edition 2023; ISO to ISO/IEC 27001:2022 Annex A. The mapping is explained in [Framework mapping](frameworks.md), levels and results in [Compliance](index.md).

| Check | Title | Level | Remediation |
|---|---|---|---|
| `agent.osquery` | osquery inventory source installed | 1 | the agent installs osquery, retried hourly; `na` on Arch and Alpine |
| `os.supported` | Operating system version is supported | 1 | none; minimum from `com.limdm.osversion` |
| `updates.auto` | Automatic updates are declared | 1 | declare `com.limdm.updates` |
| `updates.security` | Security updates are installed | 1 | installed in the maintenance window of `com.limdm.updates` |
| `updates.security_age` | No security update pending longer than allowed | 1 | installed in the maintenance window; the limit is `security_max_days` of `com.limdm.updates` (14 days when unset) |
| `updates.reboot` | No pending reboot older than 7 days | 1 | reboot in the maintenance window |
| `disk.encryption` | System disk is encrypted | 1 | none (needs reinstallation with LUKS) |
| `firewall.active` | Host firewall is active | 1 | yes |
| `mac.enabled` | Mandatory access control is enabled (AppArmor/SELinux) | 1 | none |
| `mac.enforcing` | Mandatory access control is enforcing | 2 | none |
| `disk.recovery` | Disk encryption recovery keys are escrowed | 1 | the desktop helper asks the user; `na` without escrow declared |
| `disk.tpm` | LUKS volumes are bound to the TPM | 1 | bound with the next recovery key rotation or `limdm-agent recovery-key --all` (with a PIN the user runs it) |
| `agent.tpm_key` | Device key is held in the TPM | 2 | the next certificate renewal creates the key in the TPM; `na` without TPM 2.0 |
| `boot.password` | Boot loader is password protected | 1 | via `com.limdm.bootloader`; GRUB: superuser with password; systemd-boot and Limine: editor off (they have no password); extlinux: `ALLOWOPTIONS 0`; unified kernel image with Secure Boot and a `.cmdline` section: passes when no other loader is found; GRUB and the editors are checked together, one failing fails the check; no supported loader: not applicable |
| `boot.secureboot` | Secure Boot is enabled | 2 | none |
| `kernel.aslr` | Full ASLR is enabled | 1 | yes (sysctl) |
| `kernel.ptrace` | ptrace is restricted | 1 | yes (sysctl; a stricter value is kept) |
| `kernel.coredumps` | Core dumps are restricted | 1 | yes (sysctl) |
| `kernel.dmesg` | Kernel log and pointers are restricted | 2 | yes (sysctl) |
| `net.forwarding` | IP forwarding is disabled | 1 | yes (sysctl) |
| `net.redirects` | ICMP redirects and source routing are disabled | 1 | yes (sysctl) |
| `net.tcp` | TCP SYN cookies, martian logging, broadcast ICMP ignored | 1 | yes (sysctl) |
| `modules.filesystems` | Unused filesystems are disabled | 1 | yes (modprobe) |
| `modules.udf` | UDF is disabled | 2 | yes (modprobe) |
| `modules.usbstorage` | USB mass storage is blocked | 2 | yes (modprobe) |
| `modules.netproto` | Unused network protocols are disabled | 2 | yes (modprobe) |
| `ssh.baseline` | SSH server is hardened | 1 | yes, `sshd -t` with rollback |
| `ssh.crypto` | SSH offers no weak algorithms or host keys | 1 | yes, `sshd -t` with rollback |
| `ssh.strict` | SSH allows keys only and no forwarding | 2 | yes, `sshd -t` with rollback |
| `accounts.empty_passwords` | No accounts with empty passwords | 1 | yes (such accounts are locked) |
| `accounts.uid0` | Only root has UID 0 | 1 | none |
| `accounts.admins` | Admin rights only for centrally approved users | 1 | none; central login syncs its own users, other members of the admin group are reported; `na` without central login |
| `accounts.pwquality` | Password quality (minimum length 14) | 1 | yes |
| `auth.sso` | Desktop login through the central identity provider | 1 | yes (PAM); `na` without desktop login declared |
| `time.sync` | Time synchronisation is active | 1 | yes |
| `logging.journald` | System log is persistent | 1 | yes |
| `logging.sudo` | sudo logs and uses a PTY | 1 | yes |
| `logging.auditd` | auditd is active with LiMDM rules | 2 | yes |
| `desktop.screenlock` | Screen lock on idle is enforced | 1 | yes |

## References per check

### `agent.osquery`

osquery inventory source installed. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.5.9, A.8.9
* **Remediation:** the agent installs osquery, retried hourly; `na` on Arch and Alpine

### `os.supported`

Operating system version is supported. Level 1.

* **CIS:** 1.2.2.1 Ensure updates, patches, and additional security software are installed
* **BSI:** SYS.2.1, OPS.1.1.3, SYS.2.3.A4
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** none; minimum from `com.limdm.osversion`

### `updates.auto`

Automatic updates are declared. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1, OPS.1.1.3, SYS.2.1.A3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8, A.8.32
* **Remediation:** declare `com.limdm.updates`

### `updates.security`

Security updates are installed. Level 1.

* **CIS:** 1.2.2.1 Ensure updates, patches, and additional security software are installed
* **BSI:** SYS.2.1, SYS.2.3, OPS.1.1.3, SYS.2.3.A4, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** installed in the maintenance window of `com.limdm.updates`

### `updates.security_age`

No security update pending longer than allowed. Level 1.

* **CIS:** none
* **BSI:** OPS.1.1.3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** installed in the maintenance window; the limit is `security_max_days` of `com.limdm.updates` (14 days when unset)

### `updates.reboot`

No pending reboot older than 7 days. Level 1.

* **CIS:** none
* **BSI:** OPS.1.1.3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** reboot in the maintenance window

### `disk.encryption`

System disk is encrypted. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1, CON.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.8.24, A.7.10
* **Remediation:** none (needs reinstallation with LUKS)

### `firewall.active`

Host firewall is active. Level 1.

* **CIS:** 4.1.1 Ensure a single firewall configuration utility is in use; 4.2.3 Ensure ufw service is enabled
* **BSI:** SYS.2.1, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** yes

### `mac.enabled`

Mandatory access control is enabled (AppArmor/SELinux). Level 1.

* **CIS:** 1.3.1.1 Ensure AppArmor is installed; 1.3.1.2 Ensure AppArmor is enabled in the bootloader configuration
* **BSI:** SYS.2.3, SYS.1.3, SYS.2.3.A8
* **ISO/IEC 27001 Annex A:** A.8.7, A.8.9
* **Remediation:** none

### `mac.enforcing`

Mandatory access control is enforcing. Level 2.

* **CIS:** 1.3.1.4 Ensure all AppArmor profiles are enforcing
* **BSI:** SYS.2.3, SYS.1.3, SYS.2.3.A8
* **ISO/IEC 27001 Annex A:** A.8.7, A.8.9
* **Remediation:** none

### `disk.recovery`

Disk encryption recovery keys are escrowed. Level 1.

* **CIS:** none
* **BSI:** CON.1
* **ISO/IEC 27001 Annex A:** A.8.24, A.8.13
* **Remediation:** the desktop helper asks the user; `na` without escrow declared

### `disk.tpm`

LUKS volumes are bound to the TPM. Level 1.

* **CIS:** none
* **BSI:** CON.1, SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.24, A.7.10
* **Remediation:** bound with the next recovery key rotation or `limdm-agent recovery-key --all` (with a PIN the user runs it)

### `agent.tpm_key`

Device key is held in the TPM. Level 2.

* **CIS:** none
* **BSI:** CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24, A.5.17
* **Remediation:** the next certificate renewal creates the key in the TPM; `na` without TPM 2.0

### `boot.password`

Boot loader is password protected. Level 1.

* **CIS:** 1.4.1 Ensure bootloader password is set; 1.4.2 Ensure access to bootloader config is configured
* **BSI:** SYS.2.1, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.9
* **Remediation:** via `com.limdm.bootloader`; GRUB: superuser with password; systemd-boot and Limine: editor off (they have no password); extlinux: `ALLOWOPTIONS 0`; unified kernel image with Secure Boot and a `.cmdline` section: passes when no other loader is found; GRUB and the editors are checked together, one failing fails the check; no supported loader: not applicable

### `boot.secureboot`

Secure Boot is enabled. Level 2.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.8.9
* **Remediation:** none

### `kernel.aslr`

Full ASLR is enabled. Level 1.

* **CIS:** 1.5.1 Ensure address space layout randomization is enabled
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `kernel.randomize_va_space` = `2`

### `kernel.ptrace`

ptrace is restricted. Level 1.

* **CIS:** 1.5.2 Ensure ptrace_scope is restricted
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (sysctl; a stricter value is kept)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `kernel.yama.ptrace_scope` = `1`

### `kernel.coredumps`

Core dumps are restricted. Level 1.

* **CIS:** 1.5.3 Ensure core dumps are restricted
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9, A.8.12
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `fs.suid_dumpable` = `0`

### `kernel.dmesg`

Kernel log and pointers are restricted. Level 2.

* **CIS:** none
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `kernel.dmesg_restrict` = `1`
    * `kernel.kptr_restrict` = `2`

### `net.forwarding`

IP forwarding is disabled. Level 1.

* **CIS:** 3.3.1 Ensure ip forwarding is disabled
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `net.ipv4.ip_forward` = `0`
    * `net.ipv6.conf.all.forwarding` = `0`

### `net.redirects`

ICMP redirects and source routing are disabled. Level 1.

* **CIS:** 3.3.5 Ensure ICMP redirects are not accepted; 3.3.2 Ensure packet redirect sending is disabled; 3.3.8 Ensure source routed packets are not accepted
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `net.ipv4.conf.all.accept_redirects` = `0`
    * `net.ipv4.conf.all.accept_source_route` = `0`
    * `net.ipv4.conf.all.secure_redirects` = `0`
    * `net.ipv4.conf.all.send_redirects` = `0`
    * `net.ipv4.conf.default.accept_redirects` = `0`
    * `net.ipv4.conf.default.accept_source_route` = `0`
    * `net.ipv4.conf.default.secure_redirects` = `0`
    * `net.ipv4.conf.default.send_redirects` = `0`
    * `net.ipv6.conf.all.accept_redirects` = `0`
    * `net.ipv6.conf.all.accept_source_route` = `0`
    * `net.ipv6.conf.default.accept_redirects` = `0`
    * `net.ipv6.conf.default.accept_source_route` = `0`

### `net.tcp`

TCP SYN cookies, martian logging, broadcast ICMP ignored. Level 1.

* **CIS:** 3.3.10 Ensure tcp syn cookies is enabled; 3.3.9 Ensure suspicious packets are logged; 3.3.4 Ensure broadcast ICMP requests are ignored
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** yes (sysctl)
* **Desired values** (written to one managed sysctl drop in for the group):

    * `net.ipv4.conf.all.log_martians` = `1`
    * `net.ipv4.conf.default.log_martians` = `1`
    * `net.ipv4.icmp_echo_ignore_broadcasts` = `1`
    * `net.ipv4.icmp_ignore_bogus_error_responses` = `1`
    * `net.ipv4.tcp_syncookies` = `1`

### `modules.filesystems`

Unused filesystems are disabled. Level 1.

* **CIS:** 1.1.1.1-1.1.1.5 Ensure cramfs, freevxfs, hfs, hfsplus, jffs2 kernel modules are not available
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (modprobe)
* **Desired values** (written to one managed modprobe drop in for the group):

    * `cramfs` = ``
    * `freevxfs` = ``
    * `hfs` = ``
    * `hfsplus` = ``
    * `jffs2` = ``

### `modules.udf`

UDF is disabled. Level 2.

* **CIS:** 1.1.1.8 Ensure udf kernel module is not available
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (modprobe)
* **Desired values** (written to one managed modprobe drop in for the group):

    * `udf` = ``

### `modules.usbstorage`

USB mass storage is blocked. Level 2.

* **CIS:** 1.1.1.9 Ensure usb-storage kernel module is not available
* **BSI:** SYS.2.1, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.7.10, A.8.12
* **Remediation:** yes (modprobe)
* **Desired values** (written to one managed modprobe drop in for the group):

    * `uas` = ``
    * `usb-storage` = ``

### `modules.netproto`

Unused network protocols are disabled. Level 2.

* **CIS:** 3.2.1-3.2.4 Ensure dccp, sctp, rds, tipc kernel modules are not available
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** yes (modprobe)
* **Desired values** (written to one managed modprobe drop in for the group):

    * `dccp` = ``
    * `rds` = ``
    * `sctp` = ``
    * `tipc` = ``

### `ssh.baseline`

SSH server is hardened. Level 1.

* **CIS:** 5.1.20 Ensure sshd PermitRootLogin is disabled; 5.1.19 Ensure sshd PermitEmptyPasswords is disabled; 5.1.16 Ensure sshd MaxAuthTries is configured; 5.1.13 Ensure sshd LoginGraceTime is configured; 5.1.10 Ensure sshd HostbasedAuthentication is disabled; 5.1.11 Ensure sshd IgnoreRhosts is enabled; 5.1.21 Ensure sshd PermitUserEnvironment is disabled; 5.1.7 Ensure sshd ClientAliveInterval and ClientAliveCountMax are configured
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.8.5, A.8.20
* **Remediation:** yes, `sshd -t` with rollback
* **Desired values** (written to one managed sshd_config drop in for the group):

    * `clientalivecountmax` = `<=3`
    * `clientaliveinterval` = `<=300`
    * `hostbasedauthentication` = `no`
    * `ignorerhosts` = `yes`
    * `logingracetime` = `<=60`
    * `maxauthtries` = `<=4`
    * `permitemptypasswords` = `no`
    * `permitrootlogin` = `no`
    * `permituserenvironment` = `no`
    * `x11forwarding` = `no`

### `ssh.crypto`

SSH offers no weak algorithms or host keys. Level 1.

* **CIS:** 5.1.6 Ensure sshd Ciphers are configured; 5.1.15 Ensure sshd MACs are configured; 5.1.12 Ensure sshd KexAlgorithms is configured
* **BSI:** SYS.2.3, SYS.1.3, CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** yes, `sshd -t` with rollback

### `ssh.strict`

SSH allows keys only and no forwarding. Level 2.

* **CIS:** 5.1.8 Ensure sshd DisableForwarding is enabled
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.8.5
* **Remediation:** yes, `sshd -t` with rollback
* **Desired values** (written to one managed sshd_config drop in for the group):

    * `allowtcpforwarding` = `no`
    * `kbdinteractiveauthentication` = `no`
    * `passwordauthentication` = `no`

### `accounts.empty_passwords`

No accounts with empty passwords. Level 1.

* **CIS:** 7.2.2 Ensure /etc/shadow password fields are not empty
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17, A.8.5
* **Remediation:** yes (such accounts are locked)

### `accounts.uid0`

Only root has UID 0. Level 1.

* **CIS:** 5.4.2.1 Ensure root is the only UID 0 account
* **BSI:** ORP.4, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.2
* **Remediation:** none

### `accounts.admins`

Admin rights only for centrally approved users. Level 1.

* **CIS:** none
* **BSI:** ORP.4, SYS.2.1, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.5.15, A.5.18, A.8.2
* **Remediation:** none; central login syncs its own users, other members of the admin group are reported; `na` without central login

### `accounts.pwquality`

Password quality (minimum length 14). Level 1.

* **CIS:** 5.3.3.2.2 Ensure minimum password length is configured; 5.3.3.2.3 Ensure password complexity is configured
* **BSI:** ORP.4, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17
* **Remediation:** yes

### `auth.sso`

Desktop login through the central identity provider. Level 1.

* **CIS:** none
* **BSI:** ORP.4
* **ISO/IEC 27001 Annex A:** A.5.16, A.8.5
* **Remediation:** yes (PAM); `na` without desktop login declared

### `time.sync`

Time synchronisation is active. Level 1.

* **CIS:** 2.3.1.1 Ensure a single time synchronization daemon is in use
* **BSI:** OPS.1.2.6, OPS.1.1.5
* **ISO/IEC 27001 Annex A:** A.8.17
* **Remediation:** yes

### `logging.journald`

System log is persistent. Level 1.

* **CIS:** Ensure journald is configured to write logfiles to persistent disk
* **BSI:** OPS.1.1.5, SYS.2.3, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.15
* **Remediation:** yes

### `logging.sudo`

sudo logs and uses a PTY. Level 1.

* **CIS:** 5.2.2 Ensure sudo commands use pty; 5.2.3 Ensure sudo log file exists
* **BSI:** OPS.1.1.5, ORP.4, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.15
* **Remediation:** yes

### `logging.auditd`

auditd is active with LiMDM rules. Level 2.

* **CIS:** 6.2.1.2 Ensure auditd service is enabled and active; 6.2.3.1 Ensure changes to system administration scope (sudoers) is collected; 6.2.3.8 Ensure events that modify user/group information are collected; 6.2.3.4 Ensure events that modify date and time information are collected; 6.2.3.19 Ensure kernel module loading unloading and modification is collected
* **BSI:** OPS.1.1.5, SYS.2.3, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.15, A.8.16
* **Remediation:** yes

### `desktop.screenlock`

Screen lock on idle is enforced. Level 1.

* **CIS:** 1.7.4 Ensure GDM screen locks when the user is idle; 1.7.5 Ensure GDM screen locks cannot be overridden
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.7.7
* **Remediation:** yes
