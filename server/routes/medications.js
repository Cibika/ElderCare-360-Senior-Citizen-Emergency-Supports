import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

const VALID_SLOTS = ['Morning', 'Afternoon', 'Night'];

router.get('/', (_req, res) => {
  const meds = db.prepare(`
    SELECT * FROM medications
    ORDER BY CASE time_slot WHEN 'Morning' THEN 1 WHEN 'Afternoon' THEN 2 ELSE 3 END, id ASC
  `).all();
  res.json(meds);
});

router.post('/', (req, res) => {
  const {
    name,
    dosage,
    time_slot = 'Morning',
    scheduled_time = '08:00 AM',
    instructions = '',
    taken_today = 0,
    is_missed = 0,
  } = req.body;

  if (!name || !dosage || !VALID_SLOTS.includes(time_slot)) {
    return res.status(400).json({ error: 'Valid medication name, dosage, and time_slot (Morning/Afternoon/Night) are required.' });
  }

  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO medications (name, dosage, time_slot, scheduled_time, instructions, taken_today, last_taken_at, is_missed, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(name).trim(),
    String(dosage).trim(),
    time_slot,
    String(scheduled_time).trim(),
    String(instructions).trim(),
    taken_today ? 1 : 0,
    taken_today ? now : null,
    is_missed ? 1 : 0,
    now
  );

  const created = db.prepare('SELECT * FROM medications WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Medication not found.' });
  }

  const timeSlot = req.body.time_slot ?? existing.time_slot;
  if (!VALID_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ error: 'Invalid time_slot.' });
  }

  const takenToday = req.body.taken_today !== undefined ? (req.body.taken_today ? 1 : 0) : existing.taken_today;
  const isMissed = req.body.is_missed !== undefined ? (req.body.is_missed ? 1 : 0) : (takenToday ? 0 : existing.is_missed);
  const lastTakenAt = takenToday && !existing.taken_today ? new Date().toISOString() : existing.last_taken_at;

  db.prepare(`
    UPDATE medications
    SET name = ?, dosage = ?, time_slot = ?, scheduled_time = ?, instructions = ?,
        taken_today = ?, last_taken_at = ?, is_missed = ?
    WHERE id = ?
  `).run(
    String(req.body.name ?? existing.name).trim(),
    String(req.body.dosage ?? existing.dosage).trim(),
    timeSlot,
    String(req.body.scheduled_time ?? existing.scheduled_time).trim(),
    String(req.body.instructions ?? existing.instructions).trim(),
    takenToday,
    lastTakenAt,
    isMissed,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.post('/:id/take', (req, res) => {
  const existing = db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Medication not found.' });
  }
  const now = new Date().toISOString();
  db.prepare('UPDATE medications SET taken_today = 1, is_missed = 0, last_taken_at = ? WHERE id = ?').run(now, req.params.id);
  const updated = db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Medication not found.' });
  }
  db.prepare('DELETE FROM medications WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
