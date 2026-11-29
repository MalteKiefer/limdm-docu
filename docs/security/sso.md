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
   in **Settings, SSO**.
3. Add the people who may use the console in **Users**, or map groups to roles.

Desktop login uses a second OAuth client of type **TVs and Limited Input devices** (device
authorization grant). See [Desktop login (PAM)](../installation/desktop-login.md).

Other providers (Entra ID, Okta, authentik, Keycloak) work the same way with their issuer URL.
