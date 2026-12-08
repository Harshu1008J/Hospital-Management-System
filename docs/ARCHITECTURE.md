# Hospital Management System (HMS) — Architecture & Design

> **Disclaimer:** This is an educational software project demonstrating full-stack healthcare operations management and security practices. It is not a certified clinical or HIPAA-compliant medical device/system.

## 1. System Architecture

The platform follows a decoupled three-tier architecture:

```mermaid
flowchart LR
    User["Browser / Client\n(Admin, Doctor, Receptionist, Patient)"]
    FE["React 18 + Vite + TypeScript\nTailwind CSS, React Router, Axios, RHF + Zod"]
    API["Spring Boot 3.5 (Java 25)\nREST API (/api/v1)"]
    SEC["Spring Security 6\nJWT Access + Refresh + RBAC + Audit"]
    SVC["Service Layer\nTransactions, Validation, Scheduling, Billing"]
    REPO["Spring Data JPA / Hibernate\nFlyway Migrations"]
    DB[("MySQL 8.0\nNormalized Schema")]
    SMTP["SMTP / MailSender\n(Optional Email Notifications)"]

    User --> FE
    FE -- "HTTPS/JSON + Bearer JWT" --> API
    API --> SEC --> SVC --> REPO --> DB
    SVC -. "Async/Graceful Fallback" .-> SMTP
```

### Backend Layered Architecture (`backend/src/main/java/com/hms/`)
- `config/`: Security config, CORS, OpenAPI/Swagger, Jackson, JPA auditing, Async/Scheduling, Seed data/System settings.
- `security/`: `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `UserPrincipal`, `@PreAuthorize` ownership/access evaluators (`AccessControlService`).
- `entity/`: Normalized JPA entities mapped to MySQL tables with `BaseAuditEntity` timestamps.
- `repository/`: Spring Data JPA repositories with `JpaSpecificationExecutor`, custom JPQL queries, and pessimistic locking where needed.
- `dto/`: Request and response DTOs cleanly separated by module (`auth`, `patient`, `doctor`, `department`, `appointment`, `schedule`, `medicalrecord`, `prescription`, `medicine`, `billing`, `notification`, `analytics`, `admin`).
- `mapper/`: Explicit, type-safe entity-to-DTO mappers.
- `service/`: Business logic, `@Transactional` boundaries, double-booking prevention, IDOR ownership validation, audit logging, and notification dispatch.
- `controller/`: Thin REST controllers under `/api/v1/**` delegating exclusively to services and returning `ApiResponse<T>` / `PagedResponse<T>`.
- `exception/`: `GlobalExceptionHandler` (`@RestControllerAdvice`), domain exceptions (`ResourceNotFoundException`, `ConflictException`, `BusinessValidationException`, `UnauthorizedActionException`).
- `validation/`: Custom Bean Validation annotations and validators.

---

## 2. Database Entity-Relationship Diagram (MySQL 8 + Flyway)

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    USERS ||--o| PATIENTS : "profile"
    USERS ||--o| DOCTORS : "profile"
    USERS ||--o{ REFRESH_TOKENS : "owns"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "performs"

    DEPARTMENTS ||--o{ DOCTORS : "employs"
    DEPARTMENTS ||--o{ APPOINTMENTS : "hosts"

    PATIENTS ||--o{ APPOINTMENTS : "books"
    DOCTORS ||--o{ APPOINTMENTS : "attends"
    DOCTORS ||--o{ DOCTOR_AVAILABILITIES : "configures"

    APPOINTMENTS ||--o| MEDICAL_RECORDS : "documents"
    PATIENTS ||--o{ MEDICAL_RECORDS : "has"
    DOCTORS ||--o{ MEDICAL_RECORDS : "authors"

    MEDICAL_RECORDS ||--o{ PRESCRIPTIONS : "contains"
    PATIENTS ||--o{ PRESCRIPTIONS : "receives"
    DOCTORS ||--o{ PRESCRIPTIONS : "prescribes"

    PRESCRIPTIONS ||--|{ PRESCRIPTION_ITEMS : "includes"
    MEDICINES ||--o{ PRESCRIPTION_ITEMS : "referenced by"

    APPOINTMENTS ||--o| INVOICES : "billed via"
    PATIENTS ||--o{ INVOICES : "owes"
    INVOICES ||--o{ PAYMENTS : "settled by"
```

### Key Normalization & Integrity Rules
1. **No Duplicate User/Patient/Doctor Data**: Personal identity (`first_name`, `last_name`, `email`, `phone`, `avatar_url`) lives strictly on `users`. `patients` and `doctors` hold domain-specific attributes via `UNIQUE FK user_id`.
2. **DB-Level Double-Booking Prevention**: `appointments` maintains a generated column `active_slot_flag TINYINT AS (CASE WHEN status IN ('PENDING', 'CONFIRMED') THEN 1 ELSE NULL END) STORED` with a `UNIQUE KEY uk_doctor_active_slot (doctor_id, appointment_date, start_time, active_slot_flag)`. Combined with pessimistic overlap checks in `AppointmentService`, concurrent double-booking is impossible.
3. **Audit & Security**: Sensitive medical-record reads/writes, prescription creation, role changes, and payment recordings emit immutable `audit_logs` entries.

---

## 3. Project Folder Structure

```text
Hospital Management System/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/hms/
│       │   │   ├── HmsApplication.java
│       │   │   ├── config/
│       │   │   ├── controller/
│       │   │   ├── dto/
│       │   │   ├── entity/
│       │   │   ├── exception/
│       │   │   ├── mapper/
│       │   │   ├── repository/
│       │   │   ├── security/
│       │   │   ├── service/
│       │   │   └── validation/
│       │   └── resources/
│       │       ├── application.yml
│       │       ├── application-dev.yml
│       │       ├── application-docker.yml
│       │       └── db/migration/
│       │           ├── V1__init_schema.sql
│       │           └── V2__seed_data.sql
│       └── test/
│           ├── java/com/hms/
│           │   ├── service/
│           │   ├── controller/
│           │   ├── repository/
│           │   └── security/
│           └── resources/
│               └── application-test.yml
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── src/
│       ├── api/
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   └── charts/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       │   ├── auth/
│       │   ├── admin/
│       │   ├── doctor/
│       │   ├── receptionist/
│       │   ├── patient/
│       │   └── shared/
│       ├── routes/
│       ├── types/
│       ├── utils/
│       └── test/
├── docs/
│   ├── ARCHITECTURE.md
│   └── POSTMAN_API_GUIDE.md
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 4. Module-by-Module Implementation Plan

1. **Environment & Tooling Setup**: Ensure JDK 25, Maven, MySQL 8, and Node dependencies are ready.
2. **Backend Foundation**: `pom.xml`, `application*.yml`, Flyway `V1__init_schema.sql` & `V2__seed_data.sql`, `ApiResponse`/`PagedResponse`, `GlobalExceptionHandler`, all JPA entities.
3. **Security & Auth Module**: JWT access/refresh tokens, BCrypt, `RefreshToken` persistence, `/api/v1/auth/**` (register patient, login, refresh, logout, me), Admin user/staff management (`/api/v1/admin/users/**`), `AccessControlService` & `AuditLogService`.
4. **Core Hospital Modules**:
   - Departments (`/api/v1/departments/**`)
   - Doctors & Availability/Leave (`/api/v1/doctors/**`, `/api/v1/schedules/**`)
   - Patients (`/api/v1/patients/**`)
   - Appointments & Queue + Double-Booking Prevention (`/api/v1/appointments/**`)
5. **Clinical, Billing, Notifications & Analytics**:
   - Medical Records (`/api/v1/medical-records/**`) with strict doctor/patient/admin authorization + audit logging
   - Medicines & Prescriptions (`/api/v1/medicines/**`, `/api/v1/prescriptions/**`)
   - Billing, Invoices, Simulated Payments & Downloadable Receipts (`/api/v1/invoices/**`)
   - Notifications (in-app + optional SMTP email) (`/api/v1/notifications/**`)
   - Admin Analytics & System Settings (`/api/v1/analytics/**`, `/api/v1/settings/**`)
6. **Backend Automated Test Suite**: Unit tests, repository tests, appointment conflict tests, security RBAC/IDOR tests, and controller integration tests.
7. **Frontend Application**: Auth flow, protected role routes, responsive white/blue SaaS layout, 4 role dashboards, full interactive pages for every module, Recharts analytics, receipt download, Zod forms.
8. **Frontend Tests, Docker & Documentation**: Vitest + React Testing Library tests, `Dockerfile`s, `docker-compose.yml`, `.env.example`, `README.md`, `docs/POSTMAN_API_GUIDE.md`.
