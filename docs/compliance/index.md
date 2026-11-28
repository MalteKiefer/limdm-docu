---
title: "Compliance"
description: "How the agent runs checks, remediates and reports results per compliance level."
sidebar_position: 1
---

# Compliance

The agent runs the checks of the declared level, remediates where that is safe and reports
the result at every check in. Every built in check references BSI IT-Grundschutz and
ISO/IEC 27001:2022 Annex A; most also reference a CIS Benchmark recommendation (see
[Framework mapping](frameworks.md)). The **Compliance** page shows pass and fail per
check, filters by state, level and framework, shows coverage by framework, the most failing
checks, risk exceptions and the exports.

ISO 27001 and BSI IT-Grundschutz certify an organisation's ISMS, not a tool. LiMDM provides
technical controls and evidence for Linux clients. Policies, roles, risk analysis and
training stay with the ISMS.

## Levels

The `level` of the [compliance policy](policy.md#policy-comlimdmcompliance) selects the checks:

* **Level 1:** the baseline for every client (CIS Level 1, BSI basic requirements).
* **Level 2:** Level 1 plus strict checks for high protection needs (CIS Level 2). They can
  limit how a device is used (USB storage blocked, SSH keys only).

A device without a compliance library item runs no checks.

## Results

Results are `pass`, `fail`, `na` (not applicable on this device), `excepted` (excluded by
policy or a risk exception, never counted as passed) and `advisory` (failed, but marked
advisory, so not counted). A result fixed by the agent carries `remediated`.

Built in checks carry no severity; `severity` exists only for
[custom checks](custom-checks.md). The titles below are the exact titles the
agent reports (the console shows them translated).

The full list with titles, levels, remediation and references is the [check catalog](checks.md).

`disk.tpm` is `na` unless `com.limdm.diskencryption` declares `tpm2`. Without `require`
an unbound volume or a missing TPM 2.0 is reported as `na`; with `require` it fails. See
[TPM unlock](../security/tpm.md).

`limdm-agent check` prints the same report locally without changing anything;
`--level 1` or `--level 2` overrides the declared level.
