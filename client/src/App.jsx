import React, { useCallback, useEffect, useState } from 'react';
import { HeartPulse, ShieldAlert, UserCheck, Users } from 'lucide-react';
import { api } from './api/client';
import SeniorView from './pages/SeniorView';
import CaregiverView from './pages/CaregiverView';
import MedicalIdModal from './components/MedicalIdModal';
import SosOverlay from './components/SosOverlay';
import { speakAlert } from './utils/alerts';

export default function App() {
  const [role, setRole] = useState('senior'); // 'senior' | 'caregiver'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [profiles, setProfiles] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [medications, setMedications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [conciergeRequests, setConciergeRequests] = useState([]);
  const [sosAlerts, setSosAlerts] = useState([]);

  const [medicalIdOpen, setMedicalIdOpen] = useState(false);
  const [sosOverlayOpen, setSosOverlayOpen] = useState(false);

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [p, c, m, a, v, ch, co, s] = await Promise.all([
        api.getMedicalIds(),
        api.getContacts(),
        api.getMedications(),
        api.getAppointments(),
        api.getVitals(),
        api.getCheckins(),
        api.getConciergeRequests(),
        api.getSosAlerts(),
      ]);
      setProfiles(p);
      setContacts(c);
      setMedications(m);
      setAppointments(a);
      setVitals(v);
      setCheckins(ch);
      setConciergeRequests(co);
      setSosAlerts(s);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to ElderCare 360 API');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const interval = setInterval(() => loadAll({ silent: true }), 4000);
    return () => clearInterval(interval);
  }, [loadAll]);

  const primaryProfile = profiles[0] || null;
  const activeSos = sosAlerts.find((a) => a.status === 'active' || a.status === 'acknowledged') || null;
  const openSosCount = sosAlerts.filter((a) => a.status === 'active' || a.status === 'acknowledged').length;
  const primaryContact = contacts.find((c) => Boolean(c.is_primary)) || contacts[0] || null;

  const handleTriggerSos = async (payload) => {
    const created = await api.triggerSos(payload);
    await loadAll({ silent: true });
    setSosOverlayOpen(true);
    return created;
  };

  const handleResolveSos = async (id) => {
    await api.updateSosAlert(id, { status: 'resolved' });
    await loadAll({ silent: true });
    setSosOverlayOpen(false);
  };

  const makeCrud = (createFn, updateFn, deleteFn) => ({
    create: async (payload) => {
      const res = await createFn(payload);
      await loadAll({ silent: true });
      return res;
    },
    update: async (id, payload) => {
      const res = await updateFn(id, payload);
      await loadAll({ silent: true });
      return res;
    },
    remove: async (id) => {
      const res = await deleteFn(id);
      await loadAll({ silent: true });
      return res;
    },
  });

  return (
    <div className="min-h-screen bg-stone-100 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">
                  ElderCare 360
                </span>
                {openSosCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white animate-pulse">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {openSosCount} SOS
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-slate-500">
                Senior Citizen Emergency &amp; Daily Care Support
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMedicalIdOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-extrabold text-red-800 hover:bg-red-100 sm:text-sm"
            >
              <HeartPulse className="h-4 w-4" />
              Medical ID
            </button>

            {/* Demo Role Toggle */}
            <div
              className="inline-flex rounded-xl border border-slate-200 bg-stone-100 p-1"
              role="group"
              aria-label="Demo role toggle"
            >
              <button
                type="button"
                onClick={() => setRole('senior')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  role === 'senior'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <UserCheck className="h-4 w-4" />
                Senior Mode
              </button>
              <button
                type="button"
                onClick={() => setRole('caregiver')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  role === 'caregiver'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Users className="h-4 w-4" />
                Caregiver Dashboard
                {openSosCount > 0 && (
                  <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                    {openSosCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 pt-6 sm:px-6">
        {error && (
          <div className="mx-auto mb-6 max-w-4xl rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-sm font-bold text-red-800">
            API Connection Notice: {error}
          </div>
        )}

        {loading ? (
          <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-12 text-center text-lg font-semibold text-slate-600">
            Loading ElderCare 360 care records...
          </div>
        ) : role === 'senior' ? (
          <SeniorView
            profile={primaryProfile}
            contacts={contacts}
            medications={medications}
            appointments={appointments}
            vitals={vitals}
            checkins={checkins}
            conciergeRequests={conciergeRequests}
            activeSos={activeSos}
            onTriggerSos={handleTriggerSos}
            onOpenSosModal={() => setSosOverlayOpen(true)}
            onOpenMedicalId={() => setMedicalIdOpen(true)}
            onMarkMedTaken={async (id) => {
              await api.markMedicationTaken(id);
              await loadAll({ silent: true });
            }}
            onCreateCheckin={async (payload) => {
              const res = await api.createCheckin(payload);
              await loadAll({ silent: true });
              return res;
            }}
            onCreateVital={async (payload) => {
              const res = await api.createVital(payload);
              await loadAll({ silent: true });
              return res;
            }}
            onCreateConcierge={async (payload) => {
              const res = await api.createConciergeRequest(payload);
              await loadAll({ silent: true });
              return res;
            }}
          />
        ) : (
          <CaregiverView
            profiles={profiles}
            contacts={contacts}
            medications={medications}
            appointments={appointments}
            vitals={vitals}
            checkins={checkins}
            conciergeRequests={conciergeRequests}
            sosAlerts={sosAlerts}
            onOpenMedicalId={() => setMedicalIdOpen(true)}
            medActions={makeCrud(api.createMedication, api.updateMedication, api.deleteMedication)}
            apptActions={makeCrud(api.createAppointment, api.updateAppointment, api.deleteAppointment)}
            vitalActions={makeCrud(api.createVital, api.updateVital, api.deleteVital)}
            checkinActions={makeCrud(api.createCheckin, api.updateCheckin, api.deleteCheckin)}
            conciergeActions={makeCrud(
              api.createConciergeRequest,
              api.updateConciergeRequest,
              api.deleteConciergeRequest
            )}
            contactActions={makeCrud(api.createContact, api.updateContact, api.deleteContact)}
            profileActions={makeCrud(api.createMedicalId, api.updateMedicalId, api.deleteMedicalId)}
            sosActions={makeCrud(api.triggerSos, api.updateSosAlert, api.deleteSosAlert)}
          />
        )}
      </main>

      <MedicalIdModal
        isOpen={medicalIdOpen}
        onClose={() => setMedicalIdOpen(false)}
        profile={primaryProfile}
        contacts={contacts}
      />

      <SosOverlay
        alert={activeSos}
        isOpen={sosOverlayOpen && Boolean(activeSos)}
        onClose={() => setSosOverlayOpen(false)}
        onOpenMedicalId={() => setMedicalIdOpen(true)}
        onResolve={handleResolveSos}
        primaryContact={primaryContact}
        onReplayVoice={() =>
          speakAlert(
            `Emergency S O S active for ${activeSos?.senior_name}. Location: ${activeSos?.location_label}. You can dial 112, 108, or Elderline 14567.`,
            true
          )
        }
      />
    </div>
  );
}
