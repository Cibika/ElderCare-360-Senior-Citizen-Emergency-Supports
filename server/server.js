import express from 'express';
import cors from 'cors';
import { seedIfEmpty } from './db/seed.js';
import medicalIdRouter from './routes/medicalId.js';
import sosRouter from './routes/sos.js';
import medicationsRouter from './routes/medications.js';
import appointmentsRouter from './routes/appointments.js';
import vitalsRouter from './routes/vitals.js';
import checkinsRouter from './routes/checkins.js';
import contactsRouter from './routes/contacts.js';
import conciergeRouter from './routes/concierge.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

// Initialize schema and auto-seed on first run if empty
seedIfEmpty({ force: false });

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ElderCare 360 API', timestamp: new Date().toISOString() });
});

app.use('/api/medical-id', medicalIdRouter);
app.use('/api/sos', sosRouter);
app.use('/api/medications', medicationsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/vitals', vitalsRouter);
app.use('/api/checkins', checkinsRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/concierge', conciergeRouter);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ElderCare 360 API running on http://localhost:${PORT}`);
});
