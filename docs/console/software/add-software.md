---
title: "Add software"
description: "The Add software stepper: Flathub, distribution packages, vendor sources, uploads and custom installs."
sidebar_position: 2
---

# Add software

**Software**, **Apps**, **Add software** opens a stepper (`/config/software/new`) that creates
an app and puts it into catalogs in one go. Since 0.49.0 it replaces the former **From
Flathub** dialog. Apps from Flathub and from the distribution need no IT knowledge; uploads
and custom installs are IT tasks, and the console says so.

## Step 1: What do you want to install?

On top, a Flathub search ("Which program? for example Zoom"). Below it, under **I have my own
file or instructions**, five cards:

| Card | Creates | Root risk |
|---|---|---|
| **App from Flathub (recommended)** | a Flatpak app (kind `flatpak`) | no |
| **Distribution package** | package names per family (kind `package`) | no |
| **Vendor source, for example Google Chrome** | a package with the vendor's repository (Debian, Fedora, openSUSE) | no |
| **Upload your own package file** | uploaded package files (kind `upload`) | yes |
| **Custom install with a script** | an install script (kind `script`) | yes |

Each card shows the families of your fleet it fits, with device counts. Root risk apps run
code as root beyond what Flathub and the distribution ship. They follow stricter rules:
[Root risk apps](#root-risk-apps).

## The steps per card

| Card | Steps |
|---|---|
| Flathub, Distribution package | What, Source, Who gets it, Check and save |
| Vendor source, Upload, Custom script | What, Source, Name, Who gets it, Extra instructions (optional), Check and save |

**Next** is always clickable. When a step is incomplete, it jumps to the first invalid field
and says why in plain words. Finished steps in the step bar are clickable, and the review step
has **Change** next to every line. A link with `?step=` opens the first step that is still
invalid, never a later one. Leaving the stepper with unsaved input asks first.

The browser keeps a draft of the plain fields (name, sources, catalogs) for the tab, so a
reload does not lose them. Hook bodies, param values and secret values are never stored in
the browser.

## Step 2: Where does it come from?

* **Flathub:** name, summary and icon come from Flathub.
* **Distribution package:** with **Same name everywhere** checked, one field holds the name
  for every family. Unchecked, one row per family of your fleet with its device count
  ("Ubuntu, 42 computers"); **Show all families** under **Advanced** lists all six (debian,
  fedora, suse, arch, alpine, void). An empty row means:

  | Family | Empty row |
  |---|---|
  | suse | uses the Fedora name, as before 0.49 |
  | arch, alpine, void | not offered on that family |

  Apps created before 0.49 keep their Debian and Fedora names and the Fedora fallback for
  SUSE, Arch and Alpine. Once an app has names per family, an empty family is not offered.
* **Vendor source:** repository URL and signing key for Debian, Fedora and openSUSE, as
  described in [Vendor package repositories](index.md#vendor-package-repositories).
* **Upload:** one drop zone for one or more files. The server decides the kind from the
  content and explains a refusal ("This is a Windows file ..."). The result is a family
  matrix; the console asks only what it cannot know: Fedora, openSUSE or both for an `.rpm`,
  Arch or Void when a zstd package is ambiguous, and the architecture. Details:
  [Custom installs](custom-installs.md).
* **Custom script:** an editor with `#!/bin/sh` prefilled (or **load from file**), an optional
  check script ("exit code 0 means installed"), an optional uninstall script and the target
  families. Details: [Hooks and variables](hooks.md).

## Step 3: Name

For uploads, vendor sources and custom scripts: name, summary, category and icon. The app
ID is generated from the name and can be changed under **Advanced**, together with the
detection names. Global admins choose the tenant and whether the app is shared
([Tenants and shared catalogs](catalogs.md#tenants-and-shared-catalogs)).

## Who gets it?

Every catalog of the tenant is listed with what it reaches ("Accounting: 12 people, 14
computers"); choose a mode per catalog ([Apps and modes](catalogs.md#apps-and-modes)).
**Do not assign yet** is fine: the review step then says "Nobody gets this yet. You can
assign it later under Apps."

For root risk apps, **On request** is disabled ("Not possible for software with scripts or
uploaded files"), and **Available** notes "Only on devices that allow scripts". The server
refuses On request for these apps too.

## Extra instructions (optional)

Scripts that run before the installation, after it and before removal, plus variables and
secret variables. Flathub and distribution apps reach this step through **Advanced: run
scripts** on the review step; such an app becomes a root risk app. See
[Hooks and variables](hooks.md).

## Check and save

The review step speaks in sentences ("Zoom is installed automatically on 14 computers of
Accounting. Not available on 3 Alpine computers.") and shows:

* the family matrix with the reason for every family that does not get the app: no package
  name, no fitting upload, architecture mismatch, image based system (Flatpak only), agent
  too old ("Needs agent 0.49 or newer on N devices");
* how many target devices lack `allow_scripts` (root risk apps only);
* hooks collapsed to line count and SHA-256 (the approver sees them in full);
* warnings from the script check ([Lint warnings](hooks.md#lint-warnings)); they never block.

The button is **Save**, or **Submit for approval** when a second admin has to approve. After
submitting, the console says "Waits for approval by a second admin. You find the request
under Approvals." and the app row shows that it waits for approval. With the single admin
risk accepted, the review step says "Applied right away (single admin risk accepted)".

## Root risk apps

An app is a root risk app when one of its sources is an upload or a custom script, or has any
hook (check, pre, post, uninstall). For these apps:

* **A second admin always approves**, also with four eyes off. The approval holds the app, all
  its catalog entries and the SHA-256 of the signed app; the server checks that hash again
  when it applies the approval. Any later change opens a new approval, and so does adding the
  app to a catalog. In a tenant with a single admin, a global admin approves, unless a global
  admin accepted the [single admin risk](../../concepts/tenants.md#single-admin-risk) for the
  tenant.
* **Devices need `allow_scripts`** ([Enrollment](../../installation/agent/enrollment.md)). A
  device without it refuses the app and reports it.
* **The agent needs 0.49.0 or later.** Older agents do not get the app; reports show them as
  "not applied" for required apps.
* **Only a signed catalog** with a sequence number runs them; the agent drops root risk apps
  from anything else.
* **No hooks on per user catalogs** ([Per user apps](catalogs.md#per-user-apps)); the server
  refuses them.

The approval view shows every script in full, compared with the last approved version, all
SHA-256 values, the parsed package metadata, params and secret names with their version, the
package manager and reboot flags, the family matrix, the number of target devices and those
without `allow_scripts`.

## Editing

Opening an app shows the same sections as the stepper. Any change to a root risk app (a
script, an upload, a param, a secret value, a flag, a catalog entry) waits for approval
again.

## Who may add software

Admins and [software managers](../roles.md#software-manager) of the tenant; auditors see the
pages read only. Everyone else sees which role the Config area needs.

## Library items of type Uploaded packages

`com.limdm.artifacts` items keep working. **Move to catalog** turns one into a catalog app
through the same approval.
