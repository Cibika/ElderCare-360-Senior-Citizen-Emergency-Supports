import db, { initializeDatabase } from './database.js';

export function seedIfEmpty({ force = false } = {}) {
  initializeDatabase();

  const existingProfile = db.prepare('SELECT COUNT(*) AS count FROM medical_profiles').get();
  if (!force && existingProfile.count > 0) {
    return { seeded: false, message: 'Database already contains data.' };
  }

  const now = new Date();
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
  const daysFromNow = (d) => {
    const dt = new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    return dt.toISOString().slice(0, 10);
  };

  const runSeed = db.transaction(() => {
    if (force) {
      db.exec(`
        DELETE FROM medical_profiles;
        DELETE FROM emergency_contacts;
        DELETE FROM sos_alerts;
        DELETE FROM medications;
        DELETE FROM appointments;
        DELETE FROM vitals_logs;
        DELETE FROM daily_checkins;
        DELETE FROM care_concierge_requests;
      `);
    }

    db.prepare(`
      INSERT INTO medical_profiles (
        full_name, age, gender, blood_group, allergies, chronic_conditions,
        primary_doctor_name, primary_doctor_phone, hospital_preference,
        home_address, language_preference, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Meenakshi Sundaram',
      74,
      'Female',
      'O+',
      'Penicillin, Sulfa drugs, Peanuts',
      'Hypertension (Stage 1), Type 2 Diabetes Mellitus, Mild Osteoarthritis',
      'Dr. Rajeshwari Iyer (MD, Geriatrics)',
      '+91 98401 44210',
      'Apollo Specialty Hospital, Greams Road, Chennai',
      '42, 2nd Main Road, Anna Nagar East, Chennai, Tamil Nadu 600102',
      'Tamil / English',
      hoursAgo(2)
    );

    const insertContact = db.prepare(`
      INSERT INTO emergency_contacts (name, relationship, phone, is_primary, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertContact.run('Arjun Sundaram', 'Son (Primary Caregiver)', '+91 98405 11223', 1, 'Lives 15 mins away in Kilpauk. Has spare house keys.', hoursAgo(72));
    insertContact.run('Kavitha Raman', 'Daughter', '+91 98842 77890', 0, 'Available on WhatsApp & voice call anytime.', hoursAgo(72));
    insertContact.run('Dr. Rajeshwari Iyer', 'Primary Family Physician', '+91 98401 44210', 0, 'Apollo Clinic Anna Nagar (Mon-Sat 9 AM - 6 PM).', hoursAgo(72));
    insertContact.run('Senthil Kumar', 'Trusted Neighbour', '+91 94440 33198', 0, 'Ground floor apartment #101, immediate responder.', hoursAgo(72));

    const insertMed = db.prepare(`
      INSERT INTO medications (name, dosage, time_slot, scheduled_time, instructions, taken_today, last_taken_at, is_missed, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertMed.run('Metformin', '500 mg (1 Tablet)', 'Morning', '08:00 AM', 'Take after breakfast with warm water', 1, hoursAgo(6), 0, hoursAgo(120));
    insertMed.run('Amlodipine', '5 mg (1 Tablet)', 'Afternoon', '01:30 PM', 'Blood pressure control — do not skip', 0, hoursAgo(26), 1, hoursAgo(120));
    insertMed.run('Atorvastatin', '10 mg (1 Tablet)', 'Night', '09:00 PM', 'Take after dinner before sleep', 0, hoursAgo(24), 0, hoursAgo(120));

    const insertAppt = db.prepare(`
      INSERT INTO appointments (title, doctor_name, clinic_location, appointment_date, appointment_time, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAppt.run(
      'Quarterly Diabetes & BP Review',
      'Dr. Rajeshwari Iyer',
      'Apollo Clinic, Anna Nagar East, Chennai',
      daysFromNow(3),
      '10:30 AM',
      'Upcoming',
      'Bring fasting blood sugar lab report and current pill strip.',
      hoursAgo(48)
    );
    insertAppt.run(
      'Physiotherapy Knee Mobility Session',
      'Dr. Karthik Subramanian',
      'Home Visit - Anna Nagar Residence',
      daysFromNow(5),
      '04:00 PM',
      'Upcoming',
      'Gentle joint exercises and balance check.',
      hoursAgo(36)
    );

    const insertVitals = db.prepare(`
      INSERT INTO vitals_logs (systolic, diastolic, blood_sugar, heart_rate, is_abnormal, abnormal_flags, recorded_by, notes, recorded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertVitals.run(
      148, 94, 192, 86, 1,
      JSON.stringify(['High Blood Pressure (148/94 mmHg)', 'Elevated Blood Sugar (192 mg/dL)']),
      'Senior Self-Check',
      'Felt slightly dizzy before lunch; rested for 20 minutes.',
      hoursAgo(4)
    );
    insertVitals.run(
      126, 80, 134, 74, 0,
      JSON.stringify([]),
      'Caregiver Visit',
      'Morning fasting reading looked stable.',
      hoursAgo(28)
    );
    insertVitals.run(
      128, 82, 142, 76, 0,
      JSON.stringify([]),
      'Senior Self-Check',
      'Normal evening reading after walk.',
      hoursAgo(52)
    );

    db.prepare(`
      INSERT INTO daily_checkins (status, mood, symptoms, notes, checked_in_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      'Okay',
      'Feeling Good',
      'None',
      'Had breakfast and completed morning walk on terrace.',
      hoursAgo(5)
    );

    const insertConcierge = db.prepare(`
      INSERT INTO care_concierge_requests (service_type, status, priority, details, requested_by, eta_text, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertConcierge.run(
      'Medicine Delivery',
      'Confirmed',
      'Standard',
      'Monthly refill for Metformin 500mg & Amlodipine 5mg (Apollo Pharmacy Anna Nagar)',
      'Caregiver (Arjun)',
      'Delivery scheduled today 6:30 PM',
      hoursAgo(3),
      hoursAgo(2)
    );
    insertConcierge.run(
      'Home Nurse Visit',
      'Requested',
      'Standard',
      'Routine blood sample collection (HbA1c & Lipid Profile) at home',
      'Senior',
      'Assigning nearest certified nurse...',
      hoursAgo(1),
      hoursAgo(1)
    );

    db.prepare(`
      INSERT INTO sos_alerts (senior_name, status, latitude, longitude, location_label, location_source, notes, triggered_at, acknowledged_at, resolved_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Meenakshi Sundaram',
      'resolved',
      13.0850,
      80.2101,
      'Anna Nagar East, Chennai, Tamil Nadu (13.0850° N, 80.2101° E)',
      'fallback_tamil_nadu',
      'Monthly emergency drill test with family caregiver.',
      hoursAgo(72),
      hoursAgo(71.9),
      hoursAgo(71.5)
    );
  });

  runSeed();
  return { seeded: true, message: 'ElderCare 360 database seeded successfully.' };
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const force = process.argv.includes('--force');
  const result = seedIfEmpty({ force });
  console.log(result.message);
}
