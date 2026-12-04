---
title: "Single sign on"
description: "Single sign on for the console with OIDC, for example Google Workspace."
sidebar_position: 10
---

# Single sign on
## Google Workspace as identity provider

Console sign in:

1. Google Cloud console, APIs and Services, Credentials: create an OAuth client of type
   **Web application** with the redirect URI `https://mdm.example.com/auth/callback`.
2. Enter issuer `https://accounts.google.com`, client ID, secret and your Workspace domain
   in **Settings, Sign in and SSO**.
3. Add the people who may use the console in **Users**, or map groups to roles.

Desktop login uses a second OAuth client of type **TVs and Limited Input devices** (device
authorization grant). See [Desktop login (PAM)](../installation/desktop-login.md).

Other providers (Entra ID, Okta, authentik, Keycloak) work the same way with their issuer URL.

## Allowed domain

**Allowed domain** is optional. With Google as issuer it is compared with the `hd` claim,
with other providers with the domain of the email address. Addresses and domains are
compared with ASCII case folding only (since 0.30.0), so look alike Unicode letters such as
`ſ` (U+017F) or `K` (U+212A) never match another address. The same rule applies to the
desktop login.

## Multi factor

**Require multi factor authentication** applies to OIDC sign ins; local accounts always use
TOTP. The callback checks the ID token:

* With **Accepted acr values** set, the server asks the provider for them (`acr_values`)
  and the `acr` claim must be one of them; `amr` is not checked then.
* Otherwise `amr` must contain `mfa`, or methods of two different factors (RFC 8176):
  knowledge (`pwd`, `pin`, `kba`), possession (`otp`, `hwk`, `swk`, `sms`, `tel`, `sc`,
  `pop`) and inherence (`fpt`, `face`, `iris`, `retina`, `vbm`). Since 0.41.0 `mca`, two
  possession methods, or one method with presence (`user`) do not count.

A sign in without enough factors is refused and audited. Under four eyes, switching off
the requirement or changing the acr values needs a second admin
([Four eyes approval](../concepts/four-eyes.md)).

## Cookies and limits

The session cookie is `__Host-limdm_session`; since 0.41.0 the OIDC flow cookie
(`__Host-limdm_oidc`) and the sign in form cookies carry the `__Host-` prefix as well
(Secure, `Path=/`, no `Domain`), so no subdomain can plant a flow or a session. Sign in
starts and callbacks are rate limited (120 per 5 minutes per source), and refused OIDC sign
ins are audited within the failure budget.

## Microsoft Entra ID

Console sign in works with the tenant specific issuer
(`https://login.microsoftonline.com/<tenant id>/v2.0`). For the desktop login, Entra ID
tokens often lack `email_verified`; since 0.30.0 the agent accepts `preferred_username`,
or `email` together with `xms_edov`, for a tenant specific Entra issuer. Other providers
still need `email_verified`. See [Desktop login (PAM)](../installation/desktop-login.md).
