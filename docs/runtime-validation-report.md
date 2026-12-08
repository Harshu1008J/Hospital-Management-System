# Runtime Validation Report

**Generated**: 2026-12-08  
**Target**: Hospital Management System backend (`backend`)

## Summary

| Step | Status | Exit Code | Details |
|------|--------|-----------|---------|
| Startup smoke | PASS | 0 | Java 25 test-profile app started; health, liveness, and readiness returned HTTP 200 |
| Integration tests | PASS | 0 | 8 tests passed; 0 failed, 0 skipped |
| Maven verify/package | PASS | 0 | `mvn clean verify` built the application JAR |
| Business API E2E | UNVERIFIED | N/A | No REST controllers or application service flows are present |

**Overall**: NEEDS_SIGNOFF — runtime configuration and automated infrastructure tests pass, but a production MySQL smoke test and business-flow E2E tests remain unverified.

## Test Strategy and Environment

- **Application type**: Spring Boot REST backend; no controllers or browser UI were found.
- **Infrastructure tier**: Docker-based MySQL was unavailable. `Get-Command docker` found no Docker command, so integration tests used the existing H2 in-memory database in MySQL compatibility mode.
- **Browser tier**: Not applicable; this workspace contains no browser UI. Node.js 24.14.0 is installed.
- **Playwright**: Not used; there is no browser application to exercise.
- **Known infrastructure gap**: H2 tests do not verify MySQL-specific migration SQL, TLS, or production database permissions. Flyway is disabled in the test profile.

## Test Evidence

`mvn clean verify` on Java 25.0.2 completed with exit code 0:

- `JwtPropertiesTest`: validates strong Base64 JWT secrets, positive lifetimes, and missing/invalid secret rejection.
- `HealthEndpointIntegrationTest`: starts a random-port application and checks public health, liveness, and readiness endpoints.
- `SecurityConfigurationIntegrationTest`: confirms non-health actuator endpoints require authentication.
- `DepartmentAuditingIntegrationTest`: writes and reads a department through H2 and verifies persisted audit timestamps.

The standalone test-profile startup smoke check returned HTTP 200 from `/actuator/health` (`UP`), `/livez`, and `/readyz`. Test reports are in `backend/target/surefire-reports/`.

## Verdict

```text
environment:
  docker: UNAVAILABLE — Get-Command docker found no command
  node: AVAILABLE — v24.14.0
  playwright: NOT APPLICABLE — API-only backend; no browser UI
  infra-tier: FALLBACK(embedded/in-memory) — H2 used because Docker is unavailable
  browser-tier: SKIPPED — no rendered UI or SPA exists
startup: PASS — Java 25 test-profile application; health, liveness, readiness returned HTTP 200
integration: PASS — exit_code: 0, passed: 8, failed: 0, skipped: 0; H2, security filters, configuration validation, and JPA auditing
e2e: UNVERIFIED — exit_code: N/A; no business controllers or user journeys are implemented
overall: NEEDS_SIGNOFF — run release verification against production MySQL and add E2E coverage when application flows exist
```
