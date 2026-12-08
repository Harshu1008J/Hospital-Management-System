# Backend Deployment

The backend targets Java 25. The default Spring profile is `prod`; the application will not start with the production profile unless its database, JWT, and basic-auth settings are supplied.

## Required production configuration

Provide these values through the hosting platform's secret/configuration manager. Do not commit credentials or put them in the image.

| Variable | Requirement |
| -------- | ----------- |
| `DB_HOST` | MySQL hostname |
| `DB_PORT` | MySQL port; defaults to `3306` |
| `DB_NAME` | Existing application database |
| `DB_USERNAME` | Database user with only the required application privileges |
| `DB_PASSWORD` | Database password |
| `DB_SSL_MODE` | Defaults to `VERIFY_IDENTITY`; configure the trusted CA for the MySQL server |
| `JWT_SECRET` | Base64-encoded random key containing at least 32 bytes |
| `APP_BASIC_AUTH_USERNAME` | Required bootstrap HTTP Basic username |
| `APP_BASIC_AUTH_PASSWORD` | Required unique, high-entropy bootstrap HTTP Basic password |

`SEED_DEMO_DATA` defaults to `false`. Keep it disabled in production. Set `SPRING_PROFILES_ACTIVE=prod` explicitly in the deployment environment even though `prod` is the fallback profile. Use the `dev` profile only for local development and supply `DB_USERNAME` and `DB_PASSWORD`; credentials no longer default to `root`. The `docker` profile is for a private development network and does not enable database TLS; do not use it as the production profile.

Generate a JWT key outside the repository, for example with `openssl rand -base64 32`, then store it in the platform's secret manager. Startup validates that the configured value is valid Base64 and decodes to at least 256 bits.

## Build and run

From `backend`, run:

```powershell
mvn clean verify
java -jar target/hospital-management-system-1.0.0.jar
```

The `prod` profile validates the existing schema, uses TLS with server identity verification for MySQL, disables API documentation, and requires credentials rather than using development defaults. Graceful shutdown is enabled.

## Health checks

The following endpoints are public for orchestrator probes; health details are not exposed:

- `/actuator/health`
- `/livez`
- `/readyz` (includes database readiness)

Only the health actuator endpoint is exposed. Other application paths require authentication. Until application-specific authentication replaces the bootstrap HTTP Basic configuration, supply a dedicated high-entropy account and restrict access at the network edge.

## Test coverage and current scope

Run `mvn clean verify` to execute the Java 25 test suite. Tests cover startup/health probes, protected HTTP paths, JWT secret validation, and JPA persistence/auditing.

The current source tree does not contain REST controllers or application service flows, so this validates deployment infrastructure and persistence but not hospital user journeys. Docker is unavailable in the current validation environment; integration tests use the configured H2 MySQL-compatibility mode. Run an additional release smoke test against the actual MySQL service before production rollout.
