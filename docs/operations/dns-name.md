---
title: "Moving to another DNS name"
description: "Move the server to another DNS name without enrolling devices again."
sidebar_position: 9
---

# Moving to another DNS name

Agents keep the server URL they enrolled with and pin the device CA, not the host name.
When the server gets a new name, add every old name or IP to `LIMDM_AGENT_HOSTS`, so the
agent certificate of the server stays valid for them, and set `LIMDM_AGENT_URL` to the new
name for future enrollments. Keep the old DNS record pointing to the server.
