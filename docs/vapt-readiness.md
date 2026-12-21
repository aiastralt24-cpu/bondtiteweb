# Bondtite VAPT readiness

**Review date:** 2026-12-21  
**Review scope:** Bondtite website source, Payload CMS, custom lead administration, document delivery, deployment configuration, and passive production route checks.

## Current status

The source builds successfully and the local CMS responds on `http://localhost:3001/cms`. The production Vercel project is not ready for CMS verification: the project Environment Variables page showed zero configured variables, and `https://beta.bondtite.in/cms` returned HTTP 500 during this review. This means production runtime settings are not in place even though Vercel marked the latest deployment as ready.

## Controls present in source

- Payload users use role checks, failed-login limits, and required TOTP MFA for CMS routes and APIs.
- Lead-admin sessions use HttpOnly, SameSite=Strict cookies; session tokens are hashed at rest; passwords use scrypt; login and export routes have rate limits.
- Lead, TDS, and admin writes check request origin. Request bodies have size limits and field validation.
- Private TDS files are returned only after the product and consent form are validated, with `Cache-Control: no-store`.
- Upload collections restrict MIME types. CMS upload and change history collection access is role gated.
- Error logs omit lead contents, credentials, and SQL values.

## Blocking deployment items

1. Provision a dedicated persistent PostgreSQL database for Bondtite and configure `DATABASE_URL`.
2. Configure `PAYLOAD_SECRET`, a 64-character hex `TOTP_ENCRYPTION_KEY`, and `NEXT_PUBLIC_SERVER_URL=https://bondtite.in` in Vercel.
3. Provision dedicated durable image storage and configure the S3-compatible `S3_BUCKET`, `S3_REGION`, endpoint and credentials. Do not reuse Resibond storage.
4. Configure the private TDS document mount or move private PDFs to an explicitly supported private object store. The current Vercel production config has no CMS database or image storage configured.
5. The custom lead backend defaults to `.data/leads.sqlite`; Vercel local filesystem storage is not durable across serverless instances/deployments. Migrate this store to persistent storage or host it on a platform with a durable mounted filesystem before relying on production lead capture.
6. Configure Google Search Console property and service-account credentials if the CMS should display Search Console metrics.
7. Confirm the intended production domain and deployment environment before entering secrets. The Vercel team usage page showed `$18.42 / $20` at review time; new managed services may incur charges.

## Verification limits

This is a source/configuration readiness review, not an authorized active penetration test. No exploit payloads, credential guessing, destructive tests, or load tests were sent to production. Production writes, MFA enrollment, media upload, database persistence, and access-control behavior remain unverified because the deployment is missing its environment configuration.

`npm run typecheck` and `npm run build` pass. `npm run lint` reports existing `any`-type lint errors in site/CMS files. `npm audit` reported 27 dependency advisories (1 critical, 9 high, 16 moderate, 1 low), but a fresh production-only audit could not reach the npm registry in this environment, so the exact current production dependency exposure is not established.
