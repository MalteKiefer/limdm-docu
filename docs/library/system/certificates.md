---
title: "com.limdm.certificates (list)"
description: "Add CA certificates to the system trust store."
sidebar_position: 3
sidebar_label: "com.limdm.certificates (list)"
---

# `com.limdm.certificates` (list)

Console: **CA certificates**.

```json
{"certificates": [{"name": "corp-root", "pem": "-----BEGIN CERTIFICATE-----..."}]}
```

| Field | Type | Rules |
|---|---|---|
| `certificates[].name` | text | lower case letters, digits, `.`, `_`, `-`; referenced by `eap.ca_cert` of network profiles |
| `certificates[].pem` | text | exactly one PEM certificate with the CA flag; bundles are refused, and the agent installs only the validated certificate |

Merged by name. CA certificates only, added to the system trust store as `limdm-<name>` and
removed when no longer declared:

| Family | Directory | Update command |
|---|---|---|
| Debian, Ubuntu, Alpine | `/usr/local/share/ca-certificates` (`.crt`) | `update-ca-certificates` |
| Fedora, RHEL family | `/etc/pki/ca-trust/source/anchors` (`.pem`) | `update-ca-trust` |
| SUSE | `/etc/pki/trust/anchors` (`.pem`) | `update-ca-certificates` |
| Arch | `/etc/ca-certificates/trust-source/anchors` (`.crt`) | `update-ca-trust` |

In the library editor, **Add certificate file** takes a PEM or CRT file (also a bundle) and
appends its certificates to the list. The device page (**Declarations**) and the desktop app
(**Certificates**) show subject, issuer, validity and SHA-256 fingerprint of what is
installed.

## Field reference

Generated from the payload schema of the server (`GET /api/v1/schemas/{type}`), the same reference the console editor shows. Unknown fields are rejected.

### `com.limdm.certificates`

Console: **CA certificates**. CA certificates added to the system trust store.

| Field | Type | Meaning | Limits |
|---|---|---|---|
| `certificates` | list of object | **Certificates** |  |
| `certificates[].name` | string | **Name** |  |
| `certificates[].pem` | string | **Certificate (PEM)** |  |

<details>
<summary>Example payload</summary>

```json
{
  "certificates": [
    {
      "name": "corp-root",
      "pem": "-----BEGIN CERTIFICATE-----..."
    }
  ]
}
```

</details>

