-- ============================================================
-- HRMS SEED DATA
-- Demo users, departments, and employees
-- ============================================================

-- ─── Roles ──────────────────────────────────────────────────
INSERT INTO roles (name, description) VALUES
  ('ROLE_HR',          'Manage employees, departments, attendance, leave'),
  ('ROLE_MANAGER',     'Approve team leave, view team attendance'),
  ('ROLE_EMPLOYEE',    'View own profile, apply leave, attendance history');

-- ─── Demo Users ──────────────────────────────────────────────
-- All passwords = Admin@123 (BCrypt hash)
INSERT INTO users (email, password, first_name, last_name, role_id, is_enabled) VALUES
  ('hr@hrms.com',         '$2b$12$3Fyt.Ao/3yafHaCYuFVrpOOxBeClPx0BgFyCSKapxdYwGlZE35x2u', 'HR', 'Admin',       (SELECT id FROM roles WHERE name='ROLE_HR'), TRUE),
  ('manager@hrms.com',    '$2b$12$3Fyt.Ao/3yafHaCYuFVrpOOxBeClPx0BgFyCSKapxdYwGlZE35x2u', 'Michael', 'Chen',   (SELECT id FROM roles WHERE name='ROLE_MANAGER'), TRUE),
  ('employee@hrms.com',   '$2b$12$3Fyt.Ao/3yafHaCYuFVrpOOxBeClPx0BgFyCSKapxdYwGlZE35x2u', 'Emily', 'Rodriguez',(SELECT id FROM roles WHERE name='ROLE_EMPLOYEE'), TRUE);

-- ─── Departments ─────────────────────────────────────────────
INSERT INTO departments (name, code, description, location, budget, is_active) VALUES
  ('Engineering',      'ENG',  'Software development and infrastructure team', 'Floor 4', 850000.00,  TRUE),
  ('Human Resources',  'HR',   'People operations and talent acquisition',     'Floor 2', 320000.00,  TRUE),
  ('Marketing',        'MKT',  'Brand, growth, and go-to-market',              'Floor 3', 450000.00,  TRUE),
  ('Finance',          'FIN',  'Financial planning, accounting and treasury',   'Floor 1', 280000.00,  TRUE),
  ('Operations',       'OPS',  'Business operations and process management',   'Floor 2', 360000.00,  TRUE),
  ('Product',          'PRD',  'Product strategy, roadmap and UX',             'Floor 4', 520000.00,  TRUE),
  ('Sales',            'SAL',  'Revenue generation and customer success',      'Floor 3', 680000.00,  TRUE),
  ('Customer Support', 'SUP',  'Customer experience and technical support',    'Floor 1', 240000.00,  TRUE);

-- ─── Leave Types ─────────────────────────────────────────────
INSERT INTO leave_types (name, description, days_allowed, carry_forward, is_paid, color) VALUES
  ('Annual Leave',   'Paid annual leave entitlement',         24, TRUE,  TRUE,  '#3B82F6'),
  ('Sick Leave',     'Medical and health-related absences',   12, FALSE, TRUE,  '#EF4444'),
  ('Casual Leave',   'Short-notice personal leave',            6, FALSE, TRUE,  '#F59E0B'),
  ('Unpaid Leave',   'Leave without pay',                      0, FALSE, FALSE, '#6B7280'),
  ('Maternity Leave','Paid leave for new mothers',            90, FALSE, TRUE,  '#EC4899'),
  ('Paternity Leave','Paid leave for new fathers',            15, FALSE, TRUE,  '#8B5CF6'),
  ('Bereavement',    'Leave for family bereavement',           5, FALSE, TRUE,  '#374151'),
  ('Work from Home', 'Remote working days',                   12, FALSE, TRUE,  '#10B981');

-- ─── Employees (20 sample employees) ─────────────────────────
INSERT INTO employees (employee_code, first_name, last_name, email, phone, date_of_birth, gender, nationality, designation, department_id, employment_type, joining_date, probation_end_date, salary, salary_currency, work_location, status, city, country, skills, user_id)
VALUES
  -- HR Department
  ('EMP0001','Sarah',   'Johnson',  'sarah.johnson@company.com',  '+1-555-0101','1988-03-15','FEMALE','American','HR Manager',        (SELECT id FROM departments WHERE code='HR'),  'FULL_TIME','2020-01-15','2020-04-15', 95000,'USD','New York','ACTIVE','New York','USA','["HR Management","Recruitment","Employee Relations","HRIS","Conflict Resolution"]',  (SELECT id FROM users WHERE email='hr@hrms.com')),
  ('EMP0002','James',   'Wilson',   'james.wilson@company.com',   '+1-555-0102','1992-07-22','MALE',  'American','HR Specialist',     (SELECT id FROM departments WHERE code='HR'),  'FULL_TIME','2021-03-01','2021-06-01', 72000,'USD','New York','ACTIVE','New York','USA','["Recruiting","Onboarding","Benefits Administration"]', NULL),

  -- Engineering
  ('EMP0003','Michael', 'Chen',     'michael.chen@company.com',   '+1-555-0103','1985-11-08','MALE',  'Chinese', 'Engineering Manager',(SELECT id FROM departments WHERE code='ENG'),'FULL_TIME','2019-06-01','2019-09-01',125000,'USD','San Francisco','ACTIVE','San Francisco','USA','["Java","Spring Boot","System Design","Team Leadership","AWS"]', (SELECT id FROM users WHERE email='manager@hrms.com')),
  ('EMP0004','Emily',   'Rodriguez','emily.rodriguez@company.com', '+1-555-0104','1995-04-20','FEMALE','American','Software Engineer', (SELECT id FROM departments WHERE code='ENG'), 'FULL_TIME','2022-08-15','2022-11-15', 88000,'USD','San Francisco','ACTIVE','San Francisco','USA','["React","TypeScript","Node.js","PostgreSQL","GraphQL"]', (SELECT id FROM users WHERE email='employee@hrms.com')),
  ('EMP0005','David',   'Kim',      'david.kim@company.com',      '+1-555-0105','1990-09-14','MALE',  'Korean',  'Senior Developer',  (SELECT id FROM departments WHERE code='ENG'), 'FULL_TIME','2020-11-01','2021-02-01',105000,'USD','San Francisco','ACTIVE','San Francisco','USA','["Python","Django","Kubernetes","Docker","Redis"]', NULL),
  ('EMP0006','Priya',   'Patel',    'priya.patel@company.com',    '+1-555-0106','1993-02-28','FEMALE','Indian',  'Frontend Developer',(SELECT id FROM departments WHERE code='ENG'), 'FULL_TIME','2022-01-10','2022-04-10', 82000,'USD','San Francisco','ACTIVE','San Francisco','USA','["Vue.js","React","CSS","Figma","Webpack"]', NULL),
  ('EMP0007','Alex',    'Thompson', 'alex.thompson@company.com',  '+1-555-0107','1987-06-15','MALE',  'British', 'DevOps Engineer',   (SELECT id FROM departments WHERE code='ENG'), 'FULL_TIME','2021-07-01','2021-10-01', 98000,'USD','San Francisco','ACTIVE','San Francisco','USA','["AWS","Terraform","CI/CD","Jenkins","Linux"]', NULL),

  -- Marketing
  ('EMP0008','Olivia',  'Martinez', 'olivia.martinez@company.com','+1-555-0108','1991-12-03','FEMALE','American','Marketing Director',(SELECT id FROM departments WHERE code='MKT'), 'FULL_TIME','2019-09-01','2019-12-01',115000,'USD','New York','ACTIVE','New York','USA','["Brand Strategy","Digital Marketing","Analytics","Content","SEO"]', NULL),
  ('EMP0009','Lucas',   'Brown',    'lucas.brown@company.com',    '+1-555-0109','1994-05-18','MALE',  'American','Content Strategist',(SELECT id FROM departments WHERE code='MKT'), 'FULL_TIME','2022-03-15','2022-06-15', 68000,'USD','New York','ACTIVE','New York','USA','["Content Writing","SEO","Social Media","HubSpot"]', NULL),

  -- Finance
  ('EMP0010','Sophia',  'Anderson', 'sophia.anderson@company.com','+1-555-0110','1986-08-27','FEMALE','American','CFO',               (SELECT id FROM departments WHERE code='FIN'), 'FULL_TIME','2018-04-01','2018-07-01',165000,'USD','New York','ACTIVE','New York','USA','["Financial Planning","GAAP","Excel","SAP","Risk Management"]', NULL),
  ('EMP0011','Noah',    'Taylor',   'noah.taylor@company.com',    '+1-555-0111','1993-10-11','MALE',  'American','Financial Analyst', (SELECT id FROM departments WHERE code='FIN'), 'FULL_TIME','2021-09-01','2021-12-01', 78000,'USD','New York','ACTIVE','New York','USA','["Financial Modeling","Excel","Power BI","SQL","Bloomberg"]', NULL),

  -- Product
  ('EMP0012','Isabella','White',    'isabella.white@company.com', '+1-555-0112','1989-01-30','FEMALE','American','Product Manager',   (SELECT id FROM departments WHERE code='PRD'), 'FULL_TIME','2020-05-15','2020-08-15',108000,'USD','Austin','ACTIVE','Austin','USA','["Product Strategy","Agile","JIRA","Figma","Analytics"]', NULL),
  ('EMP0013','Ethan',   'Harris',   'ethan.harris@company.com',   '+1-555-0113','1996-07-04','MALE',  'American','UX Designer',       (SELECT id FROM departments WHERE code='PRD'), 'FULL_TIME','2022-11-01','2023-02-01', 76000,'USD','Austin','ACTIVE','Austin','USA','["Figma","User Research","Prototyping","Design Systems","Sketch"]', NULL),

  -- Sales
  ('EMP0014','Mia',     'Jackson',  'mia.jackson@company.com',    '+1-555-0114','1988-11-22','FEMALE','American','Sales Director',    (SELECT id FROM departments WHERE code='SAL'), 'FULL_TIME','2019-03-01','2019-06-01',118000,'USD','Chicago','ACTIVE','Chicago','USA','["Sales Strategy","CRM","Negotiation","Salesforce","Enterprise Sales"]', NULL),
  ('EMP0015','Oliver',  'Clark',    'oliver.clark@company.com',   '+1-555-0115','1997-03-09','MALE',  'American','Sales Executive',   (SELECT id FROM departments WHERE code='SAL'), 'FULL_TIME','2023-02-01','2023-05-01', 62000,'USD','Chicago','ACTIVE','Chicago','USA','["Cold Outreach","HubSpot","Demos","Pipeline Management"]', NULL),

  -- Operations
  ('EMP0016','Amelia',  'Lewis',    'amelia.lewis@company.com',   '+1-555-0116','1984-09-17','FEMALE','British', 'COO',               (SELECT id FROM departments WHERE code='OPS'), 'FULL_TIME','2017-06-01','2017-09-01',175000,'USD','New York','ACTIVE','New York','USA','["Operations Management","Six Sigma","Process Optimization","Leadership"]', NULL),
  ('EMP0017','Liam',    'Walker',   'liam.walker@company.com',    '+1-555-0117','1994-12-14','MALE',  'American','Operations Analyst',(SELECT id FROM departments WHERE code='OPS'), 'FULL_TIME','2022-06-15','2022-09-15', 71000,'USD','New York','ACTIVE','New York','USA','["Data Analysis","Process Mapping","Excel","Tableau","SQL"]', NULL),

  -- Customer Support
  ('EMP0018','Charlotte','Hall',    'charlotte.hall@company.com', '+1-555-0118','1991-04-05','FEMALE','American','Support Manager',   (SELECT id FROM departments WHERE code='SUP'), 'FULL_TIME','2020-08-01','2020-11-01', 82000,'USD','Austin','ACTIVE','Austin','USA','["Customer Success","Zendesk","Team Management","SLA Management"]', NULL),
  ('EMP0019','William', 'Young',    'william.young@company.com',  '+1-555-0119','1998-06-25','MALE',  'American','Support Agent',     (SELECT id FROM departments WHERE code='SUP'), 'FULL_TIME','2023-05-01','2023-08-01', 52000,'USD','Austin','PROBATION','Austin','USA','["Customer Service","Zendesk","Communication","Problem Solving"]', NULL),
  ('EMP0020','Ava',     'Allen',    'ava.allen@company.com',      '+1-555-0120','1990-02-18','FEMALE','American','Tech Support',      (SELECT id FROM departments WHERE code='SUP'), 'FULL_TIME','2021-04-15','2021-07-15', 58000,'USD','Austin','ACTIVE','Austin','USA','["Technical Support","Linux","Networking","JIRA","Documentation"]', NULL);

-- ─── Set Department Heads ─────────────────────────────────────
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0003') WHERE code='ENG';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0001') WHERE code='HR';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0008') WHERE code='MKT';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0010') WHERE code='FIN';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0016') WHERE code='OPS';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0012') WHERE code='PRD';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0014') WHERE code='SAL';
UPDATE departments SET head_id = (SELECT id FROM employees WHERE employee_code='EMP0018') WHERE code='SUP';

-- ─── Initialize Leave Balances for all employees ──────────────
INSERT INTO leave_balances (employee_id, leave_type_id, leave_year, total_days, used_days, remaining_days)
SELECT
    e.id,
    lt.id,
    EXTRACT(YEAR FROM NOW())::INT,
    lt.days_allowed,
    0,
    lt.days_allowed
FROM employees e
CROSS JOIN leave_types lt
WHERE lt.is_active = TRUE AND lt.days_allowed > 0;

-- ─── Sample Leave Requests ────────────────────────────────────
INSERT INTO leave_requests (employee_id, leave_type_id, from_date, to_date, days, reason, status) VALUES
  ((SELECT id FROM employees WHERE employee_code='EMP0004'), (SELECT id FROM leave_types WHERE name='Annual Leave'),  CURRENT_DATE + 7, CURRENT_DATE + 14, 7, 'Family vacation to Hawaii', 'PENDING'),
  ((SELECT id FROM employees WHERE employee_code='EMP0005'), (SELECT id FROM leave_types WHERE name='Sick Leave'),    CURRENT_DATE - 5, CURRENT_DATE - 3,  3, 'Fever and flu recovery',    'APPROVED'),
  ((SELECT id FROM employees WHERE employee_code='EMP0009'), (SELECT id FROM leave_types WHERE name='Casual Leave'),  CURRENT_DATE + 3, CURRENT_DATE + 4,  2, 'Personal errand',           'PENDING'),
  ((SELECT id FROM employees WHERE employee_code='EMP0015'), (SELECT id FROM leave_types WHERE name='Annual Leave'),  CURRENT_DATE + 14,CURRENT_DATE + 21, 7, 'Planned holiday trip',      'APPROVED'),
  ((SELECT id FROM employees WHERE employee_code='EMP0017'), (SELECT id FROM leave_types WHERE name='Casual Leave'),  CURRENT_DATE - 2, CURRENT_DATE - 2,  1, 'Bank work',                 'APPROVED');

-- ─── Sample Attendance (last 5 days) ──────────────────────────
-- (Attendance loop removed for H2 compatibility)

-- ─── Welcome Notification for demo users ──────────────────────
INSERT INTO notifications (user_id, title, message, type, is_read)
SELECT id, 'Welcome to HRMS! 🎉', 'Your account is set up and ready to use. Explore the dashboard to get started.', 'INFO', FALSE
FROM users;
