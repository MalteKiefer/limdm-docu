---
title: "Check catalog"
description: "Every built in check of the catalog with its framework references."
sidebar_position: 2
---

# Check catalog

Every built in check of catalog version `2026.12.6`, read from the agent's catalog (`internal/agent/checks.go`). CIS numbers refer to the CIS Ubuntu Linux 24.04 LTS Benchmark v1.0.0; BSI to the IT-Grundschutz-Kompendium Edition 2023; ISO to ISO/IEC 27001:2022 Annex A. On other releases and distributions a result names the benchmark as the closest edition (`closest: CIS Ubuntu Linux 24.04 LTS Benchmark v1.0.0, map by title on <os> <version>`), so an auditor maps the recommendation by its title. The mapping is explained in [Framework mapping](frameworks.md), levels and results in [Compliance](index.md).

Checks marked "report only" have no automatic fix: they show the state, and the hint in their detail says what to change. Several checks added since 0.31 can turn devices non compliant on their first run; exclude them or mark them advisory in the [policy](policy.md) while the fleet is fixed.

| Check | Title | Level | Remediation |
|---|---|---|---|
| `agent.osquery` | osquery inventory source installed | 1 | the agent installs osquery, retried hourly; `na` on Arch, Alpine and Void (native inventory) |
| `os.supported` | Operating system version is supported | 1 | none; minimum from `com.limdm.osversion`; fails past the end of support: Debian and Ubuntu from distro-info-data (Ubuntu ESM only with Ubuntu Pro attached), other distributions from `SUPPORT_END` in os-release, Manjaro and Void when the running kernel series left the repositories; warns 30 days before |
| `updates.auto` | Automatic updates are declared | 1 | declare `com.limdm.updates` |
| `updates.security` | Security updates are installed | 1 | installed in the maintenance window of `com.limdm.updates`; an update run that leaves security updates pending counts as failed; on Arch, Alpine, Void, Tumbleweed and Slowroll every pending OS update counts as security; `na` until the pending update list is collected |
| `updates.security_age` | No security update pending longer than allowed | 1 | installed in the maintenance window; the limit is `security_max_days` of `com.limdm.updates` (14 days when unset) |
| `packages.signatures` | Package sources verify signatures | 1 | none; fails for package sources without signature checks (apt `trusted=yes` and the allow-insecure options, global apt.conf switches, `gpgcheck=0` in dnf and zypp configuration, pacman `SigLevel` `Never` or `Optional`, Flatpak `gpg-verify=false`); mark it advisory in the policy if needed |
| `updates.reboot` | No pending reboot older than 7 days | 1 | reboot in the maintenance window; on Debian also fails when `/vmlinuz` names another kernel than the running one |
| `disk.encryption` | System disk is encrypted | 1 | none (needs reinstallation with LUKS) |
| `disk.kdf` | LUKS key slots use a memory hard key derivation (Argon2) | 2 | none (advisory); flags LUKS1 headers and PBKDF2 key slots and explains the conversion to Argon2id; slots of systemd TPM2, FIDO2 and PKCS#11 tokens are ignored |
| `storage.free` | File systems have free space and are writable | 1 | none (report only); flags nearly full or read only `/`, `/var`, `/boot` and `/boot/efi` |
| `fs.tmp` | /tmp and /dev/shm are mounted nodev, nosuid, noexec | 1 | none (report only); missing `nodev`, `nosuid` and `noexec` on `/tmp` and `/dev/shm` |
| `firewall.active` | Host firewall is active | 1 | only with firewall `enforce` on: applies the declared firewall and enables a firewalld or ufw unit that is disabled at boot, without restarting it; fails for firewalld zones or policies that open a physical interface (target ACCEPT, wide port ranges, whole protocols, open rich rules), ufw with incoming allowed by default or an allow from anywhere on every port or a range wider than 1024 ports, and an IPv4 only setup on hosts with a global IPv6 address; such openings are reported with the `firewall-cmd` commands to close them, never switched by the agent; no enforcement on Proxmox VE |
| `mac.enabled` | Mandatory access control is enabled (AppArmor/SELinux) | 1 | none; checks AppArmor (profiles loaded, `apparmor.service` enabled, on runit `/etc/default/apparmor`) or SELinux for the next boot (`/etc/selinux/config`, `selinux=0` on the kernel command line, in Boot Loader Specification entries, `/etc/default/grub` and grubenv), naming the file that carries the argument |
| `mac.enforcing` | Mandatory access control is enforcing | 2 | none; names AppArmor profiles in complain mode, fails without loaded profiles, SELinux permissive for the next boot (`enforcing=0`) and permissive domains |
| `disk.recovery` | Disk encryption recovery keys are escrowed | 1 | the desktop helper asks the user; `na` without escrow declared |
| `disk.tpm` | LUKS volumes are bound to the TPM | 1 | bound with the next recovery key rotation or `limdm-agent recovery-key --all` (with a PIN the user runs it); covers system volumes only and fails when no TPM token matches the declared PIN and PCRs |
| `agent.tpm_key` | Device key is held in the TPM | 2 | the next certificate renewal creates the key in the TPM; `na` without TPM 2.0 |
| `boot.password` | Boot loader is password protected | 1 | via `com.limdm.bootloader`; GRUB: superuser with password and a configuration owned by root with mode at most 0600 (the fix sets owner and mode); on Fedora only editing is protected; systemd-boot and Limine: editor off (they have no password); extlinux: `ALLOWOPTIONS 0`; unified kernel image with Secure Boot and a `.cmdline` section: passes when no other loader is found; GRUB and the editors are checked together, one failing fails the check; no supported loader: not applicable |
| `boot.secureboot` | Secure Boot is enabled | 2 | none; also fails when shim validation is disabled (`mokutil --disable-validation`); the detail names firmware setup mode |
| `boot.snapshots` | Boot menu offers no snapshot without the agent | 2 | none (report only); fails when the device booted from a btrfs snapshot that is not the default subvolume, or when the boot menu offers snapper snapshots taken before the agent was installed |
| `firmware.hsi` | Firmware meets the fwupd Host Security ID level 1 | 2 | none; fails at HSI:0 and when fwupd flags runtime issues (HSI:n!), naming the failing attributes |
| `firmware.updates` | No firmware update is pending | 2 | yes: enables the fwupd metadata refresh timer and downloads LVFS metadata older than 14 days; pending firmware updates are reported |
| `kernel.lockdown` | Kernel lockdown is active | 2 | none (report only) |
| `kernel.aslr` | Full ASLR is enabled | 1 | yes (sysctl) |
| `kernel.ptrace` | ptrace is restricted | 1 | yes (sysctl; a stricter value is kept) |
| `kernel.coredumps` | Core dumps are restricted | 1 | yes (sysctl, hard core limit, systemd-coredump `Storage` across all configuration directories); fails while `core_pattern` pipes to apport or another helper, on Ubuntu the fix turns off apport and whoopsie |
| `kernel.dmesg` | Kernel log and pointers are restricted | 2 | yes (sysctl) |
| `kernel.selfprotect` | Kernel self protection settings are enabled | 2 | yes (sysctl); on Ubuntu also AppArmor's restriction of unprivileged user namespaces |
| `net.forwarding` | IP forwarding is disabled | 1 | yes (sysctl) |
| `net.redirects` | ICMP redirects and source routing are disabled | 1 | yes (sysctl, for every existing interface) |
| `net.tcp` | TCP SYN cookies, martian logging, broadcast ICMP ignored | 1 | yes (sysctl) |
| `net.rpfilter` | Reverse path filtering is enabled | 1 | none (report only); evaluates the effective value per interface |
| `net.ipv6ra` | IPv6 router advertisements are not accepted by the kernel | 1 | none (report only); evaluates the effective value per interface |
| `modules.filesystems` | Unused filesystems are disabled | 1 | yes (modprobe) |
| `modules.udf` | UDF is disabled | 2 | yes (modprobe) |
| `modules.usbstorage` | USB mass storage is blocked | 2 | yes (modprobe) |
| `modules.netproto` | Unused network protocols are disabled | 2 | yes (modprobe) |
| `ssh.baseline` | SSH server is hardened | 1 | yes, `sshd -t` with rollback; includes `LogLevel`, `UsePAM`, `MaxStartups` and `MaxSessions`; works with `/usr/etc/ssh` on openSUSE and SLE 16 |
| `ssh.access` | SSH login is limited to listed users or groups | 1 | none (report only); declare an SSH access list with `com.limdm.ssh` |
| `ssh.crypto` | SSH offers no weak algorithms or host keys | 1 | yes, `sshd -t` with rollback; a failed fix is reported as an error |
| `ssh.perms` | SSH server configuration and host keys are protected | 1 | yes: owner and mode of `sshd_config` and the private host keys |
| `ssh.client_crypto` | SSH client offers no weak algorithms and hashes known hosts | 2 | yes: the system wide SSH client configuration (strong algorithms, hashed `known_hosts`) |
| `crypto.legacy` | System crypto policy is not LEGACY | 1 | none (report only); fails while the system crypto policy is `LEGACY` |
| `crypto.policy` | System crypto policy excludes SHA1 | 2 | none (report only); fails while the system crypto policy allows SHA1 or HMAC-SHA1 (`NO-SHA1` and `NO-HMAC-SHA1` subpolicies, or the BSI policy); the hint names the missing subpolicies |
| `ssh.strict` | SSH allows keys only and no forwarding | 2 | yes, `sshd -t` with rollback; also disables agent forwarding, unix socket forwarding (kept on Proxmox VE nodes) and GSSAPI authentication |
| `accounts.empty_passwords` | No accounts with empty passwords | 1 | yes (such accounts are locked) |
| `accounts.uid0` | Only root has UID 0 | 1 | none |
| `accounts.integrity` | Account and group databases are consistent | 1 | none; reports account database problems: passwords that are not shadowed, duplicate IDs or names, a non empty `shadow` group, home directories missing or open to others |
| `accounts.admins` | Admin rights only for centrally approved users | 1 | none; lists every account with a route to root that the central login does not mark admin: admin groups (also by primary group), other sudoers groups, users named in sudoers or `/etc/sudoers-rs`, doas rules and root equivalent groups (`docker`, `lxd`, `incus-admin`, `libvirt`, `disk`, `shadow`, `empower`); `na` without central login |
| `store.sudo` | No sudo for users while the store lock is on | 1 | none (report only); with the [store lock](../console/software/policy.md#store-lock) on, lists every local account other than root with a route to root (sudo, wheel or admin group, sudoers entry, doas, root equivalent groups) that LiMDM does not manage as an admin; managed are central login admins, declared local users in an admin group and principals of declared sudo rules; `na` while the lock is off |
| `accounts.pwquality` | Password quality (minimum length 14) | 1 | yes; checks `minlen`, `minclass`, `dictcheck`, `maxrepeat` and `enforce_for_root` of `pam_pwquality` (module arguments win), ignores commented lines and covers the `passwd` stack as well (own `pam_unix` line on Arch and Void) |
| `accounts.nullok` | pam_unix does not accept empty passwords (nullok) | 1 | none (report only); names the PAM file with `nullok`, on authselect systems the feature to enable |
| `accounts.aging` | Password aging is configured | 1 | none; password aging in `login.defs`, `INACTIVE` in `/etc/default/useradd` and the aging of existing accounts with a password; an unset or future last change fails, the hint includes `chage --lastday` |
| `accounts.hash` | Passwords are hashed with SHA512 or yescrypt | 1 | none (report only); `ENCRYPT_METHOD` `SHA512` or `YESCRYPT` in `login.defs`, no weaker hash on `pam_unix` password lines; lists accounts still stored with a weak hash |
| `accounts.umask` | Default umask is 027 or stricter | 1 | none; reports a default umask weaker than 027 in `login.defs`, shell profiles and `pam_umask` arguments, and `USERGROUPS_ENAB yes` |
| `accounts.tmout` | Idle shells end after at most 15 minutes | 2 | yes (`/etc/profile.d`) |
| `accounts.su` | Access to su is restricted (pam_wheel) | 1 | none (report only); every su PAM file needs `pam_wheel use_uid` |
| `accounts.shared_root` | No shared root password grants admin rights | 1 | none (report only); a root password used as shared admin secret (`Defaults targetpw`) |
| `accounts.faillock` | Failed logins lock the account (pam_faillock) | 1 | none (report only); every password service (`login`, `gdm-password`, `sshd`, `sudo`, `su`, `su-l`, `polkit-1`) needs `pam_faillock` preauth, authfail and account lines; on authselect systems the hint names the feature |
| `cron.perms` | cron configuration is accessible to root only | 1 | yes (owner and mode); `na` without a cron daemon |
| `files.system_perms` | Account and group files have safe permissions | 1 | yes (owner and mode) |
| `files.banner` | Login banners reveal no system details and are protected | 1 | declare `com.limdm.banner`; fails for login banners that reveal the OS or kernel, empty banners and banners with unsafe owner or mode |
| `accounts.sudo_auth` | sudo reauthentication is not disabled, expires within 15 minutes | 1 | none; fails for disabled re-authentication, timestamp timeouts above 15 minutes and an `/etc/sudoers-rs` that does not include `/etc/sudoers.d` |
| `accounts.sudo_nopasswd` | sudo rules require a password | 2 | none; fails for `NOPASSWD` rules that no declaration grants |
| `accounts.polkit` | polkit grants no root rights without a password | 2 | none (report only); local polkit rules or `.pkla` files that grant run0 or pkexec root without a password, and members of the `empower` group |
| `auth.sso` | Desktop login through the central identity provider | 1 | yes (PAM); fails while automatic login is on in GDM, SDDM or LightDM; `na` without desktop login declared |
| `time.sync` | Time synchronisation is active | 1 | yes; fails when the time daemon runs but has not synchronised, `chronyc` gets no answer, a runit service does not stay up, or the clock is more than two minutes off the server's |
| `logging.journald` | System log is persistent | 1 | yes; reads journald drop ins in `/etc`, `/run`, `/usr/local/lib` and `/usr/lib`; on OpenRC a running syslog service counts |
| `logging.sudo` | sudo logs and uses a PTY | 1 | yes (`loglinelen=0`, rotated through `/etc/logrotate.d/limdm-sudo`); without logrotate (Void) sudo logs through syslog; settings sudo-rs accepts; `na` without sudo |
| `logging.auditd` | auditd is active with LiMDM rules | 2 | yes: the CIS 6.2.3 rule set with backlog 8192 and immutable mode (`-e 2`, rule changes take effect after a reboot), every rule key verified as loaded; fails while a `task,never` rule is loaded and comments it out of Fedora's and RHEL's stock `audit.rules` |
| `desktop.screenlock` | Screen lock on idle is enforced | 1 | yes; also fails when a user overrides the dconf profile with `DCONF_PROFILE` |
| `desktop.loginbanner` | GDM shows a login banner | 1 | declare `com.limdm.banner` (it also sets the GDM banner); fails on GDM devices without one |

## References per check

### `agent.osquery`

osquery inventory source installed. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.5.9, A.8.9
* **Remediation:** the agent installs osquery, retried hourly; `na` on Arch, Alpine and Void (native inventory)

### `os.supported`

Operating system version is supported. Level 1.

* **CIS:** 1.2.2.1 Ensure updates, patches, and additional security software are installed
* **BSI:** SYS.2.1, OPS.1.1.3, SYS.2.3.A4
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** none; minimum from `com.limdm.osversion`; fails past the end of support: Debian and Ubuntu from distro-info-data (Ubuntu ESM only with Ubuntu Pro attached), other distributions from `SUPPORT_END` in os-release, Manjaro and Void when the running kernel series left the repositories; warns 30 days before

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
* **Remediation:** installed in the maintenance window of `com.limdm.updates`; an update run that leaves security updates pending counts as failed; on Arch, Alpine, Void, Tumbleweed and Slowroll every pending OS update counts as security; `na` until the pending update list is collected

### `updates.security_age`

No security update pending longer than allowed. Level 1.

* **CIS:** none
* **BSI:** OPS.1.1.3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** installed in the maintenance window; the limit is `security_max_days` of `com.limdm.updates` (14 days when unset)

### `packages.signatures`

Package sources verify signatures. Level 1.

* **CIS:** 1.2.1.1 Ensure GPG keys are configured; 1.2.1.2 Ensure package manager repositories are configured
* **BSI:** SYS.2.3, OPS.1.1.3
* **ISO/IEC 27001 Annex A:** A.8.19
* **Remediation:** none; fails for package sources without signature checks (apt `trusted=yes` and the allow-insecure options, global apt.conf switches, `gpgcheck=0` in dnf and zypp configuration, pacman `SigLevel` `Never` or `Optional`, Flatpak `gpg-verify=false`); mark it advisory in the policy if needed

### `updates.reboot`

No pending reboot older than 7 days. Level 1.

* **CIS:** none
* **BSI:** OPS.1.1.3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** reboot in the maintenance window; on Debian also fails when `/vmlinuz` names another kernel than the running one

### `disk.encryption`

System disk is encrypted. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1, CON.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.8.24, A.7.10
* **Remediation:** none (needs reinstallation with LUKS)

### `disk.kdf`

LUKS key slots use a memory hard key derivation (Argon2). Level 2.

* **CIS:** none
* **BSI:** CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** none (advisory); flags LUKS1 headers and PBKDF2 key slots and explains the conversion to Argon2id; slots of systemd TPM2, FIDO2 and PKCS#11 tokens are ignored

### `storage.free`

File systems have free space and are writable. Level 1.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.6
* **Remediation:** none (report only); flags nearly full or read only `/`, `/var`, `/boot` and `/boot/efi`

### `fs.tmp`

/tmp and /dev/shm are mounted nodev, nosuid, noexec. Level 1.

* **CIS:** 1.1.2.1.1 Ensure /tmp is a separate partition; 1.1.2.1.2-1.1.2.1.4 Ensure nodev, nosuid, noexec option set on /tmp partition; 1.1.2.2.2-1.1.2.2.4 Ensure nodev, nosuid, noexec option set on /dev/shm partition
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** none (report only); missing `nodev`, `nosuid` and `noexec` on `/tmp` and `/dev/shm`

### `firewall.active`

Host firewall is active. Level 1.

* **CIS:** 4.1.1 Ensure a single firewall configuration utility is in use; 4.2.3 Ensure ufw service is enabled
* **BSI:** SYS.2.1, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** only with firewall `enforce` on: applies the declared firewall and enables a firewalld or ufw unit that is disabled at boot, without restarting it; fails for firewalld zones or policies that open a physical interface (target ACCEPT, wide port ranges, whole protocols, open rich rules), ufw with incoming allowed by default or an allow from anywhere on every port or a range wider than 1024 ports, and an IPv4 only setup on hosts with a global IPv6 address; such openings are reported with the `firewall-cmd` commands to close them, never switched by the agent; no enforcement on Proxmox VE

### `mac.enabled`

Mandatory access control is enabled (AppArmor/SELinux). Level 1.

* **CIS:** 1.3.1.1 Ensure AppArmor is installed; 1.3.1.2 Ensure AppArmor is enabled in the bootloader configuration; 1.3.1.3 Ensure all AppArmor Profiles are in enforce or complain mode; 1.3.1.2 Ensure SELinux is not disabled in bootloader configuration; 1.3.1.3 Ensure SELinux policy is configured; 1.3.1.4 Ensure the SELinux mode is not disabled
* **BSI:** SYS.2.3, SYS.1.3, SYS.2.3.A8
* **ISO/IEC 27001 Annex A:** A.8.7, A.8.9
* **Remediation:** none; checks AppArmor (profiles loaded, `apparmor.service` enabled, on runit `/etc/default/apparmor`) or SELinux for the next boot (`/etc/selinux/config`, `selinux=0` on the kernel command line, in Boot Loader Specification entries, `/etc/default/grub` and grubenv), naming the file that carries the argument

### `mac.enforcing`

Mandatory access control is enforcing. Level 2.

* **CIS:** 1.3.1.4 Ensure all AppArmor profiles are enforcing; 1.3.1.5 Ensure the SELinux mode is enforcing
* **BSI:** SYS.2.3, SYS.1.3, SYS.2.3.A8
* **ISO/IEC 27001 Annex A:** A.8.7, A.8.9
* **Remediation:** none; names AppArmor profiles in complain mode, fails without loaded profiles, SELinux permissive for the next boot (`enforcing=0`) and permissive domains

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
* **Remediation:** bound with the next recovery key rotation or `limdm-agent recovery-key --all` (with a PIN the user runs it); covers system volumes only and fails when no TPM token matches the declared PIN and PCRs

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
* **Remediation:** via `com.limdm.bootloader`; GRUB: superuser with password and a configuration owned by root with mode at most 0600 (the fix sets owner and mode); on Fedora only editing is protected; systemd-boot and Limine: editor off (they have no password); extlinux: `ALLOWOPTIONS 0`; unified kernel image with Secure Boot and a `.cmdline` section: passes when no other loader is found; GRUB and the editors are checked together, one failing fails the check; no supported loader: not applicable

### `boot.secureboot`

Secure Boot is enabled. Level 2.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.8.9
* **Remediation:** none; also fails when shim validation is disabled (`mokutil --disable-validation`); the detail names firmware setup mode

### `boot.snapshots`

Boot menu offers no snapshot without the agent. Level 2.

* **CIS:** none
* **BSI:** SYS.2.1, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9, A.8.19
* **Remediation:** none (report only); fails when the device booted from a btrfs snapshot that is not the default subvolume, or when the boot menu offers snapper snapshots taken before the agent was installed

### `firmware.hsi`

Firmware meets the fwupd Host Security ID level 1. Level 2.

* **CIS:** none
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.8, A.8.9
* **Remediation:** none; fails at HSI:0 and when fwupd flags runtime issues (HSI:n!), naming the failing attributes

### `firmware.updates`

No firmware update is pending. Level 2.

* **CIS:** none
* **BSI:** SYS.2.1, OPS.1.1.3, SYS.2.1.A3, OPS.1.1.3.A15
* **ISO/IEC 27001 Annex A:** A.8.8
* **Remediation:** yes: enables the fwupd metadata refresh timer and downloads LVFS metadata older than 14 days; pending firmware updates are reported

### `kernel.lockdown`

Kernel lockdown is active. Level 2.

* **CIS:** none
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** none (report only)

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

* **CIS:** 1.5.3 Ensure core dumps are restricted; 1.5.5 Ensure Automatic Error Reporting is not enabled
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9, A.8.12
* **Remediation:** yes (sysctl, hard core limit, systemd-coredump `Storage` across all configuration directories); fails while `core_pattern` pipes to apport or another helper, on Ubuntu the fix turns off apport and whoopsie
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

### `kernel.selfprotect`

Kernel self protection settings are enabled. Level 2.

* **CIS:** none
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.9
* **Remediation:** yes (sysctl); on Ubuntu also AppArmor's restriction of unprivileged user namespaces
* **Desired values** (written to one managed sysctl drop in for the group):

    * `dev.tty.ldisc_autoload` = `0`
    * `fs.protected_fifos` = `1`
    * `fs.protected_hardlinks` = `1`
    * `fs.protected_regular` = `2`
    * `fs.protected_symlinks` = `1`
    * `kernel.apparmor_restrict_unprivileged_unconfined` = `1`
    * `kernel.apparmor_restrict_unprivileged_userns` = `1`
    * `kernel.sysrq` = `0`
    * `kernel.unprivileged_bpf_disabled` = `1`
    * `net.core.bpf_jit_harden` = `2`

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
* **Remediation:** yes (sysctl, for every existing interface)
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

### `net.rpfilter`

Reverse path filtering is enabled. Level 1.

* **CIS:** 3.3.7 Ensure reverse path filtering is enabled
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** none (report only); evaluates the effective value per interface

### `net.ipv6ra`

IPv6 router advertisements are not accepted by the kernel. Level 1.

* **CIS:** 3.3.11 Ensure ipv6 router advertisements are not accepted
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.20
* **Remediation:** none (report only); evaluates the effective value per interface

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

* **CIS:** 5.1.20 Ensure sshd PermitRootLogin is disabled; 5.1.19 Ensure sshd PermitEmptyPasswords is disabled; 5.1.16 Ensure sshd MaxAuthTries is configured; 5.1.13 Ensure sshd LoginGraceTime is configured; 5.1.10 Ensure sshd HostbasedAuthentication is disabled; 5.1.11 Ensure sshd IgnoreRhosts is enabled; 5.1.21 Ensure sshd PermitUserEnvironment is disabled; 5.1.7 Ensure sshd ClientAliveInterval and ClientAliveCountMax are configured; 5.1.18 Ensure sshd MaxStartups is configured; 5.1.17 Ensure sshd MaxSessions is configured; 5.1.14 Ensure sshd LogLevel is configured; 5.1.22 Ensure sshd UsePAM is enabled
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.8.5, A.8.20
* **Remediation:** yes, `sshd -t` with rollback; includes `LogLevel`, `UsePAM`, `MaxStartups` and `MaxSessions`; works with `/usr/etc/ssh` on openSUSE and SLE 16
* **Desired values** (written to one managed sshd_config drop in for the group):

    * `clientalivecountmax` = `<=3`
    * `clientaliveinterval` = `<=300`
    * `hostbasedauthentication` = `no`
    * `ignorerhosts` = `yes`
    * `logingracetime` = `<=60`
    * `loglevel` = `info|verbose`
    * `maxauthtries` = `<=4`
    * `maxsessions` = `<=10`
    * `maxstartups` = `<=10:30:60`
    * `permitemptypasswords` = `no`
    * `permitrootlogin` = `no`
    * `permituserenvironment` = `no`
    * `usepam` = `yes`
    * `x11forwarding` = `no`

### `ssh.access`

SSH login is limited to listed users or groups. Level 1.

* **CIS:** 5.1.4 Ensure sshd access is configured
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.5.15, A.8.5
* **Remediation:** none (report only); declare an SSH access list with `com.limdm.ssh`

### `ssh.crypto`

SSH offers no weak algorithms or host keys. Level 1.

* **CIS:** 5.1.6 Ensure sshd Ciphers are configured; 5.1.15 Ensure sshd MACs are configured; 5.1.12 Ensure sshd KexAlgorithms is configured
* **BSI:** SYS.2.3, SYS.1.3, CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** yes, `sshd -t` with rollback; a failed fix is reported as an error

### `ssh.perms`

SSH server configuration and host keys are protected. Level 1.

* **CIS:** 5.1.1 Ensure permissions on /etc/ssh/sshd_config are configured; 5.1.2 Ensure permissions on SSH private host key files are configured
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.8.5, A.8.24
* **Remediation:** yes: owner and mode of `sshd_config` and the private host keys

### `ssh.client_crypto`

SSH client offers no weak algorithms and hashes known hosts. Level 2.

* **CIS:** none
* **BSI:** SYS.2.3, CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** yes: the system wide SSH client configuration (strong algorithms, hashed `known_hosts`)

### `crypto.legacy`

System crypto policy is not LEGACY. Level 1.

* **CIS:** 1.6.1 Ensure system wide crypto policy is not legacy
* **BSI:** CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** none (report only); fails while the system crypto policy is `LEGACY`

### `crypto.policy`

System crypto policy excludes SHA1. Level 2.

* **CIS:** none
* **BSI:** CON.1, CON.1.A1
* **ISO/IEC 27001 Annex A:** A.8.24
* **Remediation:** none (report only); fails while the system crypto policy allows SHA1 or HMAC-SHA1 (`NO-SHA1` and `NO-HMAC-SHA1` subpolicies, or the BSI policy); the hint names the missing subpolicies

### `ssh.strict`

SSH allows keys only and no forwarding. Level 2.

* **CIS:** 5.1.8 Ensure sshd DisableForwarding is enabled; 5.1.9 Ensure sshd GSSAPIAuthentication is disabled
* **BSI:** SYS.2.3, SYS.1.3
* **ISO/IEC 27001 Annex A:** A.8.5
* **Remediation:** yes, `sshd -t` with rollback; also disables agent forwarding, unix socket forwarding (kept on Proxmox VE nodes) and GSSAPI authentication
* **Desired values** (written to one managed sshd_config drop in for the group):

    * `allowagentforwarding` = `no`
    * `allowstreamlocalforwarding` = `no`
    * `allowtcpforwarding` = `no`
    * `gssapiauthentication` = `no`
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

### `accounts.integrity`

Account and group databases are consistent. Level 1.

* **CIS:** 7.2.1 Ensure accounts in /etc/passwd use shadowed passwords; 7.2.3 Ensure all groups in /etc/passwd exist in /etc/group; 7.2.4-7.2.7 Ensure no duplicate UIDs, GIDs, user or group names exist; 7.2.8 Ensure shadow group is empty; 7.2.9-7.2.10 Ensure local interactive user home directories are configured
* **BSI:** ORP.4, SYS.2.3
* **ISO/IEC 27001 Annex A:** A.5.16, A.8.2
* **Remediation:** none; reports account database problems: passwords that are not shadowed, duplicate IDs or names, a non empty `shadow` group, home directories missing or open to others

### `accounts.admins`

Admin rights only for centrally approved users. Level 1.

* **CIS:** none
* **BSI:** ORP.4, SYS.2.1, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.5.15, A.5.18, A.8.2
* **Remediation:** none; lists every account with a route to root that the central login does not mark admin: admin groups (also by primary group), other sudoers groups, users named in sudoers or `/etc/sudoers-rs`, doas rules and root equivalent groups (`docker`, `lxd`, `incus-admin`, `libvirt`, `disk`, `shadow`, `empower`); `na` without central login

### `store.sudo`

No sudo for users while the store lock is on. Level 1.

* **CIS:** none
* **BSI:** ORP.4, SYS.2.1, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.5.15, A.8.2, A.8.19
* **Remediation:** none (report only); with the [store lock](../console/software/policy.md#store-lock) on, lists every local account other than root with a route to root (sudo, wheel or admin group, sudoers entry, doas, root equivalent groups) that LiMDM does not manage as an admin; managed are central login admins, declared local users in an admin group and principals of declared sudo rules; `na` while the lock is off. Root bypasses the polkit rule and can remove the package manager guards or call `rpm` and `dpkg` directly; detection reports most of it after the fact.

### `accounts.pwquality`

Password quality (minimum length 14). Level 1.

* **CIS:** 5.3.3.2.2 Ensure minimum password length is configured; 5.3.3.2.3 Ensure password complexity is configured
* **BSI:** ORP.4, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17
* **Remediation:** yes; checks `minlen`, `minclass`, `dictcheck`, `maxrepeat` and `enforce_for_root` of `pam_pwquality` (module arguments win), ignores commented lines and covers the `passwd` stack as well (own `pam_unix` line on Arch and Void)

### `accounts.nullok`

pam_unix does not accept empty passwords (nullok). Level 1.

* **CIS:** 5.3.3.4.1 Ensure pam_unix does not include nullok
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17, A.8.5
* **Remediation:** none (report only); names the PAM file with `nullok`, on authselect systems the feature to enable

### `accounts.aging`

Password aging is configured. Level 1.

* **CIS:** 5.4.1.1 Ensure password expiration is configured; 5.4.1.2 Ensure minimum password days is configured; 5.4.1.3 Ensure password expiration warning days is configured; 5.4.1.5 Ensure inactive password lock is configured
* **BSI:** ORP.4, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17
* **Remediation:** none; password aging in `login.defs`, `INACTIVE` in `/etc/default/useradd` and the aging of existing accounts with a password; an unset or future last change fails, the hint includes `chage --lastday`

### `accounts.hash`

Passwords are hashed with SHA512 or yescrypt. Level 1.

* **CIS:** 5.4.1.4 Ensure strong password hashing algorithm is configured; 5.3.3.4.3 Ensure pam_unix includes a strong password hashing algorithm
* **BSI:** ORP.4, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17, A.8.24
* **Remediation:** none (report only); `ENCRYPT_METHOD` `SHA512` or `YESCRYPT` in `login.defs`, no weaker hash on `pam_unix` password lines; lists accounts still stored with a weak hash

### `accounts.umask`

Default umask is 027 or stricter. Level 1.

* **CIS:** 5.4.3.3 Ensure default user umask is configured
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.3, A.8.9
* **Remediation:** none; reports a default umask weaker than 027 in `login.defs`, shell profiles and `pam_umask` arguments, and `USERGROUPS_ENAB yes`

### `accounts.tmout`

Idle shells end after at most 15 minutes. Level 2.

* **CIS:** 5.4.3.2 Ensure default user shell timeout is configured
* **BSI:** SYS.2.3, SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.8.5
* **Remediation:** yes (`/etc/profile.d`)

### `accounts.su`

Access to su is restricted (pam_wheel). Level 1.

* **CIS:** 5.2.7 Ensure access to the su command is restricted
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.5
* **Remediation:** none (report only); every su PAM file needs `pam_wheel use_uid`

### `accounts.shared_root`

No shared root password grants admin rights. Level 1.

* **CIS:** none
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.5.16, A.5.17, A.8.2
* **Remediation:** none (report only); a root password used as shared admin secret (`Defaults targetpw`)

### `accounts.faillock`

Failed logins lock the account (pam_faillock). Level 1.

* **CIS:** 5.3.2.2 Ensure pam_faillock module is enabled; 5.3.3.1.1 Ensure password failed attempts lockout is configured; 5.3.3.1.2 Ensure password unlock time is configured
* **BSI:** ORP.4, SYS.2.3.A9
* **ISO/IEC 27001 Annex A:** A.5.17, A.8.5
* **Remediation:** none (report only); every password service (`login`, `gdm-password`, `sshd`, `sudo`, `su`, `su-l`, `polkit-1`) needs `pam_faillock` preauth, authfail and account lines; on authselect systems the hint names the feature

### `cron.perms`

cron configuration is accessible to root only. Level 1.

* **CIS:** 2.4.1.2-2.4.1.7 Ensure permissions on /etc/crontab and the cron directories are configured
* **BSI:** SYS.2.3
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.9
* **Remediation:** yes (owner and mode); `na` without a cron daemon

### `files.system_perms`

Account and group files have safe permissions. Level 1.

* **CIS:** 7.1.1-7.1.10 Ensure permissions on /etc/passwd, /etc/group, /etc/shadow, /etc/gshadow, their backups, /etc/shells and /etc/security/opasswd are configured
* **BSI:** SYS.2.3, ORP.4
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.9
* **Remediation:** yes (owner and mode)

### `files.banner`

Login banners reveal no system details and are protected. Level 1.

* **CIS:** 1.6.1-1.6.3 Ensure message of the day and the local and remote login warning banners are configured properly; 1.6.4-1.6.6 Ensure access to /etc/motd, /etc/issue and /etc/issue.net is configured; 5.1.5 Ensure sshd Banner is configured
* **BSI:** SYS.2.3, SYS.2.1
* **ISO/IEC 27001 Annex A:** A.5.10, A.8.9
* **Remediation:** declare `com.limdm.banner`; fails for login banners that reveal the OS or kernel, empty banners and banners with unsafe owner or mode

### `accounts.sudo_auth`

sudo reauthentication is not disabled, expires within 15 minutes. Level 1.

* **CIS:** 5.2.5 Ensure re-authentication for privilege escalation is not disabled globally; 5.2.6 Ensure sudo authentication timeout is configured correctly
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.5
* **Remediation:** none; fails for disabled re-authentication, timestamp timeouts above 15 minutes and an `/etc/sudoers-rs` that does not include `/etc/sudoers.d`

### `accounts.sudo_nopasswd`

sudo rules require a password. Level 2.

* **CIS:** 5.2.4 Ensure users must provide password for privilege escalation
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.5
* **Remediation:** none; fails for `NOPASSWD` rules that no declaration grants

### `accounts.polkit`

polkit grants no root rights without a password. Level 2.

* **CIS:** 5.2.4 Ensure users must provide password for privilege escalation
* **BSI:** ORP.4, SYS.2.3, SYS.2.3.A1
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.5
* **Remediation:** none (report only); local polkit rules or `.pkla` files that grant run0 or pkexec root without a password, and members of the `empower` group

### `auth.sso`

Desktop login through the central identity provider. Level 1.

* **CIS:** none
* **BSI:** ORP.4
* **ISO/IEC 27001 Annex A:** A.5.16, A.8.5
* **Remediation:** yes (PAM); fails while automatic login is on in GDM, SDDM or LightDM; `na` without desktop login declared

### `time.sync`

Time synchronisation is active. Level 1.

* **CIS:** 2.3.1.1 Ensure a single time synchronization daemon is in use
* **BSI:** OPS.1.2.6, OPS.1.1.5
* **ISO/IEC 27001 Annex A:** A.8.17
* **Remediation:** yes; fails when the time daemon runs but has not synchronised, `chronyc` gets no answer, a runit service does not stay up, or the clock is more than two minutes off the server's

### `logging.journald`

System log is persistent. Level 1.

* **CIS:** Ensure journald is configured to write logfiles to persistent disk
* **BSI:** OPS.1.1.5, SYS.2.3, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.15
* **Remediation:** yes; reads journald drop ins in `/etc`, `/run`, `/usr/local/lib` and `/usr/lib`; on OpenRC a running syslog service counts

### `logging.sudo`

sudo logs and uses a PTY. Level 1.

* **CIS:** 5.2.2 Ensure sudo commands use pty; 5.2.3 Ensure sudo log file exists
* **BSI:** OPS.1.1.5, ORP.4, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.2, A.8.15
* **Remediation:** yes (`loglinelen=0`, rotated through `/etc/logrotate.d/limdm-sudo`); without logrotate (Void) sudo logs through syslog; settings sudo-rs accepts; `na` without sudo

### `logging.auditd`

auditd is active with LiMDM rules. Level 2.

* **CIS:** 6.2.1.2 Ensure auditd service is enabled and active; 6.2.3.1 Ensure changes to system administration scope (sudoers) is collected; 6.2.3.8 Ensure events that modify user/group information are collected; 6.2.3.4 Ensure events that modify date and time information are collected; 6.2.3.19 Ensure kernel module loading unloading and modification is collected
* **BSI:** OPS.1.1.5, SYS.2.3, OPS.1.1.5.A3
* **ISO/IEC 27001 Annex A:** A.8.15, A.8.16
* **Remediation:** yes: the CIS 6.2.3 rule set with backlog 8192 and immutable mode (`-e 2`, rule changes take effect after a reboot), every rule key verified as loaded; fails while a `task,never` rule is loaded and comments it out of Fedora's and RHEL's stock `audit.rules`

### `desktop.screenlock`

Screen lock on idle is enforced. Level 1.

* **CIS:** 1.7.4 Ensure GDM screen locks when the user is idle; 1.7.5 Ensure GDM screen locks cannot be overridden; 1.7.6-1.7.9 Ensure GDM automatic mounting and autorun of removable media is disabled and cannot be overridden
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.8.1, A.7.7
* **Remediation:** yes; also fails when a user overrides the dconf profile with `DCONF_PROFILE`

### `desktop.loginbanner`

GDM shows a login banner. Level 1.

* **CIS:** 1.7.2 Ensure GDM login banner is configured
* **BSI:** SYS.2.1
* **ISO/IEC 27001 Annex A:** A.5.10, A.8.1
* **Remediation:** declare `com.limdm.banner` (it also sets the GDM banner); fails on GDM devices without one
