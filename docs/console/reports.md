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
tenant view. Downloading needs a sign in. Scheduling (`report.schedule`,
`report.unschedule`), every run (`report.run`, with the recipients) and every
download (`report.download`) are audited.
