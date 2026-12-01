import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

router.get('/', (_req, res) => {
  const checkins = db.prepare('SELECT * FROM daily_checkins ORDER BY checked_in_at DESC, id DESC').all();
  res.json(checkins);
});

router.post('/', (req, res) => {
  const { status = 'Okay', mood = 'Feeling Good', symptoms = 'None', notes = '' } = req.body;
  const now = new Date().toISOString();

  const info = db.prepare(`
    INSERT INTO daily_checkins (status, mood, symptoms, notes, checked_in_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    String(status).trim(),
    String(mood).trim(),
    String(symptoms).trim(),
    String(notes).trim(),
    now
  );

  const created = db.prepare('SELECT * FROM daily_checkins WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM daily_checkins WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Daily check-in not found.' });
  }

  db.prepare(`
    UPDATE daily_checkins
    SET status = ?, mood = ?, symptoms = ?, notes = ?
    WHERE id = ?
  `).run(
    String(req.body.status ?? existing.status).trim(),
    String(req.body.mood ?? existing.mood).trim(),
    String(req.body.symptoms ?? existing.symptoms).trim(),
    String(req.body.notes ?? existing.notes).trim(),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM daily_checkins WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM daily_checkins WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Daily check-in not found.' });
  }
  db.prepare('DELETE FROM daily_checkins WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
