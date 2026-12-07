---
title: "Remote shell"
description: "An audited interactive terminal from the console to a device, for support."
sidebar_position: 7
---

# Remote shell

An interactive terminal from the console to a device, for support. Off by default; every
session is audited and its output is recorded.

## Requirements

A session needs all of these:

1. **The device's policy allows it:** **Remote shell** in the **Agent** declaration
   (`com.limdm.agent`, `"remote_shell": true`) of the device's blueprint. The server refuses
   a start without it (409) and the console says so in the start dialog; the agent checks
   it again. Devices enrolled with the older local opt in (`allow_remote_shell = true` in
   `/etc/limdm/agent.json`) keep accepting sessions on the agent side, but the server still
   needs the policy.
2. **The server allows it:** **Settings**, **Security**, **Remote shell**:

   | Setting | Default | |
   |---|---|---|
   | Allow remote shells (admins) | off | admins may start sessions |
   | The helpdesk role may start sessions | off | |
   | Sessions may run as root | off | otherwise `root`, every other account with UID 0 and every account with admin rights (member of `sudo`, `wheel` or `admin`, or named in a sudoers rule directly or through a `%group`, `NOPASSWD` rules included, also in `/etc/sudoers-rs`) are refused, by the server from the inventory and by the agent; the agent also refuses members of the root equivalent groups `docker`, `lxd`, `incus-admin`, `libvirt`, `disk`, `shadow` and `empower`, and accounts that a polkit rule lets run pkexec, manage systemd units or install packages without a password. Helpdesk accounts never get root shells |
   | Blueprints may switch off the user's consent | off | `consent_optional`: only with it on does `remote_shell_consent` `never` take effect ([Consent](#consent)); agents before 0.39.0 refuse shell sessions while it is on |
   | Maximum duration (minutes) | 60 | 5 to 480 |
   | Idle timeout (minutes) | 15 | 1 to 120 and not longer than the maximum; no keyboard input from the console |

   The settings are global. With multi tenancy, tenant admins (and tenant helpdesk accounts
   when allowed) start sessions on the devices of their tenant
   ([Tenant accounts](../concepts/tenants.md#tenant-accounts)).

3. **Approval** (optional): with **Settings**, **Security**, **Four eyes approval** and
   **Also for remote shell sessions** on, the first start files a request under
   **Approvals** ([Four eyes approval](../concepts/four-eyes.md)) and the shell page says
   **The session waits for approval.** Once another admin approves it, the requester
   starts the session within one hour; the approval is used up by that start. This applies
   to helpdesk accounts as well.
4. **Scope**: helpdesk and auditor accounts limited to device tags or groups can open the
   shell page, start sessions, connect and read transcripts only for devices in their
   scope. The admin API cannot start shells (`shell` is no API command type).

Auditors never start sessions.

## Consent

Since 0.39.0 a session in a person's own account (UID 1000 and up) starts only after that
person agrees in a dialog on their local desktop session. No answer within 60 seconds, a
locked screen or a decline ends the session; the console terminal and the transcript show
why. Without a local desktop session of that person (headless servers, a user who is not
signed in) such a session is refused: use the support account or, where allowed, root.

* The answer counts only from the person's local session: the agent refuses it from SSH
  and other remote sessions of the same user, and only the users asked may answer. The
  dialog's default answer is **Decline**, so a key pressed while typing elsewhere grants
  nothing.
* `remote_shell_consent` in the **Agent** declaration (`com.limdm.agent`,
  [Agent](../library/agent/agent.md)) sets who is asked: `user` (default, the person's own
  account only), `always` (also the support account and root while somebody is signed in)
  or `never`. `never` takes effect only while **Blueprints may switch off the user's
  consent** is on in **Settings, Remote shell**; otherwise consent stays mandatory for own
  accounts. Blueprints that set the field need agents 0.39.0 or later.
* The start dialog in the console says when the device will ask, and the device API
  reports the effective mode as `shell.consent`.
* The device notification "Remote support session started" appears when the shell
  actually starts, after the consent.

## Starting a session

Device page, **More actions**, **Agent**, **Remote shell…** (admins), or **Remote shell
sessions** on the **Commands** tab. The page lists the sessions of the device and shows the
limits from the settings; **Start session** starts one. Leave **Local user** empty for the
support account `limdm-support` (a system account with a locked password and the home
`/var/lib/limdm-support`, created on first use, not in any admin group) or name an existing local account. The page opens the terminal and waits
for the device: it receives the command with its next poll, at most about a minute later,
and the session gives up after three minutes.

## How it works

```
browser ──WebSocket (console listener, session cookie)──▶ server ◀──HTTPS POST (agent listener, mTLS)── agent ── PTY ── runuser -l <user>
```

1. The server stores the session (random 256 bit ID) and queues the signed command `shell`
   with the session ID, the account, the requesting console user and the limits.
2. The agent verifies the signature like every command and additionally requires a pinned
   command key, `allow_remote_shell`, a command younger than 10 minutes, a valid payload
   and an existing account (UID 0 and accounts with admin rights only when the server setting allows root). One session
   runs at a time.
3. The agent opens `POST /api/v1/shell/<session>` on the agent API with its client
   certificate. No port is opened on the device. The request body carries the terminal
   output, the response streams keyboard input and window sizes (HTTP/2, both directions).
   The server accepts the connection only from the device the session belongs to.
4. The agent runs `runuser -l <account>` on a new pseudo terminal in its own session and
   process group.
5. The browser connects to `/shell/<session>/ws` on the console listener. The server checks
   the session cookie, that the user is the one who started the session and still has the
   role and setting for it, the exact `Origin` (`LIMDM_PUBLIC_URL`) and the CSRF token. One
   browser window per session. A reverse proxy in front of the console must pass WebSocket
   upgrades (Caddy does by default).

The console terminal is xterm.js, served from the console itself
(`internal/server/web/static/vendor/xterm`, MIT, exact version, see `VERSION` and
`SHA256SUMS` there); the Content Security Policy stays `default-src 'self'`. When the files
are missing in a build, the page says so: run `scripts/vendor-xterm.sh` and rebuild.

## On the device

* The signed in desktop user gets a critical notification when the session starts (who, as
  which account, how long at most) and another when it ends. The tray shows **IT remote
  support session running** while it runs, `limdm info` names it.
* The user ends it with `limdm support end`. Typing `exit` in the terminal ends it too.
* The agent ends the session at the maximum duration and after the idle timeout, and then
  hangs up the whole process group (SIGHUP, SIGKILL after three seconds): background jobs
  started in the session end with it.

## Ending a session

Either side can end it: **End session** in the console (the user who started it or an
admin), closing the browser window, `limdm support end` or `exit` on the device, the
limits, or the server when the console user is disabled, signed out or revoked, or loses
the role, tenant, scope or setting. A session opened with root rights ends within a minute
once the console user loses the admin role or **Sessions may run as root** is turned off
(since 0.49.1). A session that ended before the device picked it up expires its
command.

## Audit and transcripts

* The audit log records `shell.start` (console user, device, session, account) and
  `shell.end` (reason, amount of output).
* The device keeps events in its log (`remote shell as … opened by …`, `… ended: …`).
* The server stores the terminal output of every session, up to 1 MiB (marked
  `truncated` beyond), for 365 days like device events. Input is not stored separately:
  what the shell echoes is in the output, password prompts without echo are not.
* **Transcripts** are shown to admins and auditors (device page, **Remote shell
  sessions**, **Open**). The recording is replayed in a read only terminal, so colours,
  redraws and prompts look as they did; **Plain text** shows the extracted text and both
  versions download (`.log` raw bytes, `.txt` text). The text applies the terminal's line
  editing (carriage return overwrites, backspace, erase in line) and drops every escape
  sequence, so fish and bash redraws collapse to what was visible; full screen programs
  (vim, top) stay readable only in the replay. Reading the raw bytes is audited. The
  helpdesk role sees only its own sessions and no transcripts.

## Limits

* With several server instances a session lives on the instance that started it. Console
  and device may reach any instance; the others relay to it over PostgreSQL notifications
  ([Remote shell](../installation/high-availability.md#remote-shell)). Keystrokes and output then
  pass through PostgreSQL's notification queue (not written to tables or the WAL).
* Stopping an instance cleanly (SIGTERM) ends the sessions it holds or relays and stores
  their transcripts. A crash ends running sessions; they are listed as `interrupted` and
  have no `shell.end` entry.
* Accounts are looked up in `/etc/passwd` (the agent is built without cgo); directory
  accounts that exist only through NSS cannot be chosen.

## Security design

The remote shell ([Remote shell](remote-shell.md)) is remote code execution by design;
these controls keep it narrow:

* **Two opt ins.** The device's policy must allow it (**Agent**, **Remote shell** in its
  blueprint, signed like every library item) and **Settings**, **Security**, **Remote shell**
  must be on.
  Helpdesk and root need their own switches; the helpdesk never gets root shells and sees
  only its own shell commands. Without the root switch the agent also
  refuses accounts with admin rights (uid 0, `sudo`, `wheel` or `admin` group, sudoers
  rules including `NOPASSWD`; on the agent also the root equivalent groups `docker`, `lxd`,
  `incus-admin`, `libvirt`, `disk`, `shadow` and `empower`, and accounts that polkit lets
  run pkexec, manage units or install packages without a password). With the remote shell option of
  [four eyes approval](../concepts/four-eyes.md) a second admin approves each session first.
* **Signed and fresh.** The `shell` command is signed like every command, and the agent
  runs it only with a pinned command key and when it is younger than 10 minutes. Someone
  who can write to the database cannot open a shell.
* **No inbound port.** The device connects out over the existing mTLS agent channel; the
  server pairs it only with the device the session was created for. The session ID is 256
  random bits.
* **Console side.** The WebSocket needs a valid console session of the user who started it,
  the role and setting at that moment, the exact `Origin` and the CSRF token, so another
  site cannot open it (cross site WebSocket hijacking). Access is checked again every
  minute while the session runs.
* **Consent.** A shell in a person's own account needs that person's agreement in their
  local desktop session ([Consent](#consent)).
* **Visible and bounded.** The signed in user is notified and can end the session
  (`limdm support end`); maximum duration (default 60 minutes) and idle timeout (default 15
  minutes) are enforced on server and device; the whole process group is hung up at the end.
* **Several instances.** When console and device reach different server instances, the
  session traffic is relayed through PostgreSQL notifications (channel `limdm_shell`).
  Terminal input and output then pass through the database (TLS with `verify-full` to non
  loopback hosts); whoever can listen on the database server can read them.
* **Accountable.** `shell.start` and `shell.end` go to the hash chained audit log, the
  output is stored (1 MiB per session, 365 days) and only admins and auditors can read it.
  Transcripts can contain whatever the session displayed, including secrets; treat them as
  confidential.
* The WebSocket server is a small RFC 6455 implementation without extensions (masked
  client frames only, 64 KiB per message, UTF-8 checked); the terminal (xterm.js) is
  served from the console, so the CSP stays `default-src 'self'`.
