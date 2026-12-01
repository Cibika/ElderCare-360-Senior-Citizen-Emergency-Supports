import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

const VALID_STATUSES = ['active', 'acknowledged', 'resolved'];

router.get('/', (_req, res) => {
  const alerts = db.prepare('SELECT * FROM sos_alerts ORDER BY id DESC').all();
  res.json(alerts);
});

router.post('/', (req, res) => {
  const profile = db.prepare('SELECT full_name FROM medical_profiles ORDER BY id ASC LIMIT 1').get();
  const {
    senior_name = profile?.full_name || 'Meenakshi Sundaram',
    latitude = 13.0850,
    longitude = 80.2101,
    location_label = 'Anna Nagar East, Chennai, Tamil Nadu (13.0850° N, 80.2101° E)',
    location_source = 'fallback_tamil_nadu',
    notes = 'One-tap SOS triggered from Senior Citizen Mode',
  } = req.body;

  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO sos_alerts (
      senior_name, status, latitude, longitude, location_label, location_source, notes, triggered_at
    ) VALUES (?, 'active', ?, ?, ?, ?, ?, ?)
  `).run(
    String(senior_name).trim(),
    Number(latitude),
    Number(longitude),
    String(location_label).trim(),
    String(location_source).trim(),
    String(notes).trim(),
    now
  );

  const created = db.prepare('SELECT * FROM sos_alerts WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM sos_alerts WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'SOS alert not found.' });
  }

  const nextStatus = req.body.status ?? existing.status;
  if (!VALID_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid SOS status.' });
  }

  const now = new Date().toISOString();
  const acknowledgedAt =
    nextStatus === 'acknowledged'
      ? existing.acknowledged_at || now
      : nextStatus === 'resolved'
      ? existing.acknowledged_at || now
      : null;
  const resolvedAt = nextStatus === 'resolved' ? existing.resolved_at || now : null;

  db.prepare(`
    UPDATE sos_alerts
    SET status = ?, notes = ?, location_label = ?, acknowledged_at = ?, resolved_at = ?
    WHERE id = ?
  `).run(
    nextStatus,
    String(req.body.notes ?? existing.notes).trim(),
    String(req.body.location_label ?? existing.location_label).trim(),
    acknowledgedAt,
    resolvedAt,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM sos_alerts WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM sos_alerts WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'SOS alert not found.' });
  }
  db.prepare('DELETE FROM sos_alerts WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
