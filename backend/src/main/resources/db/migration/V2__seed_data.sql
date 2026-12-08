-- Reference & Catalog Seed Data

INSERT INTO roles (name, description) VALUES
    ('ADMIN', 'System administrator with full access to users, departments, schedules, reports, and settings'),
    ('DOCTOR', 'Physician with access to assigned appointments, schedules, authorized patient records, and prescriptions'),
    ('RECEPTIONIST', 'Front-desk coordinator for patient registration, appointment booking, queues, and billing'),
    ('PATIENT', 'Patient portal user able to book/manage own appointments, view own medical history, prescriptions, and invoices');

INSERT INTO system_settings (setting_key, setting_value, description) VALUES
    ('hospital.name', 'MedCore General Hospital', 'Official hospital name displayed on portal and PDF receipts'),
    ('hospital.address', '420 Healthview Boulevard, Medical District, NY 10016', 'Hospital street address'),
    ('hospital.phone', '+1 (555) 234-8900', 'Main hospital contact telephone'),
    ('hospital.email', 'contact@medcore-hms.local', 'Main hospital contact email'),
    ('appointment.default_slot_minutes', '30', 'Default duration in minutes for appointment slots'),
    ('billing.tax_rate_percent', '5.0', 'Default tax percentage applied to invoice subtotals'),
    ('notifications.reminder_hours_before', '24', 'Hours ahead of appointment for automated reminder generation');

INSERT INTO departments (code, name, description, location, phone, active) VALUES
    ('CARD', 'Cardiology', 'Comprehensive cardiovascular diagnostics, interventional cardiology, and heart care.', 'Building A, Floor 3', '+1 (555) 234-8910', TRUE),
    ('NEUR', 'Neurology', 'Diagnosis and treatment of brain, spinal cord, and nervous system disorders.', 'Building A, Floor 4', '+1 (555) 234-8920', TRUE),
    ('ORTH', 'Orthopedics', 'Musculoskeletal surgery, sports medicine, joint replacement, and rehabilitation.', 'Building B, Floor 2', '+1 (555) 234-8930', TRUE),
    ('PEDS', 'Pediatrics', 'Primary and specialized healthcare for infants, children, and adolescents.', 'Building C, Floor 1', '+1 (555) 234-8940', TRUE),
    ('GMED', 'General Medicine', 'Preventive care, chronic disease management, and primary internal medicine.', 'Building A, Floor 1', '+1 (555) 234-8950', TRUE),
    ('DERM', 'Dermatology', 'Clinical and surgical care for skin, hair, and nail conditions.', 'Building B, Floor 3', '+1 (555) 234-8960', TRUE);

INSERT INTO medicines (code, name, generic_name, category, dosage_form, strength, manufacturer, unit_price, active) VALUES
    ('MED-001', 'Amoxicillin 500mg', 'Amoxicillin', 'Antibiotic', 'Capsule', '500 mg', 'MedPharm Labs', 0.85, TRUE),
    ('MED-002', 'Atorvastatin 20mg', 'Atorvastatin Calcium', 'Cardiovascular', 'Tablet', '20 mg', 'CardioCare Inc', 1.20, TRUE),
    ('MED-003', 'Lisinopril 10mg', 'Lisinopril', 'Antihypertensive', 'Tablet', '10 mg', 'CardioCare Inc', 0.75, TRUE),
    ('MED-004', 'Metformin 500mg', 'Metformin Hydrochloride', 'Antidiabetic', 'Tablet', '500 mg', 'GlucoHealth', 0.60, TRUE),
    ('MED-005', 'Ibuprofen 400mg', 'Ibuprofen', 'Analgesic / NSAID', 'Tablet', '400 mg', 'ReliefRx', 0.40, TRUE),
    ('MED-006', 'Paracetamol 500mg', 'Acetaminophen', 'Analgesic / Antipyretic', 'Tablet', '500 mg', 'ReliefRx', 0.30, TRUE),
    ('MED-007', 'Omeprazole 20mg', 'Omeprazole', 'Gastrointestinal', 'Capsule', '20 mg', 'GastroMed', 0.90, TRUE),
    ('MED-008', 'Azithromycin 250mg', 'Azithromycin', 'Antibiotic', 'Tablet', '250 mg', 'MedPharm Labs', 1.50, TRUE),
    ('MED-009', 'Cetirizine 10mg', 'Cetirizine Hydrochloride', 'Antihistamine', 'Tablet', '10 mg', 'AllerFree', 0.45, TRUE),
    ('MED-010', 'Sumatriptan 50mg', 'Sumatriptan Succinate', 'Neurology / Migraine', 'Tablet', '50 mg', 'NeuroVita', 3.40, TRUE),
    ('MED-011', 'Salbutamol Inhaler', 'Albuterol Sulfate', 'Respiratory', 'Inhaler', '100 mcg/dose', 'PulmoCare', 14.50, TRUE),
    ('MED-012', 'Hydrocortisone Cream 1%', 'Hydrocortisone', 'Dermatology', 'Topical Cream', '1% w/w', 'DermaPure', 6.25, TRUE);
