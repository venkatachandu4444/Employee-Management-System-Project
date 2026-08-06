-- ============================================================
-- HRMS DATABASE SCHEMA
-- PostgreSQL 15+
-- ============================================================

-- Extensions (Removed for H2 compatibility)

-- ─── Roles ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(200),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP
);

-- ─── Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                          BIGSERIAL PRIMARY KEY,
    email                       VARCHAR(100) NOT NULL UNIQUE,
    password                    VARCHAR(255) NOT NULL,
    first_name                  VARCHAR(100) NOT NULL,
    last_name                   VARCHAR(100) NOT NULL,
    is_enabled                  BOOLEAN NOT NULL DEFAULT TRUE,
    is_account_non_locked       BOOLEAN NOT NULL DEFAULT TRUE,
    profile_picture             VARCHAR(500),
    role_id                     BIGINT NOT NULL REFERENCES roles(id),
    password_reset_token        VARCHAR(64),
    password_reset_token_expiry TIMESTAMP,
    refresh_token               TEXT,
    created_at                  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMP
);

-- ─── Departments ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    code        VARCHAR(10)  NOT NULL UNIQUE,
    description VARCHAR(500),
    location    VARCHAR(100),
    budget      NUMERIC(15,2),
    head_id     BIGINT,  -- FK to employees (added after employees table)
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP
);

-- ─── Employees ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS employees (
    id                              BIGSERIAL PRIMARY KEY,
    employee_code                   VARCHAR(20) NOT NULL UNIQUE,
    first_name                      VARCHAR(100) NOT NULL,
    last_name                       VARCHAR(100) NOT NULL,
    email                           VARCHAR(100) NOT NULL UNIQUE,
    phone                           VARCHAR(20),
    date_of_birth                   DATE,
    gender                          VARCHAR(20),
    nationality                     VARCHAR(50),
    blood_group                     VARCHAR(5),
    profile_picture                 VARCHAR(500),
    department_id                   BIGINT REFERENCES departments(id),
    designation                     VARCHAR(100),
    employment_type                 VARCHAR(20) DEFAULT 'FULL_TIME',
    manager_id                      BIGINT REFERENCES employees(id),
    joining_date                    DATE NOT NULL,
    probation_end_date              DATE,
    salary                          NUMERIC(15,2),
    salary_currency                 VARCHAR(5) DEFAULT 'USD',
    work_location                   VARCHAR(100),
    status                          VARCHAR(20) DEFAULT 'ACTIVE',
    street_address                  VARCHAR(255),
    city                            VARCHAR(100),
    state                           VARCHAR(100),
    country                         VARCHAR(100),
    zip_code                        VARCHAR(20),
    emergency_contact_name          VARCHAR(100),
    emergency_contact_relationship  VARCHAR(50),
    emergency_contact_phone         VARCHAR(20),
    emergency_contact_email         VARCHAR(100),
    skills                          TEXT,
    notes                           TEXT,
    user_id                         BIGINT UNIQUE REFERENCES users(id),
    created_at                      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at                      TIMESTAMP
);

-- Now add the FK from departments to employees
ALTER TABLE departments
    ADD CONSTRAINT IF NOT EXISTS fk_dept_head FOREIGN KEY (head_id) REFERENCES employees(id);

-- ─── Attendance ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    clock_in        TIME,
    clock_out       TIME,
    working_hours   DOUBLE PRECISION,
    overtime_hours  DOUBLE PRECISION DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'PRESENT',
    is_late         BOOLEAN NOT NULL DEFAULT FALSE,
    remarks         VARCHAR(500),
    marked_by       BIGINT,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    UNIQUE (employee_id, attendance_date)
);

-- ─── Leave Types ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leave_types (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(50) NOT NULL UNIQUE,
    description   VARCHAR(200),
    days_allowed  INTEGER NOT NULL,
    carry_forward BOOLEAN NOT NULL DEFAULT FALSE,
    is_paid       BOOLEAN NOT NULL DEFAULT TRUE,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    color         VARCHAR(10) DEFAULT '#3B82F6',
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP
);

-- ─── Leave Requests ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leave_requests (
    id               BIGSERIAL PRIMARY KEY,
    employee_id      BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id    BIGINT NOT NULL REFERENCES leave_types(id),
    from_date        DATE NOT NULL,
    to_date          DATE NOT NULL,
    days             INTEGER NOT NULL,
    reason           VARCHAR(1000) NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    approved_by      BIGINT REFERENCES users(id),
    approved_at      TIMESTAMP,
    rejection_reason VARCHAR(500),
    attachment       VARCHAR(500),
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP
);

-- ─── Leave Balances ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leave_balances (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id   BIGINT NOT NULL REFERENCES leave_types(id),
    leave_year      INTEGER NOT NULL,
    total_days      INTEGER NOT NULL,
    used_days       INTEGER NOT NULL DEFAULT 0,
    remaining_days  INTEGER NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    UNIQUE (employee_id, leave_type_id, leave_year)
);

-- ─── Notifications ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    message     VARCHAR(1000) NOT NULL,
    type        VARCHAR(20) NOT NULL DEFAULT 'INFO',
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    action_url  VARCHAR(500),
    entity_type VARCHAR(50),
    entity_id   BIGINT,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP
);

-- ─── Documents ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
    id            BIGSERIAL PRIMARY KEY,
    employee_id   BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    name          VARCHAR(200) NOT NULL,
    document_type VARCHAR(50) NOT NULL DEFAULT 'OTHER',
    file_url      VARCHAR(500) NOT NULL,
    file_size     BIGINT,
    file_type     VARCHAR(50),
    is_verified   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP
);

-- ─── Audit Logs ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id             BIGSERIAL PRIMARY KEY,
    action         VARCHAR(100) NOT NULL,
    entity_type    VARCHAR(50) NOT NULL,
    entity_id      BIGINT,
    performed_by   VARCHAR(100) NOT NULL,
    performed_by_id BIGINT,
    details        TEXT,
    ip_address     VARCHAR(50),
    user_agent     VARCHAR(500),
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP
);

-- ─── Indexes ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_dept ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_code ON employees(employee_code);
CREATE INDEX IF NOT EXISTS idx_attendance_emp_date ON attendance(employee_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
