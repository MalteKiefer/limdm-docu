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

On top, **Search Flathub** ("for example Zoom"). An app that is in your library already shows
first: "{name} is already in your library.", and **Change who gets it** opens that app in the
stepper on the step **Who gets it?**. Below the search,
under **Or choose where it comes from**, five cards:

| Card | Creates | Root risk |
|---|---|---|
| **App from Flathub (recommended)** | a Flatpak app (kind `flatpak`) | no |
| **Distribution package** | package names per family (kind `package`) | no |
| **Vendor source, for example Google Chrome** | a package with the vendor's repository (Debian, Fedora, openSUSE) | no |
| **Upload your own package file** | uploaded package files (kind `upload`) | yes |
| **Custom install with a script** | an install script (kind `script`) | yes |

Root risk apps run code as root beyond what Flathub and the distribution ship. They follow
stricter rules: [Root risk apps](#root-risk-apps).

## The steps per card

| Card | Steps |
|---|---|
| Flathub, Distribution package | What, Source, Who gets it, Check and save |
| Vendor source, Upload, Custom script | What, Source, Name, Who gets it, Extra instructions, Check and save |

Flathub and distribution apps get the step **Extra instructions** only through **Advanced:
run scripts** on the review step (then five steps).

**Next** is always clickable. When a step is incomplete, it jumps to the first invalid field
and says why ("The name is missing."). Finished steps in the step bar are clickable, and the
review step has **Change** next to every line. A link with `?step=` opens the first step that
is still invalid, never a later one. Leaving the stepper with unsaved input asks first
("Leave without saving?").

The browser keeps a draft of the plain fields (name, sources, catalogs) for the tab, so a
reload does not lose them. Hook bodies, param values and secret values are never stored in
the browser.

## Step 2: Where does it come from?

* **Flathub:** **Flatpak ID** and name, filled from the search; summary and icon come from
  Flathub.
* **Distribution package:** with **Same name everywhere** checked, one field holds the name
  for every family. Unchecked, one row per family of your fleet with its device count; the
  other families are under **Show all families**. An empty row means the app is not offered
  on that family ("empty: not offered on {family}").
* **Vendor source:** repository URL and signing key for Debian, Fedora and openSUSE, as
  described in [Vendor package repositories](index.md#vendor-package-repositories).
* **Upload:** "Drop files here or choose them", one or more files, "Up to N MB per file". The
  server decides the kind from the content and explains a refusal. Each file then shows its
  kind, families and architecture to confirm: Fedora, openSUSE or both for an `.rpm`, and the
  architecture ("Detected by the server; please confirm."). Details:
  [Custom installs](custom-installs.md).
* **Custom script:** the install script in an editor with `#!/bin/sh` prefilled (or **Load
  from file**) and an optional check script ("Check whether installed (exit code 0 means
  installed)"). Pre, post and uninstall scripts follow on the step **Extra instructions**.
  Details: [Hooks and variables](hooks.md).

## Step 3: Name

For uploads, vendor sources and custom scripts: name, summary, category and icon. The app
ID is generated from the name and can be changed under **Advanced**, together with the
detection names. Global admins choose the tenant and whether the app is shared
([Tenants and shared catalogs](catalogs.md#tenants-and-shared-catalogs)).

When another app already has the ID, saving goes back to the step with the ID (**Name**, or
**Where does it come from?** for Flathub and distribution packages), opens **Advanced** and
says at the ID field "Another app already uses this ID. Enter a different ID or open the
existing app.", next to the link **Open the existing app**.

## Who gets it?

Every catalog of the tenant is listed with its targets; choose a mode per catalog
([Apps and modes](catalogs.md#apps-and-modes)) or leave it at **Not in this catalog**. No
catalog at all is fine: the review step then says "Nobody gets this yet. You can assign it
later under Apps."

For root risk apps, **On request** is disabled ("Not possible for software with scripts or
uploaded files"), and a note above the catalogs says once: "Software with scripts or uploaded
files is not offered on request, and it runs only on devices that allow scripts." The server
refuses On request for these apps too.

## Extra instructions (optional)

Scripts that run before the installation, after it and before removal, plus variables and
secret variables. Any of them makes the app a root risk app. See
[Hooks and variables](hooks.md).

## Check and save

The review step sums up who gets the app ("No device is reached yet." while the chosen
catalogs reach nobody) and shows:

* the family matrix (**Systems**) with the reason for every family that does not get the
  app: "no: no package name", "no: no fitting file", "no: architecture does not fit", "no:
  image based system, Flatpak only", "no: agent older than 0.49";
* "N devices skip the software: their agent is older than 0.49." when target devices run an
  older agent;
* how many target devices do not allow scripts (root risk apps only);
* hooks collapsed to line count and SHA-256 (the approver sees them in full);
* hints from the script check ([Lint warnings](hooks.md#lint-warnings)); they never block.

The button is **Save**, or **Submit for approval** when a second admin has to approve. After
submitting, the console says "Waits for approval by a second admin. You find the request
in the Inbox. It appears under Apps once approved." With the single admin risk accepted,
it says "Applied right away (single admin risk accepted)."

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
* **The agent needs 0.49.0 or later.** Older agents do not get the app; the review step counts
  them.
* **Only a signed catalog** with a sequence number runs them; the agent drops root risk apps
  from anything else.
* **No hooks on per user catalogs** ([Per user apps](catalogs.md#per-user-apps)); the server
  refuses them.

The approval view shows every script in full, compared with the last approved version, all
SHA-256 values, the parsed package metadata, params and secret names with their version, the
package manager and reboot flags, the family matrix, the number of target devices and those
without `allow_scripts`.

An app with a vendor repository that a software manager saves always needs approval too,
also with four eyes off.

## Editing

A root risk app opens in the stepper again, with the same steps. Any change to it (a script,
an upload, a param, a secret value, a flag, a catalog entry) waits for approval again. An
edit takes the app out of every catalog it leaves at **Not in this catalog**, as the approval
shows; the request binds these removals (field `removed`) and lists entries in catalogs the
requester cannot edit as kept. An approval whose app sits in a catalog the request does not
list is refused (since 0.49.1). Other
apps open in the app form; its card **Advanced: run scripts** adds hooks and turns the app
into a root risk app.

## Who may add software

Admins and [software managers](../roles.md#software-manager) of the tenant; auditors see the
pages read only. Software managers cannot use shared catalogs: they neither save an app into
one nor create or edit shared catalogs and shared apps; that is for global admins.
