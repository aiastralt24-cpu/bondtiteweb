# Security incident and urgent vulnerability runbook

**Owner:** To be assigned by Bondtite management  
**Review cadence:** Quarterly and after a material incident or platform change  
**Classification:** Internal operational template. Replace every bracketed field before relying on it.

## Contacts and authority

| Role | Named person / service | Contact | Backup |
| --- | --- | --- | --- |
| Incident commander | [assign] | [add] | [assign] |
| CERT-In point of contact | [assign and register as applicable] | [add] | [assign] |
| Engineering lead | [assign] | [add] | [assign] |
| Hosting/provider escalation | [add account-specific route] | [add] | [add] |
| Legal/privacy communications | [assign] | [add] | [assign] |

## First response

1. Record the reporter, discovery time (UTC and IST), affected hostname/service, observed behavior, and the source of the report. Do not include passwords, tokens, or unnecessary personal data in the incident channel.
2. Open an incident record and appoint an incident commander. Preserve original alerts, relevant deployment IDs, provider ticket IDs, and available logs. Record who collected each item and when; restrict access to the evidence.
3. Assess whether there is active exploitation, data exposure, account compromise, service impact, or a newly disclosed vulnerability. Assign an initial severity and revisit it as evidence changes.
4. Contain using the least disruptive safe action: revoke affected sessions/credentials, disable a vulnerable route or integration, block abusive traffic, or roll back a deployment. Record the action, approver, timestamp, and customer impact.
5. Notify the hosting, database, storage, identity, and monitoring providers through verified account channels where their systems may be involved.

## CERT-In reporting clock

The company incident commander and designated CERT-In POC must determine applicability with the legal/compliance owner and track the applicable six-hour reporting deadline from noticing the reportable incident. Submit the information available by the deadline and provide further information through the official process as it becomes available. Use current official CERT-In channels and forms; verify them at incident time. Do not wait for complete forensics before escalating a potentially reportable incident.

| Milestone | Timestamp / owner | Evidence |
| --- | --- | --- |
| Incident noticed | [UTC / IST; source] | [alert or report reference] |
| Initial triage and commander assigned | [time; owner] | [incident record] |
| Reporting applicability decision | [time; legal/compliance] | [decision and rationale] |
| CERT-In deadline calculated | [time; POC] | [calculation] |
| Initial report submitted, if applicable | [time; POC] | [submission reference] |
| Follow-up information sent | [time; POC] | [submission reference] |

## Zero-day / urgent vulnerability response

1. Capture the advisory, affected product/version, exploit status, and publication time from the vendor and trusted advisories (CERT-In, CISA, and relevant maintainers).
2. Identify affected services and deployed versions using the dependency inventory/SBOM, lockfile, deployment records, and provider inventory. Record unknown coverage explicitly.
3. Decide whether to patch, mitigate, isolate, disable, or monitor. Track an owner, target time, validation evidence, and rollback plan. For active exploitation, use emergency change authority defined by management.
4. Validate the fix in a safe environment, then verify production version and logs. If patching is unavailable, document compensating controls and a review deadline.
5. Preserve advisory, SBOM, scan, deployment, provider ticket, and decision records according to the approved evidence retention policy.

## Recovery and closure

- Restore from a known-good backup only after the incident commander approves the recovery point and scope. Verify integrity and user access before reopening affected services.
- Revoke temporary credentials, rotate affected secrets, invalidate sessions, and confirm monitoring is active.
- Record scope, timeline, impact, notifications, evidence locations, root cause, actions taken, and unresolved risk. Do not put secrets or raw customer records in the post-incident report.
- Assign corrective actions with owners and dates; review completion and update this runbook after a tabletop or real incident.

## Exercise record

**Exercise date:** [add]  
**Participants:** [add]  
**Scenario:** [add]  
**Reporting deadline calculation and escalation tested:** [yes/no; details]  
**Evidence preservation and recovery tested:** [yes/no; details]  
**Actions, owners, and due dates:** [add]
