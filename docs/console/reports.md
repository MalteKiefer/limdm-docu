---
title: "Scheduled reports"
description: "Run saved report presets on a daily, weekly or monthly schedule."
sidebar_position: 8
---

# Scheduled reports

A saved report preset (a saved view of the list `reports`, query
`kind=<export>&...`, `days=N` for the last N days) can run daily, weekly on
Monday or monthly on the first, at 06:00 server time. The leader instance runs
it as its owner with the role, device scope and tenant the owner has at that
moment, in the tenant view it was scheduled in, through the same export as the
console (audited as `export` and `export.done`). An owner who is disabled or no
longer admin or auditor gets a failed run instead of a file.

The server keeps the last 10 files of a schedule (at most 64 MB each) and sends
the chosen notification channels a link with the row count and the SHA-256,
never the file; e-mail addresses go through the first e-mail channel of the
tenant view. Schedules with only e-mail recipients work. With tenants, the
channels of a schedule and saved views belong to one tenant. A run whose export
grows past 64 MB fails as too large. Downloading needs a sign in. Scheduling (`report.schedule`,
`report.unschedule`), every run (`report.run`, with the recipients) and every
download (`report.download`) are audited.

Since 0.41.1 a report file goes only to someone who still sees everything it was
made from. Each run records the tenant and, for owners with a device scope, the
devices it covered; the export is capped at that device list. A scoped owner
downloads a run only while it still sees every one of those devices. Runs from
before 0.41.1, whose scope is unknown, are available only to global accounts
without a device scope.
