import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

const VALID_SERVICES = ['Ambulance Booking', 'Home Nurse Visit', 'Medicine Delivery'];
const VALID_STATUSES = ['Requested', 'Confirmed', 'En Route', 'Completed'];

const DEFAULT_ETA = {
  Requested: 'Assigning nearest partner...',
  Confirmed: 'Partner assigned & preparing',
  'En Route': 'Team arriving in ~15 mins',
  Completed: 'Service completed',
};

router.get('/', (_req, res) => {
  const items = db.prepare('SELECT * FROM care_concierge_requests ORDER BY id DESC').all();
  res.json(items);
});

router.post('/', (req, res) => {
  const {
    service_type,
    status = 'Requested',
    priority = 'Standard',
    details,
    requested_by = 'Senior',
    eta_text,
  } = req.body;

  if (!VALID_SERVICES.includes(service_type) || !details) {
    return res.status(400).json({ error: 'Valid service_type and details are required.' });
  }
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO care_concierge_requests (service_type, status, priority, details, requested_by, eta_text, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    service_type,
    status,
    String(priority).trim(),
    String(details).trim(),
    String(requested_by).trim(),
    String(eta_text || DEFAULT_ETA[status]).trim(),
    now,
    now
  );

  const created = db.prepare('SELECT * FROM care_concierge_requests WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM care_concierge_requests WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Concierge request not found.' });
  }

  const serviceType = req.body.service_type ?? existing.service_type;
  const status = req.body.status ?? existing.status;
  if (!VALID_SERVICES.includes(serviceType) || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid service_type or status.' });
  }

  const etaText = req.body.eta_text !== undefined
    ? req.body.eta_text
    : req.body.status && req.body.status !== existing.status
    ? DEFAULT_ETA[status]
    : existing.eta_text;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE care_concierge_requests
    SET service_type = ?, status = ?, priority = ?, details = ?, requested_by = ?, eta_text = ?, updated_at = ?
    WHERE id = ?
  `).run(
    serviceType,
    status,
    String(req.body.priority ?? existing.priority).trim(),
    String(req.body.details ?? existing.details).trim(),
    String(req.body.requested_by ?? existing.requested_by).trim(),
    String(etaText).trim(),
    now,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM care_concierge_requests WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM care_concierge_requests WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Concierge request not found.' });
  }
  db.prepare('DELETE FROM care_concierge_requests WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
