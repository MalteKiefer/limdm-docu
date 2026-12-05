---
title: "Software requests"
description: "How users request apps outside the catalog and how admins decide."
sidebar_position: 3
---

# Software requests
## Requests for apps outside the catalog

In the desktop app, **+** next to the search opens **Request another app**. Users search
Flathub (through the agent and the server; devices never talk to Flathub for this), pick an
app and add a note. The request shows under **Requests** in the console with **not in
catalog**:

* **Approve** asks for a catalog, puts the app into it in mode on request (or reuses the app
  with this Flatpak) and approves the device; **Approve and install** does the same and
  installs it. A new app belongs to the catalog's tenant.
* **Approve for everyone** puts the app into the chosen catalog in mode available.
* **Deny** keeps the catalogs as they are.

The catalog must reach the device and be one you may edit. The console offers only such
catalogs; the server checks the reach before it changes anything or files a four eyes request
and answers 403 `the catalog does not reach the device of the request` otherwise. Linking a request
to an existing app is refused (409) when the device would never receive that app (paused, no
catalog reaches the device, unsigned or from another remote). **Approve for everyone** never
enables a paused app: change the app first.

With four eyes approval on, a decision files a `catalog.assign` request when the app brings a
vendor package repository, since a decision adds the app as on request or available and
changes no targets ([Four eyes](catalogs.md#four-eyes)). The user's request stays pending:
once the second admin approved the catalog change, decide the request again. Approved
requests no longer expire; the 90 days apply only to the **Requests** list.

Users see their requests and the decision under **My requests**. Only Flathub and managed
remotes that are allowed can be requested; the agent allows 20 searches a minute and 20
unsent requests.

### What Flathub says about the app

The name and the note a request carries come from the device and are not trusted. When the
request reaches the server, the server looks the Flatpak up on Flathub itself, after the
check in is stored, and keeps Flathub's name, developer, summary and icon with the request.
The request lists under **Software**, **Requests** and on the **Requests** tab of the device
show that data with the icon and mark the result:

| Mark | Meaning |
|---|---|
| verified on Flathub | Flathub knows the app; name, developer, summary and icon are Flathub's |
| not found on Flathub | Flathub has no app with this ID; treat the request with care |
| not checked | the app comes from another remote, which the server does not look up |
| Flathub lookup pending | the request is open and the lookup has not run yet |
| Flathub not reachable, will retry | Flathub did not answer; while the request is open, the lookup is retried every 6 hours |

Decided requests whose lookup never ran (for example requests from before this feature) show no mark.

The name the device sent shows only when it differs from Flathub's. The inbox shows Flathub's
name, or the Flatpak ID when Flathub does not know the app, never only the device's name.
When the same Flatpak was looked up in the last day, a new request takes over that result
instead of asking Flathub again. A device keeps at most 20 open requests for apps outside the
catalog; further ones are not recorded until some are decided. Approving a request
Flathub knows takes Flathub's name, summary and icon into the catalog, not the name the
device sent. When Flathub does not know the app, the new app is named after its Flatpak ID,
not after the name the device sent; the lists also show the Flatpak ID as the title then.
**Refresh metadata and icons** under **Software**, **Apps** looks up all open requests
again (see [Refreshing metadata and icons](index.md#refreshing-metadata-and-icons)). The icon
is served by the LiMDM server like every other console image, with the access checks of the
device.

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
* **Approve for everyone**: asks for a catalog and sets the app to available there, for every
  device that catalog reaches. The console offers only catalogs you may edit that reach the
  device, and proposes the one the request came from when you may edit it. A request from a
  shared catalog that global admins manage gets no proposal: choose the catalog yourself.

A request for an app the user gets from a [per user catalog](catalogs.md#per-user-apps) is
marked **for** that user: approval and install apply to that account only, and the install
runs with `flatpak --user` as the user. Other users of the device ask on their own. Admins
see only requests of devices of their tenant; a request of another tenant's device answers
404.

Timing: while a request is open the agent polls the server every 10 seconds instead of every
30 seconds (only while the server answers, and for at most one hour per request). The poll
reports a decision made since the last check in, the agent checks in and shows the decision
as a desktop notification in the user's language, so the answer arrives within about 10 to
20 seconds. An install follows right after that check in; the user gets a notification with
the result, and the console shows it after the next check in (a few seconds after the
install ends). No connection stays open.

The API takes the same decision: `POST /api/v1/software/requests/{id}/approve` with the
optional body `{"install": true}`; without a body it approves only. `approve-all` and the
approval of a Flatpak outside the catalog need `{"catalog": <id>}` (400 `choose a catalog`
without it). The audit log records
`catalog.request.approve` or `catalog.request.approve+install` (also for `approve-all`).
Agents before 0.25 install every approved request on their own.

To install or remove software on every device of a blueprint without any request, use the
library items `com.limdm.packages` (install and remove lists of distribution packages) and
`com.limdm.flatpak` (Flatpak apps), see [declarations](../../library/index.md).
