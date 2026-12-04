---
title: "Software requests"
description: "How users request apps outside the catalog and how admins decide."
sidebar_position: 2
---

# Software requests
## Requests for apps outside the catalog

In the desktop app, **+** next to the search opens **Request another app**. Users search
Flathub (through the agent and the server; devices never talk to Flathub for this), pick an
app and add a note. The request shows under **Requests** in the console with **not in
catalog**:

* **Approve** creates a catalog entry in mode on request (or reuses the one for this
  Flatpak) and approves the device; **Approve and install** does the same and installs it.
* **Approve for everyone** creates the entry in mode available.
* **Deny** keeps the catalog as it is.

Linking a request to an existing catalog app is refused (409) when the device would never
receive that app (paused, out of scope, unsigned or from another remote). With four eyes
approval on, **Approve for everyone** is refused (409) when it would unpause an app that
needs approval or open a request only app with a vendor repository. Approved requests no
longer expire; the 90 days apply only to the **Requests** list.

Users see their requests and the decision under **My requests**. Only Flathub and managed
remotes that are allowed can be requested; the agent allows 20 searches a minute and 20
unsent requests.

## Requests and decisions

A request goes to the server at once: the desktop app hands it to the agent, which checks
in right away. An admin decides under **Configuration, Software, Requests** or on the
**Requests** tab of the device:

* **Approve** (Freigeben): the user may install the app from the desktop app, as any
  available app. Nothing is installed without the user.
* **Approve and install** (Freigeben und installieren): the agent installs the app at once
  on the requesting device. The request then shows **installing**, **installed** or
  **install failed** with the error; a failed install is tried again after an hour. The
  install runs once: when the user removes the app later, it stays removed.
* **Deny**: the user may ask again.

Timing: while a request is open the agent polls the server every 10 seconds instead of every
30 seconds (only while the server answers, and for at most one hour per request). The poll
reports a decision made since the last check in, the agent checks in and shows the decision
as a desktop notification in the user's language, so the answer arrives within about 10 to
20 seconds. An install follows right after that check in; the user gets a notification with
the result, and the console shows it after the next check in (a few seconds after the
install ends). No connection stays open.

The API takes the same decision: `POST /api/v1/software/requests/{id}/approve` with the
optional body `{"install": true}`; without a body it approves only. The audit log records
`catalog.request.approve` or `catalog.request.approve+install` (also for `approve-all`).
Agents before 0.25 install every approved request on their own.

To install or remove software on every device of a blueprint without any request, use the
library items `com.limdm.packages` (install and remove lists of distribution packages) and
`com.limdm.flatpak` (Flatpak apps), see [declarations](../../library/index.md).
