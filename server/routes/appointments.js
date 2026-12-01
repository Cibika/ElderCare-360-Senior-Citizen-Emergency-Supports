import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

router.get('/', (_req, res) => {
  const items = db.prepare('SELECT * FROM appointments ORDER BY appointment_date ASC, id ASC').all();
  res.json(items);
});

router.post('/', (req, res) => {
  const {
    title,
    doctor_name,
    clinic_location,
    appointment_date,
    appointment_time,
    status = 'Upcoming',
    notes = '',
  } = req.body;

  if (!title || !doctor_name || !clinic_location || !appointment_date || !appointment_time) {
    return res.status(400).json({ error: 'Title, doctor name, location, date, and time are required.' });
  }

  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO appointments (title, doctor_name, clinic_location, appointment_date, appointment_time, status, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(title).trim(),
    String(doctor_name).trim(),
    String(clinic_location).trim(),
    String(appointment_date).trim(),
    String(appointment_time).trim(),
    String(status).trim(),
    String(notes).trim(),
    now
  );

  const created = db.prepare('SELECT * FROM appointments WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Appointment not found.' });
  }

  db.prepare(`
    UPDATE appointments
    SET title = ?, doctor_name = ?, clinic_location = ?, appointment_date = ?, appointment_time = ?, status = ?, notes = ?
    WHERE id = ?
  `).run(
    String(req.body.title ?? existing.title).trim(),
    String(req.body.doctor_name ?? existing.doctor_name).trim(),
    String(req.body.clinic_location ?? existing.clinic_location).trim(),
    String(req.body.appointment_date ?? existing.appointment_date).trim(),
    String(req.body.appointment_time ?? existing.appointment_time).trim(),
    String(req.body.status ?? existing.status).trim(),
    String(req.body.notes ?? existing.notes).trim(),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Appointment not found.' });
  }
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
