# Bondtite VAPT and security-framework readiness

**Assessment date:** 2026-12-21
**Target:** Bondtite public website, Payload CMS, separate lead-administration app, Vercel project, managed data/storage dependencies.
**Assessment type:** Targeted source/configuration review and passive route check. This is not a certification, legal opinion, audit attestation, or active penetration test.

## Executive status

**Status: not ready for VAPT sign-off.** Repository-side hardening is now in place for baseline response headers, scheduled dependency review, high/critical production dependency audit, build/type checks, and CycloneDX SBOM generation. Production runtime configuration, durable data services, India-resident log retention, incident response ownership, dependency remediation evidence, and authenticated operational validation remain open.

The Vercel project had no environment variables when reviewed. I added the public `NEXT_PUBLIC_SERVER_URL=https://www.bondtite.in` value to Production; no deployment was triggered. A passive request to `https://beta.bondtite.in/cms` returned HTTP 500 before that value was added. The route has not been retested after configuration. There is no Bondtite database or media store connected in Vercel. The only listed stores were Resibond-branded and were not reused.

**Status meanings:**

- **Implemented:** direct evidence exists in source or an observed control.
- **Partially implemented:** some control exists, but coverage or operating evidence is incomplete.
- **Pending:** no control or evidence was found, or infrastructure/user confirmation is still required.
- **Not applicable:** the control does not apply to this website/customer role; rationale is stated.

## CERT-In directions

The official directions require covered entities to report specified incidents within six hours, designate a CERT-In point of contact, and securely retain ICT logs for a rolling 180 days within Indian jurisdiction. The FAQ clarifies that reporting applies broadly to entities in the matter of cyber incidents and that available information can be submitted first, with additional information later. Applicability and organizational responsibilities should be confirmed with the company’s legal/compliance owner; this table does not make a legal determination.

| Area | Status | Evidence and remaining work |
| --- | --- | --- |
| Six-hour incident reporting | **Pending** | No incident classification, on-call owner, reporting checklist, or escalation exercise was found. Establish a process to report applicable incidents to CERT-In within the required window. |
| CERT-In point of contact | **Pending** | No named POC or current CERT-In contact record was supplied or found in the repository. The business owner must designate and maintain one. |
| 180-day secure ICT log retention in India | **Pending** | Application code emits limited error logs and has CMS/lead audit records, but there is no evidence of centralized, tamper-resistant retention for all relevant systems in India. Vercel documents one-day runtime-log retention on Pro by default and a default Node function region of `iad1` (Washington, D.C.). Verify the actual project region and any log drain, retention, and data-residency configuration before relying on Vercel logs. |
| Clock synchronization | **Pending** | The application uses system time for timestamps and rate-limit windows. There is no evidence that the Vercel runtime, database, log sink, and other systems are synchronized to an approved time source and that this is monitored. |
| Incident evidence and provider coordination | **Partially implemented** | Lead and CMS change audit records exist, and errors are logged without submitted lead data. A repository runbook template now covers evidence collection, provider escalation, reporting-clock tracking, response, and exercise records. Named contacts, log export, approved evidence retention, and an exercised incident workflow remain outstanding. |
| Backups and recovery | **Partially implemented** | Lead SQLite backup/restore scripts exist. No production schedule, off-site/India location, encryption, retention policy, or production restore exercise was verified. Payload database and media storage are not connected in Vercel. |
| Cloud/VPS provider subscriber-registration duties | **Not applicable to this website operator** | These specific duties in the Directions address entities operating as data-centre, VPS, cloud, or VPN service providers. Vercel’s provider obligations are outside this website code review. |
| Virtual-asset KYC/transaction records | **Not applicable** | The website has no virtual-asset exchange, custodian, or transaction functionality. |

**CERT-In source:** [Directions dated 28 April 2022](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf), [official FAQ](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf).

## OWASP Top 10:2025 mapping

The [OWASP Top 10:2025](https://top10.owasp.org/2025/) is used here as an awareness map. It is not a substitute for verification against the current [OWASP ASVS 5.0.0](https://asvs.owasp.org/) requirements; an ASVS requirement-by-requirement assessment has not been performed.

| OWASP category | Status | Bondtite evidence and gap |
| --- | --- | --- |
| A01 Broken Access Control | **Partially implemented** | Payload has role-based collection access; lead read/update/export routes check the admin session; TDS download validates product and consent. Authenticated cross-role and object-level tests were not run. The separate lead admin has password-only authentication and is not covered by Payload MFA. |
| A02 Security Misconfiguration | **Partially implemented** | `next.config.mjs` now applies `nosniff`, strict-origin referrer policy, anti-framing (`X-Frame-Options` and CSP `frame-ancestors 'none'`), a restrictive Permissions-Policy, and HSTS. Private routes retain no-store/noindex headers. Production responses have not yet been rechecked after deployment; runtime variables and durable stores are incomplete and CMS previously returned 500. |
| A03 Software Supply Chain Failures | **Partially implemented** | `package-lock.json`, weekly Dependabot updates, and a GitHub Actions workflow now provide scheduled production dependency auditing (`npm audit --omit=dev --audit-level=high`), type/build checks, and CycloneDX SBOM artifact generation. Workflow has not yet run in GitHub; existing advisories have not been triaged or fixed. Secret scanning, signed build provenance, and protected-branch enforcement remain unverified. |
| A04 Cryptographic Failures | **Partially implemented** | Lead passwords use scrypt; session identifiers are stored hashed; cookies are HttpOnly and SameSite=Strict; CMS MFA secret encryption is wired to a dedicated key. Production Payload/MFA secrets and database/storage encryption settings are not configured or verified. |
| A05 Injection | **Partially implemented** | Lead SQL statements use bound parameters; request bodies and fields are size-checked; CSV formula-leading values are escaped. Rich-text, upload, and full input surfaces have not been tested with an active security test suite. |
| A06 Insecure Design | **Partially implemented** | Same-origin checks, consent checks, honeypot fields, request bounds, and basic throttles exist. The lead backend uses a local SQLite file and SQLite-backed rate limits; these are not shared reliably across Vercel serverless instances, and the default path is not durable there. |
| A07 Authentication Failures | **Partially implemented** | Payload login has attempt limits and required TOTP MFA. The separate lead-admin app has scrypt password checks, hashed server-side sessions, and rate limits, but no MFA or identity-provider integration. Authenticated MFA enrollment and recovery were not tested. |
| A08 Software or Data Integrity Failures | **Partially implemented** | Changes flow through Git and Vercel production deploys; Vercel showed a rollback control. The new workflow emits a CycloneDX SBOM, but CI has not run; no CI-enforced review/signature policy, dependency provenance verification, or tested rollback procedure was evidenced. |
| A09 Security Logging and Alerting Failures | **Pending** | Application has a CMS change log, lead audit trail, and sanitized error logging. No centralized durable alerting or evidence of the required 180-day India-resident retention was found. Vercel’s default runtime log window is not sufficient by itself for that requirement. |
| A10 Mishandling of Exceptional Conditions | **Partially implemented** | Routes return generic client errors and log an opaque reference instead of submitted data. Production CMS currently has a server error due to incomplete environment setup; failure, restore, and degraded-mode behavior has not been exercised. |

## CIS Controls and CIS Benchmarks

The current [CIS Critical Security Controls v8.1](https://www.cisecurity.org/controls/v8) are used for operational mapping. CIS Controls are broader safeguards; they should not be confused with a benchmark scan or a compliance certification.

A direct CIS Benchmark for the Vercel application hosting product was not identified in the [CIS Benchmarks catalog](https://www.cisecurity.org/cis-benchmarks) reviewed. A CIS OS/container benchmark is therefore **not applicable to the Vercel-managed runtime from this repository’s customer scope**. If the service later includes customer-managed PostgreSQL, Linux, Docker, or Kubernetes, apply the matching current CIS Benchmark to that asset and retain assessment evidence. Vercel control-plane configuration still needs review under the shared-responsibility model.

| CIS safeguard area | Status | Evidence and remaining work |
| --- | --- | --- |
| Controls 1–2: enterprise and software inventory | **Partially implemented** | The Git repository and lockfile identify application code and package versions. No owner-maintained inventory of domains, production/preview projects, data stores, data classes, external providers, runtime regions, or software owners was found. |
| Control 3: data protection | **Partially implemented** | Lead and CMS access controls, private TDS delivery, and no-store responses exist. Production database/media are not configured; lead persistence is local SQLite by default; data classification, at-rest encryption, retention/deletion, and India-residency evidence are missing. |
| Control 4: secure configuration | **Partially implemented** | A baseline security-header policy is now in `next.config.mjs`; runtime-required checks exist in `payload.config.ts`. Production runtime setup is incomplete, and deployed response/configuration verification remains outstanding. |
| Controls 5–6: account and access management | **Partially implemented** | CMS has admin/editor roles, login lockout, and required MFA. The distinct lead-admin authentication has no MFA; account lifecycle, periodic access review, and recovery procedures are not evidenced. |
| Control 7: continuous vulnerability management | **Partially implemented** | Dependabot is configured weekly and a scheduled CI production dependency audit is present. The first GitHub run, advisory triage, remediation SLA, and resolution of known advisories remain outstanding. |
| Control 8: audit log management | **Pending** | Application audit records exist, but collection, protection, alerting, jurisdiction, and 180-day retention for all relevant logs are not demonstrated. |
| Control 11: data recovery | **Partially implemented** | Backup/restore scripts exist for leads. There is no verified production backup schedule or restore test; CMS database/media do not yet exist as configured production services. |
| Controls 12–13: network infrastructure and monitoring/defense | **Pending** | The project runs on Vercel, but project firewall/rules, rate-limit behavior at distributed scale, function region, WAF alerting, and log drains were not reviewed or evidenced. Host/network hardening is provider-owned and requires provider evidence. |
| Control 17: incident response management | **Partially implemented** | `docs/incident-response-runbook.md` provides a response/reporting template. Named owners and CERT-In POC, verified contacts, approval authority, and a completed tabletop are still needed. |
| Control 18: penetration testing | **Pending** | No authorized active VAPT or independent penetration-test report has been completed. This document is preparation only. |

## Zero-day and urgent-vulnerability preparedness

CISA’s [Vulnerability Response Playbook](https://www.cisa.gov/sites/default/files/2024-08/Federal_Government_Cybersecurity_Incident_and_Vulnerability_Response_Playbooks_508C.pdf) recommends an established identify, analyze, remediate, and report process that can cover actively exploited vulnerabilities and vulnerabilities without a CVE. The joint [SBOM guidance](https://www.cisa.gov/sites/default/files/2025-09/joint-guidance-a-shared-vision-of-software-bill-of-materials-for-cybersecurity_508c.pdf) describes SBOM use for faster component impact analysis and response.

| Preparedness capability | Status | Evidence and remaining work |
| --- | --- | --- |
| Asset and dependency inventory | **Partially implemented** | Git and lockfile are available; the new workflow generates a CycloneDX SBOM artifact. There is no maintained runtime/provider inventory, and the first generated artifact is pending a successful CI run. |
| Advisory and threat-intelligence intake | **Partially implemented** | Weekly Dependabot updates and a scheduled production dependency audit are configured. Human intake for CERT-In/CISA/vendor advisories, triage ownership, and response SLA are still missing; the workflow has not yet run. |
| Rapid impact analysis | **Partially implemented** | The runbook now directs responders to use the lockfile, SBOM, and deployment records and document unknown coverage. Named ownership, runtime/package mapping, asset criticality, and tested decision times remain outstanding. |
| Emergency patch, mitigation, and rollback | **Partially implemented** | Main-branch deployment, Vercel rollback, and runbook response steps exist. No response SLA, break-glass approval, or exercised emergency release was evidenced. |
| Containment and evidence preservation | **Partially implemented** | The runbook documents initial containment choices, evidence handling, and provider coordination. Contacts, durable log export, approved chain-of-custody procedure, and exercise evidence are pending. |
| Recovery and communications | **Partially implemented** | The runbook includes recovery, credential revocation, and a CERT-In reporting timeline template. Tested restoration objectives, named communications owner, official contact verification, and tabletop exercise remain outstanding. |

## Priority actions before a VAPT

1. Complete production runtime setup using a Bondtite-dedicated persistent database and media storage; configure `PAYLOAD_SECRET`, `TOTP_ENCRYPTION_KEY`, and `NEXT_PUBLIC_SERVER_URL`. Do not share Resibond storage.
2. Replace the lead backend’s default local SQLite persistence with a durable design suitable for Vercel, or move the application to a host with a durable private filesystem. Vercel Node.js functions document read-only filesystems with writable `/tmp` scratch space; `/tmp` is not a durable database.
3. Decide and evidence function/data regions, log-drain destination, encryption, and 180-day India-resident log retention. Vercel documents default runtime log retention of one day on Pro and default Node function region `iad1`; confirm current project-level overrides.
4. Appoint an incident owner and CERT-In POC; publish an internal incident/reporting runbook that supports the six-hour reporting deadline and rehearse it.
5. Run the new GitHub security workflow, triage and resolve production advisories, and set dependency remediation and emergency patch/rollback timelines.
6. Decide MFA/SSO for the separate lead-admin interface and verify role separation, session revocation, object-level access, and recovery paths.
7. Deploy and verify the implemented security-header baseline on production and review compatibility/headers on all public, CMS, admin, and API routes.
8. After production is configured, perform authorized authenticated VAPT with written scope, test window, source IPs, rate limits, test accounts, data-handling rules, and emergency contacts. Test staging first where possible; do not use production customer lead data for proof-of-concept payloads.
9. Run backup/restore and incident tabletop exercises using `docs/incident-response-runbook.md`; record owners, date, results, and follow-up remediation.

## Evidence and limitations

- This update added a baseline security-header policy in `next.config.mjs`, weekly npm Dependabot updates in `.github/dependabot.yml`, and `.github/workflows/security.yml` for production dependency audit, typecheck, build, and CycloneDX SBOM artifact generation. The workflow is configured but has not yet executed in GitHub; workflow success and the first retained SBOM remain pending.
- `docs/incident-response-runbook.md` is an operational template for incident intake, CERT-In reporting-clock tracking, zero-day triage, containment, recovery, and exercises. It contains placeholders and is not an approved or staffed response plan until the business assigns owners and fills in verified contacts.
- `npm run typecheck` and `npm run build` passed locally after the source header changes. The production build emitted existing compile warnings and experimental SQLite runtime warnings; it completed successfully. `npm run lint` still reports existing `any`-type errors in site/CMS code (not rerun for this change).
- The handoff workbook `outputs/bondtite-pre-vapt-action-tracker.xlsx` lists 15 pending platform, management, engineering, and independent-testing actions with suggested owners, closure evidence, and dependencies. Suggested roles are not confirmed assignments.
- The earlier Codex Security targeted source review completed with **0 validated source findings** across the selected paths, but coverage was partial and explicitly not a full or active VAPT.
- A prior dependency audit reported 27 advisories. A fresh production-only audit failed because the npm registry could not be reached, so the exact current production dependency exposure is unknown. The newly added CI audit is configured but has not yet run; no remediation is claimed.
- No authenticated production write, upload, MFA enrollment/recovery, database persistence, log-retention, incident-reporting, or restore test was completed.
- The production CMS 500 was observed before the public origin variable was added. It was not retested after the value was added; no redeployment was triggered.

## Reference versions and sources

- CERT-In Directions, 28 April 2022: [official PDF](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf); [official FAQ](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf).
- OWASP [Top 10:2025](https://top10.owasp.org/2025/) and [ASVS 5.0.0](https://asvs.owasp.org/).
- CIS [Critical Security Controls v8.1](https://www.cisecurity.org/controls/v8) and [CIS Benchmarks catalog](https://www.cisecurity.org/cis-benchmarks).
- Vercel [Node.js runtime filesystem](https://vercel.com/docs/functions/runtimes), [function regions](https://vercel.com/docs/functions/configuring-functions/region), [runtime log limits](https://vercel.com/docs/limits), and [security/compliance shared responsibility and data location](https://vercel.com/docs/security/compliance).
- CISA [Vulnerability Response Playbook](https://www.cisa.gov/sites/default/files/2024-08/Federal_Government_Cybersecurity_Incident_and_Vulnerability_Response_Playbooks_508C.pdf) and joint [SBOM guidance](https://www.cisa.gov/sites/default/files/2025-09/joint-guidance-a-shared-vision-of-software-bill-of-materials-for-cybersecurity_508c.pdf).
