---
description: "Browse every admin API endpoint interactively, rendered by Swagger UI from the OpenAPI document."
---

# API reference

The interactive reference of the admin API, rendered by Swagger UI from the server's OpenAPI
document (`internal/server/openapi.json`). It is read only here: there is no server behind
the documentation, so requests cannot be sent. Your own server serves the same reference at
`/api/v1/docs`, where requests run under your role, tenant and scope
([Trying it out](index.md#trying-it-out)).

[Open the reference in a full window](swagger/index.html){ .md-button }
[Download openapi.json](openapi.json){ .md-button }

<iframe class="limdm-swagger" src="../swagger/index.html" title="LiMDM Admin API reference" loading="lazy"></iframe>
