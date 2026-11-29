---
title: "Metrics"
description: "Prometheus metrics at /metrics."
sidebar_position: 5
---

# Metrics

`GET /metrics` answers in the Prometheus text format (`text/plain; version=0.0.4`). It
needs a global, unscoped token of the role `metrics`, `admin` or `auditor`; helpdesk,
scoped and tenant tokens get `403` (`api.denied`). Setup and alerts:
[Prometheus metrics](../operations/monitoring.md#prometheus-metrics).

| Metric | Type | Labels |
|---|---|---|
| `limdm_devices` | gauge | `status` |
| `limdm_devices_last_checkin` | gauge | `age` (`lt_1h`, `lt_24h`, `lt_7d`, `lt_30d`, `ge_30d`, `never`) |
| `limdm_compliance_failing_devices` | gauge | `check` |
| `limdm_commands_open` | gauge | `status` (`pending`, `sent`) |
| `limdm_agent_versions` | gauge | `version` |
| `limdm_notifications_24h` | gauge | `result` (`ok`, `failed`) |
| `limdm_audit_chain_intact` | gauge | |
| `limdm_audit_verified_timestamp_seconds` | gauge | (only after a first verification) |
| `limdm_http_requests_total` | counter | `listener` (`console`, `agent`), `method`, `code`; per instance |
