import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

export function evaluateVitals(systolic, diastolic, bloodSugar, heartRate) {
  const flags = [];
  if (systolic >= 140 || diastolic >= 90) {
    flags.push(`High Blood Pressure (${systolic}/${diastolic} mmHg)`);
  } else if (systolic <= 90 || diastolic <= 60) {
    flags.push(`Low Blood Pressure (${systolic}/${diastolic} mmHg)`);
  }

  if (bloodSugar >= 180) {
    flags.push(`Elevated Blood Sugar (${bloodSugar} mg/dL)`);
  } else if (bloodSugar <= 70) {
    flags.push(`Low Blood Sugar (${bloodSugar} mg/dL)`);
  }

  if (heartRate >= 100) {
    flags.push(`High Heart Rate (${heartRate} bpm)`);
  } else if (heartRate <= 55) {
    flags.push(`Low Heart Rate (${heartRate} bpm)`);
  }

  return {
    isAbnormal: flags.length > 0 ? 1 : 0,
    abnormalFlagsJson: JSON.stringify(flags),
    flags,
  };
}

function hydrateVital(row) {
  return {
    ...row,
    is_abnormal: Boolean(row.is_abnormal),
    abnormal_flags: (() => {
      try {
        return JSON.parse(row.abnormal_flags || '[]');
      } catch {
        return [];
      }
    })(),
  };
}

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM vitals_logs ORDER BY recorded_at DESC, id DESC').all();
  res.json(rows.map(hydrateVital));
});

router.post('/', (req, res) => {
  const systolic = Number(req.body.systolic);
  const diastolic = Number(req.body.diastolic);
  const bloodSugar = Number(req.body.blood_sugar);
  const heartRate = Number(req.body.heart_rate);

  if ([systolic, diastolic, bloodSugar, heartRate].some((n) => Number.isNaN(n) || n <= 0)) {
    return res.status(400).json({ error: 'Valid positive numbers are required for BP, Blood Sugar, and Heart Rate.' });
  }

  const { isAbnormal, abnormalFlagsJson } = evaluateVitals(systolic, diastolic, bloodSugar, heartRate);
  const now = new Date().toISOString();

  const info = db.prepare(`
    INSERT INTO vitals_logs (systolic, diastolic, blood_sugar, heart_rate, is_abnormal, abnormal_flags, recorded_by, notes, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    systolic,
    diastolic,
    bloodSugar,
    heartRate,
    isAbnormal,
    abnormalFlagsJson,
    String(req.body.recorded_by || 'Senior Self-Check').trim(),
    String(req.body.notes || '').trim(),
    now
  );

  const created = db.prepare('SELECT * FROM vitals_logs WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(hydrateVital(created));
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM vitals_logs WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Vitals reading not found.' });
  }

  const systolic = Number(req.body.systolic ?? existing.systolic);
  const diastolic = Number(req.body.diastolic ?? existing.diastolic);
  const bloodSugar = Number(req.body.blood_sugar ?? existing.blood_sugar);
  const heartRate = Number(req.body.heart_rate ?? existing.heart_rate);

  if ([systolic, diastolic, bloodSugar, heartRate].some((n) => Number.isNaN(n) || n <= 0)) {
    return res.status(400).json({ error: 'Valid positive numbers are required for vitals.' });
  }

  const { isAbnormal, abnormalFlagsJson } = evaluateVitals(systolic, diastolic, bloodSugar, heartRate);

  db.prepare(`
    UPDATE vitals_logs
    SET systolic = ?, diastolic = ?, blood_sugar = ?, heart_rate = ?,
        is_abnormal = ?, abnormal_flags = ?, recorded_by = ?, notes = ?
    WHERE id = ?
  `).run(
    systolic,
    diastolic,
    bloodSugar,
    heartRate,
    isAbnormal,
    abnormalFlagsJson,
    String(req.body.recorded_by ?? existing.recorded_by).trim(),
    String(req.body.notes ?? existing.notes).trim(),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM vitals_logs WHERE id = ?').get(req.params.id);
  res.json(hydrateVital(updated));
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM vitals_logs WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Vitals reading not found.' });
  }
  db.prepare('DELETE FROM vitals_logs WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

export default router;
