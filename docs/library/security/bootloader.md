---
title: "com.limdm.bootloader"
description: "Protect the boot loader with a superuser password."
sidebar_position: 9
sidebar_label: "com.limdm.bootloader"
---

# `com.limdm.bootloader`

Console: **Boot loader password**.

```json
{"superuser": "bootadmin", "password": "a new password with 12 or more characters", "unrestricted": true}
```

| Field | Type | Rules |
|---|---|---|
| `superuser` | text | GRUB user name (`a-z`, digits, `_`, `-`) |
| `password` | text | 12 to 128 characters; only in the editor, replaced on save |
| `password_pbkdf2` | text | the stored hash, `grub.pbkdf2.sha512.…` |
| `unrestricted` | true or false | the default boot entries start without password; editing entries and the GRUB console need it |

* When the item is saved, the console replaces `password` with `password_pbkdf2` (PBKDF2
  SHA-512, 100000 iterations, the `grub-mkpasswd-pbkdf2` format). The clear text is never
  stored and never sent to devices. To change it, enter `password` again.
* Debian, Ubuntu, Arch and others: `/etc/grub.d/01_limdm_password`, `--unrestricted` in
  `10_linux`, `grub-mkconfig`, `grub.cfg` set to 0600. SUSE uses `grub2-mkconfig` and
  `/boot/grub2/grub.cfg`. Fedora family: `/boot/grub2/user.cfg` in the format of
  `grub2-setpassword` (superuser `root`). Fedora's GRUB setup protects only editing entries
  and the console: since 0.38.0 the agent reports a problem when the item asks for another
  superuser than `root` or for password protected booting (`unrestricted: false`), and
  `boot.password` says that only editing is protected.
* `unrestricted: false` restores the original menu entries and regenerates `grub.cfg`. On
  Arch and Manjaro a pacman hook keeps the default entries unrestricted after a GRUB
  upgrade.
* `boot.password` ignores commented password lines and requires the GRUB configuration to
  be owned by root with mode at most 0600; its fix sets owner and mode.
* systemd-boot and Limine (8 and later, `limine.conf`) have no password. The agent turns their
  editor off instead (`editor no` in `loader.conf`, `editor_enabled: no` at the top of
  `limine.conf`, marked with a `# LiMDM` comment), so nobody changes the kernel command line at
  boot. The configs are looked up in `/boot`, `/efi` and `/boot/efi` and replaced atomically.
  A Limine EFI binary with an enrolled config hash (`limine enroll-config`) would refuse to
  boot after the change: the agent then leaves `limine.conf` alone and reports it; turn the
  editor off yourself and enroll the config again. Removing the item removes only the lines the
  agent added. The password fields stay required, for devices with GRUB.
* extlinux and syslinux (Alpine with BIOS): `ALLOWOPTIONS 0` at the top of `extlinux.conf`, so
  only the configured entries boot, without options. `update-extlinux` rewrites the file on
  kernel updates; the agent sets the line again in its next cycle.
* A unified kernel image started through systemd-stub with Secure Boot on needs nothing when
  no other loader is found: the stub uses only the signed command line in the image. The
  agent reads the running image from the ESP and counts it only with a `.cmdline` section;
  GRUB or an editor that is on still fails the check, since their other entries can start a
  kernel with any command line.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.bootloader`

Console: **Boot loader password**. GRUB password against editing boot entries.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `superuser` | string | **Superuser** GRUB user name. |  |
| `password_pbkdf2` | string | **Password hash** grub.pbkdf2 hash; filled in from the password. |  |
| `unrestricted` | boolean | **Boot without password** Booting the default entries needs no password, editing does. |  |
| `password` | string | **Password** Hashed by the console when saved; never stored in clear. | secret (sealed on the server) |

<details>
<summary>Example payload</summary>

```json
{
  "superuser": "bootadmin",
  "password": "replace with a new password, stored as PBKDF2 hash",
  "unrestricted": true
}
```

</details>

