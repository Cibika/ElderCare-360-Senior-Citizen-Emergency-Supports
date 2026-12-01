import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'eldercare.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS medical_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT DEFAULT 'Female',
      blood_group TEXT NOT NULL,
      allergies TEXT DEFAULT '',
      chronic_conditions TEXT DEFAULT '',
      primary_doctor_name TEXT NOT NULL,
      primary_doctor_phone TEXT NOT NULL,
      hospital_preference TEXT DEFAULT '',
      home_address TEXT NOT NULL,
      language_preference TEXT DEFAULT 'English / Tamil',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      relationship TEXT NOT NULL,
      phone TEXT NOT NULL,
      is_primary INTEGER DEFAULT 0,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sos_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      senior_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      location_label TEXT NOT NULL,
      location_source TEXT NOT NULL DEFAULT 'fallback_tamil_nadu',
      notes TEXT DEFAULT '',
      triggered_at TEXT NOT NULL,
      acknowledged_at TEXT,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS medications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      scheduled_time TEXT NOT NULL,
      instructions TEXT DEFAULT '',
      taken_today INTEGER DEFAULT 0,
      last_taken_at TEXT,
      is_missed INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      doctor_name TEXT NOT NULL,
      clinic_location TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Upcoming',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vitals_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      systolic INTEGER NOT NULL,
      diastolic INTEGER NOT NULL,
      blood_sugar INTEGER NOT NULL,
      heart_rate INTEGER NOT NULL,
      is_abnormal INTEGER DEFAULT 0,
      abnormal_flags TEXT DEFAULT '[]',
      recorded_by TEXT DEFAULT 'Senior Self-Check',
      notes TEXT DEFAULT '',
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      status TEXT NOT NULL DEFAULT 'Okay',
      mood TEXT NOT NULL,
      symptoms TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      checked_in_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS care_concierge_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Requested',
      priority TEXT DEFAULT 'Standard',
      details TEXT NOT NULL,
      requested_by TEXT DEFAULT 'Senior',
      eta_text TEXT DEFAULT 'Assigning nearest partner...',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export default db;
