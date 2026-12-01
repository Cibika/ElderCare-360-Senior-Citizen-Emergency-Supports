import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

router.get('/', (_req, res) => {
  const contacts = db.prepare('SELECT * FROM emergency_contacts ORDER BY is_primary DESC, id ASC').all();
  res.json(contacts);
});

router.post('/', (req, res) => {
  const { name, relationship, phone, is_primary = 0, notes = '' } = req.body;
  if (!name || !relationship || !phone) {
    return res.status(400).json({ error: 'Name, relationship, and phone are required.' });
  }

  const now = new Date().toISOString();
  const makePrimary = is_primary ? 1 : 0;

  const createTx = db.transaction(() => {
    if (makePrimary) {
      db.prepare('UPDATE emergency_contacts SET is_primary = 0').run();
    }
    const info = db.prepare(`
      INSERT INTO emergency_contacts (name, relationship, phone, is_primary, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      String(name).trim(),
      String(relationship).trim(),
      String(phone).trim(),
      makePrimary,
      String(notes).trim(),
      now
    );
    return db.prepare('SELECT * FROM emergency_contacts WHERE id = ?').get(info.lastInsertRowid);
  });

  res.status(201).json(createTx());
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM emergency_contacts WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Emergency contact not found.' });
  }

  const makePrimary = req.body.is_primary !== undefined ? (req.body.is_primary ? 1 : 0) : existing.is_primary;

  const updateTx = db.transaction(() => {
    if (makePrimary) {
      db.prepare('UPDATE emergency_contacts SET is_primary = 0 WHERE id != ?').run(req.params.id);
    }
    db.prepare(`
      UPDATE emergency_contacts
      SET name = ?, relationship = ?, phone = ?, is_primary = ?, notes = ?
      WHERE id = ?
    `).run(
      String(req.body.name ?? existing.name).trim(),
      String(req.body.relationship ?? existing.relationship).trim(),
      String(req.body.phone ?? existing.phone).trim(),
      makePrimary,
      String(req.body.notes ?? existing.notes).trim(),
      req.params.id
    );
    return db.prepare('SELECT * FROM emergency_contacts WHERE id = ?').get(req.params.id);
  });

  res.json(updateTx());
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM emergency_contacts WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Emergency contact not found.' });
  }
  db.prepare('DELETE FROM emergency_contacts WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
