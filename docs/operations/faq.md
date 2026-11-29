---
title: "FAQ"
description: "Short answers to common questions, each with a link to the page that has the details."
sidebar_position: 2
---

# FAQ

Short answers with the page that has the details.

## Does a device need a connection to the server to stay compliant?

No. The agent converges to the declared state on its own, also while offline, and reports
back at the next check in ([Concepts](../concepts/index.md)).

## Can I put a reverse proxy or load balancer in front of the agent port?

Not one that terminates TLS. Agents authenticate with client certificates and pin the
server's device CA, so port 8444 must reach `limdm-server` directly. Load balancers in TCP
passthrough mode work, optionally with the PROXY protocol
([Reverse proxy and load balancer](../installation/load-balancer.md)).

## Why does the installer say the system is not supported?

The agent needs OpenSSL 3. Systems whose default OpenSSL is 1.1.1 (Ubuntu 20.04, Debian 11,
RHEL, Rocky and Alma 8, openSUSE Leap 15, SLES 15, Alpine 3.16 and older) are not supported.
Atomic variants of Fedora and transactional SUSE systems are not supported either
([Supported distributions](../installation/agent/distributions.md)).

## Does LiMDM make us ISO 27001 or BSI certified?

No. ISO 27001 and BSI IT-Grundschutz certify an organisation's ISMS, not a tool. LiMDM
provides technical controls and evidence for Linux clients; the information security officer
must confirm the framework mapping for the own scope ([Compliance](../compliance/index.md),
[Framework mapping](../compliance/frameworks.md)).

## What must I back up besides the built in backup archives?

`LIMDM_SESSION_KEY` and the age private key are not in the archive: keep the session key in
a password safe and the age key offline. Without the session key sealed secrets and recovery
keys are unreadable ([Operations](index.md#backup-in-short), [Backup](backup/index.md)).

## Do devices have to enroll again after a key rotation or a restore?

Not after a key rotation ([Key rotation and compromise](key-rotation.md)). After a restore,
devices keep checking in, with limits for devices that renewed their certificate or enrolled
after the backup ([Operations](index.md#restore-in-short)).

## Can I run several server instances?

Yes, behind a load balancer on one PostgreSQL database
([High availability](../installation/high-availability.md)).

## Which languages does LiMDM speak?

German, English, French, Spanish, Italian and Russian, in console, server, desktop app and
command line ([Languages and translation](../development/i18n.md)).

## Where do I report a security issue?

See [Reporting vulnerabilities](../security/reporting.md).
