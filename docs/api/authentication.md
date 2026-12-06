---
title: "Authentication and tokens"
description: "API tokens, their audit trail and their limits."
sidebar_position: 2
---

# Authentication and tokens
## Tokens

Admins create tokens under **Settings**, **API tokens** (`/app/settings?s=tokens`). Auditors see the
list but cannot create or revoke; the helpdesk role does not see the page.

* **Name**: up to 100 characters, shown in the audit log, for example `ticket system`.
* **Role**: `admin`, `helpdesk`, `auditor`, `software` or `metrics`. A token can do what its role can do
  in the console. `auditor` and `metrics` tokens are always read only. `metrics` tokens only
  read [`/metrics`](metrics.md); every other path answers `403`.
* **Read only**: an admin or helpdesk token that may only read.
* **Valid for days**: 1 to 365; every token expires.
* **Scope tags**: optional device tags (comma separated) for a `helpdesk` or `auditor`
  token, as for scoped console users ([Tenants](../concepts/tenants.md)). A scoped token lists,
  reads and commands only devices with one of the tags (other devices answer `404`), sees
  only their audit entries and tags, and gets `403` on `/metrics`. Empty means every device
  (of the token's tenant). Directory group scopes exist for console users only. Admin and
  metrics tokens cannot be scoped. The tags are stored as `scope_tags` with the token.
* **Tenant**: a token created while switched to a tenant (or by a tenant admin) belongs to
  that tenant ([Tenants](../concepts/tenants.md)). It lists, reads and changes only that tenant's
  devices, commands, library items, blueprints, tags and audit entries; shared library
  items and blueprints of Default are readable, never writable; objects of other tenants
  answer `404`. Tokens created in the global view are global and see every tenant. Metrics
  tokens are always global (creating one in a tenant view is refused), and tenant tokens get
  `403` on `/metrics`. Tokens of a disabled tenant answer `401` (`tenant disabled`).

The token (`lma_...`) is shown once. The server stores only its SHA-256 hash, the first 12
characters for recognition, the creator, the expiry and the last use (updated at most once a
minute). The list shows each token as active, expired or revoked. **Revoke** ends a token at
once.

**A token ends with its creator.** It works only while the account that made it is enabled
and still has at least the token's role, so disabling, demoting or removing a person stops
their tokens at once. A token minted by a token works only while that token is valid, and so
on up the chain. When the creator was limited to a device scope after minting the token, the
token works only while its scope tags stay within the creator's scope. A refused token
answers `401` with the reason (for example "the token's creator no longer has this role")
and is audited as `api.auth_failed`. An admin's own API token cannot demote or disable its
creator.

Send the token as a bearer token. The API sets no cookies and reads none, so there is nothing
for cross site requests to abuse.

```sh
curl -H "Authorization: Bearer $LIMDM_TOKEN" https://mdm.example.com/api/v1/devices?tag=finance
```

### Scopes

A token can further be limited to scopes (console form or `scopes` when created through the
API); without scopes it can do everything its role allows. `read`: the `GET` endpoints of
devices, commands, library items, blueprints and tags; `commands`: send device commands;
`library`: change library items, blueprints and devices; `audit`: the audit log; `software`: the software pages (`/api/v1/software/` and
`/api/v1/packages`); `admin`:
approvals, exceptions, tokens and tenants. A request outside the scopes answers `403` and is
audited as `api.denied`. `HEAD` requests need the same scope as `GET` and are audited like
it. A token with scopes creates only tokens limited to some of its own scopes. Further rules
for tokens with scopes:

* only tokens without scope limits create, change or reset console accounts, and only they
  approve requests for accounts or tokens;
* the webhook and tenant signing keys and secrets in webhook and CVE feed URLs need the
  `admin` scope itself (`library` is not enough);
* `/metrics` needs the `read` scope.

Tokens are rotated by creating the successor and deleting the old one (`POST` and
`DELETE /api/v1/tokens`); they are valid for at most 365 days.

### Roles

| Level | Roles | Endpoints |
|---|---|---|
| read | `admin`, `helpdesk`, `auditor`, `software` (read only tokens included) | every `GET` except the audit log |
| software_read | `admin`, `auditor`, `software` | `GET` on catalogs, apps, files and requests of the tenant |
| software | `admin`, `software`, not read only | changing catalogs, apps, installers (and their preview), uploads and secret variables of the tenant; deciding `catalog.*` and `software.*` requests of others |
| audit | `admin`, `auditor` | `GET /api/v1/audit` |
| helpdesk | `admin`, `helpdesk`, not read only | `POST /api/v1/devices/{id}/commands`; the command type decides further |
| admin | `admin`, not read only | `PATCH`, `POST`, `PUT`, `DELETE` on devices, library items, blueprints, exceptions, tokens and tenants; deciding approvals |
| metrics | `metrics`, `admin`, `auditor`; global and unscoped only | `GET /metrics` |

## Audit

Entries made through the API name the token as actor: `api:<name>#<id>`. Commands queued
through the API carry the same name as creator. In addition:

| Action | When |
|---|---|
| `api_token.create`, `api_token.revoke` | A token was created (detail: role, read only, days, prefix, scope tags) or revoked in the console |
| `api.auth_failed` | An unknown, expired, revoked or disabled tenant token was sent (detail: reason and client address) |
| `api.denied` | A valid token tried something its role, read only flag or scope does not allow (target: method and path) |
| `api.read` | A read through the API (target: method and path, detail: query). By default only the sensitive reads, `GET /api/v1/audit` and `GET /api/v1/devices/{id}`; `LIMDM_AUDIT_API_READS=all` records every read, `off` none ([Environment variables](../operations/environment.md)) |

Audit entries in `GET /api/v1/audit` carry `tenant_id` when they belong to a tenant; it is
hashed after `detail` as a fifth chain field ([Audit, notifications, approvals](../concepts/tenants.md#audit-notifications-approvals)).

## Limits

* 600 requests per minute and token; then `429` with `Retry-After: 60`.
* Failed authentications: 20 per client address and token in five minutes, as for SCIM, and
  200 per client address; then `429` with `Retry-After: 300` before the token is even
  checked. A script retrying a wrong token so locks out only that token, not valid tokens
  behind the same NAT. A request without any token counts but is not audited, and at most 30
  failures a minute go to the audit log (the server log gets every one).
* Request bodies up to 1 MiB; a larger body answers `400`.
* The console's network allow and block lists apply.
