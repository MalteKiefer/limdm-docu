---
title: "Library reference"
description: "Every library item with an example, its fields and the behaviour per distribution."
sidebar_position: 1
---

# Library reference

Every library item has one of these types. The console shows the example payload when you
create an item, and the editor lists every field of the type (**Field reference**) with a
live JSON check. Payloads are validated strictly on the server when the item is saved and
again on the agent before it is applied; unknown fields are rejected. An invalid
declaration is skipped on the device and reported with its reason on the device page.

"List" types are merged across the items of a blueprint ([Merging](../concepts/blueprints.md#merging)),
all others take the item evaluated last. The list types are packages, services, files,
firewall, osversion, repositories, certificates, sysctl, kernelmodules, ssh, flatpak,
scripts, dconf, localusers, sudo, polkit, network and customchecks. How each one merges is
named in its section.

Each section names the type as the console's type picker shows it ("Console:").
