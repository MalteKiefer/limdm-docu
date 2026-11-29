---
title: "Framework mapping"
description: "How the checks map to BSI IT-Grundschutz, CIS Benchmarks and ISO/IEC 27001."
sidebar_position: 3
---

# Framework mapping

The catalog has a version (`CatalogVersion` in `internal/agent/checks.go`, currently
`2026.11.3`). The agent reports it with every result. The evidence export and the
compliance history carry it, so a result can always be tied to the mapping it was
made with. The version is raised whenever a check, its level or a reference changes.

* **CIS:** recommendation number and title of the **CIS Ubuntu Linux 24.04 LTS Benchmark
  v1.0.0** (field `cis_benchmark` of each result). The titles are shared by the Debian and
  RHEL family benchmarks, whose numbers differ.
* **BSI:** IT-Grundschutz-Kompendium Edition 2023. Every check names the module; where a
  single requirement fits, it is named as well.
* **ISO:** ISO/IEC 27001:2022 Annex A controls.

The references of every check, with the CIS recommendation titles, are listed in the [check catalog](checks.md#references-per-check).

BSI requirements used: `SYS.2.1.A3` automatic updates, `SYS.2.3.A1` authentication of
administrators, `SYS.2.3.A4` updates and patches, `SYS.2.3.A8` AppArmor or SELinux,
`SYS.2.3.A9` passwords, `OPS.1.1.3.A15` regular updates, `OPS.1.1.5.A3` logging
configuration, `CON.1.A1` cryptographic methods.

The mapping is a technical proposal. The CIS numbers and BSI requirement IDs have not been
reviewed by a certification body. The information security officer (ISB) must confirm them
for the own scope and the benchmark edition in use.
