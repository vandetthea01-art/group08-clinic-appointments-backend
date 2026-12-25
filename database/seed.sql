
CREATE EXTENSION IF NOT EXISTS pgcrypto;


INSERT INTO clinics (name) VALUES
  ('ClinicEase — Toul Kork'),
  ('ClinicEase — Chamkarmon'),
  ('ClinicEase — Siem Reap');


INSERT INTO services (icon, name, description) VALUES
  ('stethoscope', 'General Checkup', 'Routine checkups and consultation.'),
  ('heart-pulse', 'Heart Care', 'Blood pressure and heart care.'),
  ('tooth', 'Dental Care', 'Dental checkups and care.'),
  ('family', 'Family Medicine', 'Care for patients across age groups.'),
  ('briefcase-medical', 'Internal Medicine', 'Comprehensive care for adult health concerns.'),
  ('heart-pulse', 'Triage & Care', 'Patient triage and coordinated nursing support.'),
  ('family', 'Pediatric Care', 'Preventive care and wellness visits for children.'),
  ('shield', 'Dermatology & Skin Care', 'Skin consultations, acne treatment, and routine screenings.'),
  ('heart-pulse', 'Women''s Health', 'Preventive screenings, wellness checks, and routine consultations.');


INSERT INTO doctors (id, name, specialty, service, bio, photo, years, experience_summary, skills, education, certifications, highlights, room, languages, qualification, fee, rating, review_count) VALUES
  ('d1', 'Dr. Sarah Johnson', 'General Physician', 'General Checkup', 'Routine consultations and preventive care.', 'image/doctors-opt/dr-sarah-johnson.webp', 12, '12 years in primary care, with a focus on preventive screening, chronic disease follow-up, and practical care plans.', ARRAY['Preventive health assessments', 'Chronic condition follow-up', 'Adult immunization', 'Patient counseling']::text[], ARRAY['MD, University of California, San Francisco', 'Residency, Family Medicine, UCSF Medical Center']::text[], ARRAY['California Physician and Surgeon License', 'American Board of Family Medicine — Board Certified']::text[], ARRAY['Uses shared decision making and plain language', 'Coordinates referrals and continuity of care']::text[], 'Toul Kork · Room 201', 'Khmer, English', 'MD, General Medicine', 25, '4.9', 128),
  ('d2', 'Dr. Michael Chen', 'Cardiologist', 'Heart Care', 'Blood pressure and heart health screenings.', 'image/doctors-opt/dr-michael-chen.webp', 15, '15 years in cardiovascular care, emphasizing risk reduction, hypertension management, and coordinated cardiac evaluation.', ARRAY['Cardiovascular risk assessment', 'Hypertension management', 'ECG interpretation', 'Lifestyle counseling']::text[], ARRAY['MD, Johns Hopkins University School of Medicine', 'Internal Medicine Residency and Cardiology Fellowship, Johns Hopkins Hospital']::text[], ARRAY['Maryland Physician License', 'American Board of Internal Medicine — Cardiovascular Disease']::text[], ARRAY['Explains test results and next steps clearly', 'Partners with patients on sustainable heart health goals']::text[], 'Chamkarmon · Room 302', 'Khmer, English, Chinese', 'MD, Cardiology', 35, '4.8', 96),
  ('d3', 'Dr. Emily Carter', 'Dental Specialist', 'Dental Care', 'Dental exams and oral care guidance.', 'image/doctors-opt/dr-emily-carter.webp', 9, '9 years providing restorative and preventive dentistry, with particular care for anxious patients and long-term oral health.', ARRAY['Comprehensive dental examinations', 'Preventive cleaning', 'Restorative fillings', 'Oral health education']::text[], ARRAY['DDS, University of Michigan School of Dentistry', 'General Practice Residency, University of Michigan Health']::text[], ARRAY['Cambodia Dental Council Registration', 'Advanced Cardiac Life Support (ACLS)']::text[], ARRAY['Offers calm, step-by-step explanations', 'Creates prevention plans tailored to patient needs']::text[], 'Siem Reap · Dental Room 105', 'Khmer, English', 'DDS, Dental Care', 30, '4.9', 114),
  ('d4', 'Dr. David Miller', 'Internal Medicine', 'Internal Medicine', 'Experienced internal medicine care for adults and complex conditions.', 'image/doctors-opt/dr-david-miller.webp', 18, '18 years caring for adults with complex and chronic conditions, focused on evidence-based assessment and care coordination.', ARRAY['Complex diagnostic assessment', 'Diabetes and hypertension care', 'Medication review', 'Preventive screening']::text[], ARRAY['MD, University of Toronto Faculty of Medicine', 'Internal Medicine Residency, Toronto General Hospital', 'Clinical Fellowship, General Internal Medicine, University Health Network']::text[], ARRAY['Ontario Independent Practice License', 'Royal College of Physicians and Surgeons of Canada — Internal Medicine']::text[], ARRAY['Coordinates care across specialties', 'Prioritizes clear follow-up plans and medication safety']::text[], 'Toul Kork · Room 204', 'English, French', 'MD, FACP', 40, '4.9', 103),
  ('d5', 'Nurse Claire Bennett', 'Triage & Care Lead', 'Triage & Care', 'Patient triage and coordinated nursing care with a personal touch.', 'image/doctors-opt/dr-claire-bennett.webp', 7, '7 years in clinical nursing and triage, supporting timely assessment, patient education, and coordinated clinic visits.', ARRAY['Patient triage', 'Vital signs assessment', 'Care coordination', 'Wound care and education']::text[], ARRAY['BSN, University of British Columbia', 'Clinical Nursing Residency, Vancouver General Hospital']::text[], ARRAY['Cambodia Nursing Council Registration', 'Basic Life Support (BLS)', 'Triage and Acuity Assessment Certificate']::text[], ARRAY['Welcomes patient concerns and escalates urgent symptoms', 'Helps patients understand preparation and follow-up']::text[], 'Chamkarmon · Care Room 110', 'Khmer, English', 'RN, BSN', 15, '4.7', 92),
  ('d6', 'Sophia Chan', 'Pediatric & Preventive Care', 'Pediatric Care', 'Preventive consultations and pediatric wellness care.', 'image/doctors-opt/dr-sophia-chan.webp', 6, '6 years in pediatric and preventive care, supporting healthy development, family education, and routine wellness visits.', ARRAY['Well-child assessments', 'Growth and development screening', 'Vaccination counseling', 'Family health education']::text[], ARRAY['MSN, Pediatric Nurse Practitioner, University of Washington', 'Pediatric Primary Care Fellowship, Seattle Children’s Hospital']::text[], ARRAY['Cambodia Nursing Council Registration', 'Pediatric Advanced Life Support (PALS)', 'Certified Pediatric Nurse Practitioner']::text[], ARRAY['Builds a welcoming, age-appropriate visit experience', 'Includes caregivers in practical wellness planning']::text[], 'Siem Reap · Pediatric Room 108', 'Khmer, English', 'NP, MSN', 20, '4.8', 84);


INSERT INTO schedules (doctor_id, days, start_time, end_time, duration_min, break_start, break_end) VALUES
  ('d1', ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri']::text[], '08:30', '16:30', 30, '12:00', '13:30'),
  ('d2', ARRAY['Mon', 'Wed', 'Fri']::text[], '09:00', '15:00', 30, '12:00', '13:00'),
  ('d3', ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']::text[], '09:00', '17:00', 45, '12:00', '13:30'),
  ('d4', ARRAY['Tue', 'Wed', 'Thu', 'Fri', 'Sat']::text[], '08:00', '16:00', 30, '12:00', '13:00'),
  ('d5', ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri']::text[], '08:00', '17:00', 30, '12:00', '13:00'),
  ('d6', ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']::text[], '08:30', '17:00', 30, '12:00', '13:00');


INSERT INTO users (name, email, phone, gender, dob, password_hash, role, doctor_id) VALUES
  ('Patient Demo', 'patient@clinicease.com', '+855 12 345 678', 'Female', '2000-01-15', crypt('1234', gen_salt('bf', 10)), 'patient', NULL),
  ('Clinic Admin', 'admin@clinicease.com', '+855 12 999 888', 'Male', '1995-05-10', crypt('admin', gen_salt('bf', 10)), 'admin', NULL),
  ('Dr. Sarah Johnson', 'sarah@clinicease.com', '+855 12 345 678', NULL, NULL, crypt('sarah', gen_salt('bf', 10)), 'doctor', 'd1'),
  ('Sokha Chan', 'sokha@example.com', '+855 11 222 333', 'Male', '1992-03-02', crypt('sokha123', gen_salt('bf', 10)), 'patient', NULL),
  ('Dara Meas', 'dara@example.com', '+855 97 444 555', 'Female', '1998-09-21', crypt('dara1234', gen_salt('bf', 10)), 'patient', NULL),
  ('Lina Sok', 'lina@example.com', '+855 15 666 777', 'Female', '2003-07-11', crypt('lina1234', gen_salt('bf', 10)), 'patient', NULL);


INSERT INTO appointments (id, user_id, doctor_id, patient_name, phone, email, clinic, service, appt_date, appt_time, reason, notes, status) VALUES
  ('CE-10001', (SELECT id FROM users WHERE email = 'patient@clinicease.com'), 'd1', 'Patient Demo', '+855 12 345 678', 'patient@clinicease.com', 'ClinicEase — Toul Kork', 'General Checkup', CURRENT_DATE + 1, '09:30', 'Routine checkup', '', 'Upcoming'),
  ('CE-10002', (SELECT id FROM users WHERE email = 'patient@clinicease.com'), 'd2', 'Patient Demo', '+855 12 345 678', 'patient@clinicease.com', 'ClinicEase — Toul Kork', 'Heart Care', CURRENT_DATE - 10, '09:30', 'Blood pressure check', '', 'Completed'),
  ('CE-10003', (SELECT id FROM users WHERE email = 'patient@clinicease.com'), 'd3', 'Patient Demo', '+855 12 345 678', 'patient@clinicease.com', 'ClinicEase — Toul Kork', 'Dental Care', CURRENT_DATE - 5, '11:15', 'Teeth cleaning', '', 'Cancelled'),
  ('CE-10004', (SELECT id FROM users WHERE email = 'sokha@example.com'), 'd1', 'Sokha Chan', '+855 11 222 333', 'sokha@example.com', 'ClinicEase — Toul Kork', 'General Checkup', CURRENT_DATE, '08:30', 'Fever and cough', '', 'Upcoming'),
  ('CE-10005', (SELECT id FROM users WHERE email = 'dara@example.com'), 'd1', 'Dara Meas', '+855 97 444 555', 'dara@example.com', 'ClinicEase — Toul Kork', 'General Checkup', CURRENT_DATE, '09:00', 'Health certificate', '', 'Upcoming'),
  ('CE-10006', (SELECT id FROM users WHERE email = 'lina@example.com'), 'd1', 'Lina Sok', '+855 15 666 777', 'lina@example.com', 'ClinicEase — Toul Kork', 'General Checkup', CURRENT_DATE + 1, '10:30', 'Headache', '', 'Upcoming'),
  ('CE-10007', (SELECT id FROM users WHERE email = 'sokha@example.com'), 'd2', 'Sokha Chan', '+855 11 222 333', 'sokha@example.com', 'ClinicEase — Toul Kork', 'Heart Care', CURRENT_DATE + 1, '09:00', 'Heart screening', '', 'Upcoming'),
  ('CE-10008', (SELECT id FROM users WHERE email = 'lina@example.com'), 'd2', 'Lina Sok', '+855 15 666 777', 'lina@example.com', 'ClinicEase — Toul Kork', 'Heart Care', CURRENT_DATE + 1, '10:00', 'Chest discomfort', '', 'Upcoming'),
  ('CE-10009', (SELECT id FROM users WHERE email = 'dara@example.com'), 'd3', 'Dara Meas', '+855 97 444 555', 'dara@example.com', 'ClinicEase — Toul Kork', 'Dental Care', CURRENT_DATE, '09:45', 'Tooth pain', '', 'Upcoming'),
  ('CE-10010', (SELECT id FROM users WHERE email = 'sokha@example.com'), 'd3', 'Sokha Chan', '+855 11 222 333', 'sokha@example.com', 'ClinicEase — Toul Kork', 'Dental Care', CURRENT_DATE, '10:30', 'Dental exam', '', 'Upcoming'),
  ('CE-10011', (SELECT id FROM users WHERE email = 'dara@example.com'), 'd3', 'Dara Meas', '+855 97 444 555', 'dara@example.com', 'ClinicEase — Toul Kork', 'Dental Care', CURRENT_DATE - 3, '09:00', 'Filling', '', 'Completed');


SELECT setval('appointment_seq', 10011);
