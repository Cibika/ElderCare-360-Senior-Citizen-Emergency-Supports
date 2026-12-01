import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

router.get('/', (_req, res) => {
  const profiles = db.prepare('SELECT * FROM medical_profiles ORDER BY id ASC').all();
  res.json(profiles);
});

router.get('/:id', (req, res) => {
  const profile = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(req.params.id);
  if (!profile) {
    return res.status(404).json({ error: 'Medical ID profile not found.' });
  }
  res.json(profile);
});

router.post('/', (req, res) => {
  const {
    full_name,
    age,
    gender = 'Female',
    blood_group,
    allergies = '',
    chronic_conditions = '',
    primary_doctor_name,
    primary_doctor_phone,
    hospital_preference = '',
    home_address,
    language_preference = 'Tamil / English',
  } = req.body;

  if (!full_name || !age || !blood_group || !primary_doctor_name || !primary_doctor_phone || !home_address) {
    return res.status(400).json({ error: 'Required medical profile fields are missing.' });
  }

  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO medical_profiles (
      full_name, age, gender, blood_group, allergies, chronic_conditions,
      primary_doctor_name, primary_doctor_phone, hospital_preference,
      home_address, language_preference, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    full_name.trim(),
    Number(age),
    gender.trim(),
    blood_group.trim(),
    allergies.trim(),
    chronic_conditions.trim(),
    primary_doctor_name.trim(),
    primary_doctor_phone.trim(),
    hospital_preference.trim(),
    home_address.trim(),
    language_preference.trim(),
    now
  );

  const created = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Medical ID profile not found.' });
  }

  const {
    full_name = existing.full_name,
    age = existing.age,
    gender = existing.gender,
    blood_group = existing.blood_group,
    allergies = existing.allergies,
    chronic_conditions = existing.chronic_conditions,
    primary_doctor_name = existing.primary_doctor_name,
    primary_doctor_phone = existing.primary_doctor_phone,
    hospital_preference = existing.hospital_preference,
    home_address = existing.home_address,
    language_preference = existing.language_preference,
  } = req.body;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE medical_profiles
    SET full_name = ?, age = ?, gender = ?, blood_group = ?, allergies = ?,
        chronic_conditions = ?, primary_doctor_name = ?, primary_doctor_phone = ?,
        hospital_preference = ?, home_address = ?, language_preference = ?, updated_at = ?
    WHERE id = ?
  `).run(
    String(full_name).trim(),
    Number(age),
    String(gender).trim(),
    String(blood_group).trim(),
    String(allergies).trim(),
    String(chronic_conditions).trim(),
    String(primary_doctor_name).trim(),
    String(primary_doctor_phone).trim(),
    String(hospital_preference).trim(),
    String(home_address).trim(),
    String(language_preference).trim(),
    now,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Medical ID profile not found.' });
  }
  db.prepare('DELETE FROM medical_profiles WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
