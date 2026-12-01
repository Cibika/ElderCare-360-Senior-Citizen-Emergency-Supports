import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  HeartPulse,
  MapPin,
  Phone,
  Pill,
  Plus,
  ShieldAlert,
  Siren,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import CrudModal from '../components/CrudModal';
import { formatDateTime } from '../utils/vitals';

const TABS = [
  { id: 'medications', label: 'Medications & Appts', icon: Pill },
  { id: 'vitals', label: 'Vitals & Check-ins', icon: Activity },
  { id: 'concierge', label: 'Care Concierge', icon: Truck },
  { id: 'contacts', label: 'Emergency Contacts', icon: Users },
  { id: 'medical-id', label: 'Medical ID', icon: HeartPulse },
  { id: 'sos', label: 'SOS Alert Log', icon: Siren },
];

const CONCIERGE_STATUS_STEPS = ['Requested', 'Confirmed', 'En Route', 'Completed'];

export default function CaregiverView({
  profiles,
  contacts,
  medications,
  appointments,
  vitals,
  checkins,
  conciergeRequests,
  sosAlerts,
  onOpenMedicalId,
  // CRUD callbacks
  medActions,
  apptActions,
  vitalActions,
  checkinActions,
  conciergeActions,
  contactActions,
  profileActions,
  sosActions,
}) {
  const [activeTab, setActiveTab] = useState('medications');
  const [modalState, setModalState] = useState({ type: null, mode: 'create', data: {} });
  const [formError, setFormError] = useState('');

  const openAlerts = sosAlerts.filter((a) => a.status === 'active' || a.status === 'acknowledged');
  const abnormalVitals = vitals.filter((v) => v.is_abnormal);
  const missedMeds = medications.filter((m) => !m.taken_today && m.is_missed);
  const takenCount = medications.filter((m) => m.taken_today).length;
  const openConciergeCount = conciergeRequests.filter((c) => c.status !== 'Completed').length;

  const openModal = (type, mode, data = {}) => {
    setFormError('');
    setModalState({ type, mode, data: { ...data } });
  };

  const closeModal = () => {
    setFormError('');
    setModalState({ type: null, mode: 'create', data: {} });
  };

  const updateField = (key, value) => {
    setModalState((prev) => ({ ...prev, data: { ...prev.data, [key]: value } }));
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const { type, mode, data } = modalState;
    try {
      if (type === 'medication') {
        if (mode === 'create') await medActions.create(data);
        else await medActions.update(data.id, data);
      } else if (type === 'appointment') {
        if (mode === 'create') await apptActions.create(data);
        else await apptActions.update(data.id, data);
      } else if (type === 'vital') {
        if (mode === 'create') await vitalActions.create(data);
        else await vitalActions.update(data.id, data);
      } else if (type === 'checkin') {
        if (mode === 'create') await checkinActions.create(data);
        else await checkinActions.update(data.id, data);
      } else if (type === 'concierge') {
        if (mode === 'create') await conciergeActions.create(data);
        else await conciergeActions.update(data.id, data);
      } else if (type === 'contact') {
        if (mode === 'create') await contactActions.create(data);
        else await contactActions.update(data.id, data);
      } else if (type === 'profile') {
        if (mode === 'create') await profileActions.create(data);
        else await profileActions.update(data.id, data);
      } else if (type === 'sos') {
        if (mode === 'create') await sosActions.create(data);
        else await sosActions.update(data.id, data);
      }
      closeModal();
    } catch (err) {
      setFormError(err.message || 'Operation failed');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* LIVE SOS EMERGENCY STATUS BANNER */}
      {openAlerts.map((alert) => {
        const isAck = alert.status === 'acknowledged';
        return (
          <div
            key={alert.id}
            className={`rounded-2xl border-2 p-5 shadow-md ${
              isAck
                ? 'border-amber-500 bg-amber-50'
                : 'border-red-600 bg-red-50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${
                    isAck ? 'bg-amber-600' : 'bg-red-600 animate-pulse'
                  }`}
                >
                  <Siren className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white ${
                        isAck ? 'bg-amber-700' : 'bg-red-700'
                      }`}
                    >
                      {isAck ? 'Acknowledged · Help Dispatched' : 'Active Emergency SOS'}
                    </span>
                    <span className="text-sm font-semibold text-slate-600">
                      Ticket #{alert.id} · {formatDateTime(alert.triggered_at)}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                    SOS Alert from {alert.senior_name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    <MapPin className="h-4 w-4 shrink-0 text-red-700" />
                    {alert.location_label}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!isAck && (
                  <button
                    type="button"
                    onClick={() => sosActions.update(alert.id, { status: 'acknowledged' })}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-extrabold text-white shadow hover:bg-amber-700"
                  >
                    <Ambulance className="h-4 w-4" />
                    Acknowledge &amp; Dispatch Help
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => sosActions.update(alert.id, { status: 'resolved' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-extrabold text-white shadow hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* ABNORMAL VITALS / MISSED DOSE FLAGS */}
      {(abnormalVitals.length > 0 || missedMeds.length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {abnormalVitals.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-300 bg-white p-4 shadow-sm">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="text-sm font-extrabold text-red-900">
                  Abnormal Health Vitals Flagged ({abnormalVitals.length})
                </p>
                <p className="mt-0.5 text-sm text-slate-700">
                  Latest flagged: {abnormalVitals[0].abnormal_flags.join(' · ')} (
                  {formatDateTime(abnormalVitals[0].recorded_at)})
                </p>
              </div>
            </div>
          )}
          {missedMeds.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-white p-4 shadow-sm">
              <Pill className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-extrabold text-amber-900">
                  Missed Medication Alert ({missedMeds.length})
                </p>
                <p className="mt-0.5 text-sm text-slate-700">
                  Overdue: {missedMeds.map((m) => `${m.name} (${m.time_slot})`).join(', ')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* KPI SUMMARY CARDS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">SOS Status</p>
          <p className={`mt-1 text-2xl font-black ${openAlerts.length ? 'text-red-700' : 'text-emerald-700'}`}>
            {openAlerts.length ? `${openAlerts.length} Active` : 'All Clear'}
          </p>
          <p className="mt-1 text-xs text-slate-500">{sosAlerts.length} total logged tickets</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Medication Adherence</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {takenCount} / {medications.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{missedMeds.length} missed dose(s)</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Latest Vitals</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {vitals[0] ? `${vitals[0].systolic}/${vitals[0].diastolic}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {vitals[0] ? `Sugar ${vitals[0].blood_sugar} · HR ${vitals[0].heart_rate}` : 'No readings'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Care Concierge</p>
          <p className="mt-1 text-2xl font-black text-teal-800">{openConciergeCount} Open</p>
          <p className="mt-1 text-xs text-slate-500">{checkins[0]?.mood || 'No check-in today'}</p>
        </div>
      </div>

      {/* SECTION TABS */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                active
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-stone-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.id === 'sos' && openAlerts.length > 0 && (
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
                  {openAlerts.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MEDICATIONS & APPOINTMENTS */}
      {activeTab === 'medications' && (
        <div className="space-y-6">
          {/* Medications Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Medication Schedule</h3>
                <p className="text-sm text-slate-600">Full CRUD management for daily prescriptions</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openModal('medication', 'create', {
                    name: '',
                    dosage: '',
                    time_slot: 'Morning',
                    scheduled_time: '08:30 AM',
                    instructions: '',
                    taken_today: false,
                    is_missed: false,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                Add Medication
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 pr-4">Medicine</th>
                    <th className="py-3 pr-4">Slot &amp; Time</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {medications.map((med) => (
                    <tr key={med.id} className="hover:bg-stone-50">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-slate-900">{med.name}</p>
                        <p className="text-xs text-slate-600">
                          {med.dosage} {med.instructions ? `· ${med.instructions}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-slate-800">{med.time_slot}</span>
                        <p className="text-xs text-slate-500">{med.scheduled_time}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        {med.taken_today ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Taken
                          </span>
                        ) : med.is_missed ? (
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                            Missed Dose
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              medActions.update(med.id, {
                                taken_today: !med.taken_today,
                                is_missed: false,
                              })
                            }
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                          >
                            {med.taken_today ? 'Reset' : 'Mark Taken'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openModal('medication', 'edit', {
                                ...med,
                                taken_today: Boolean(med.taken_today),
                                is_missed: Boolean(med.is_missed),
                              })
                            }
                            className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100"
                            aria-label={`Edit ${med.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => medActions.remove(med.id)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            aria-label={`Delete ${med.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Appointments Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-teal-700" />
                <h3 className="text-lg font-extrabold text-slate-900">Doctor Appointments</h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  openModal('appointment', 'create', {
                    title: '',
                    doctor_name: '',
                    clinic_location: '',
                    appointment_date: new Date().toISOString().slice(0, 10),
                    appointment_time: '10:30 AM',
                    status: 'Upcoming',
                    notes: '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add Appointment
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-stone-50 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-900">{appt.title}</h4>
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                        {appt.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-teal-800">
                      {appt.appointment_date} · {appt.appointment_time}
                    </p>
                    <p className="text-sm text-slate-700">
                      {appt.doctor_name} — {appt.clinic_location}
                    </p>
                    {appt.notes && <p className="mt-1 text-xs text-slate-600">{appt.notes}</p>}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openModal('appointment', 'edit', appt)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => apptActions.remove(appt.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VITALS HISTORY & CHECK-INS */}
      {activeTab === 'vitals' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Vitals History</h3>
                <p className="text-sm text-slate-600">
                  Automatic abnormal flags trigger when BP ≥140/90 or ≤90/60, Sugar ≥180 or ≤70, HR ≥100 or ≤55
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openModal('vital', 'create', {
                    systolic: 124,
                    diastolic: 80,
                    blood_sugar: 130,
                    heart_rate: 74,
                    recorded_by: 'Caregiver Log',
                    notes: '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                Log Vitals
              </button>
            </div>

            <div className="space-y-3">
              {vitals.map((v) => (
                <div
                  key={v.id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
                    v.is_abnormal ? 'border-red-300 bg-red-50/60' : 'border-slate-200 bg-stone-50'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-slate-900">
                        BP {v.systolic}/{v.diastolic} mmHg
                      </span>
                      <span className="text-sm font-bold text-slate-700">
                        · Sugar {v.blood_sugar} mg/dL · HR {v.heart_rate} bpm
                      </span>
                      {v.is_abnormal ? (
                        <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                          ABNORMAL
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          Normal
                        </span>
                      )}
                    </div>
                    {v.abnormal_flags?.length > 0 && (
                      <p className="mt-1 text-xs font-bold text-red-800">
                        Flags: {v.abnormal_flags.join(' | ')}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-600">
                      {formatDateTime(v.recorded_at)} · By {v.recorded_by}
                      {v.notes ? ` · ${v.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openModal('vital', 'edit', v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => vitalActions.remove(v.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Check-Ins CRUD */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-teal-700" />
                <h3 className="text-lg font-extrabold text-slate-900">Daily Wellness Check-Ins</h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  openModal('checkin', 'create', {
                    status: 'Okay',
                    mood: 'Feeling Good',
                    symptoms: 'None',
                    notes: '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add Check-In
              </button>
            </div>

            <div className="space-y-2.5">
              {checkins.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-stone-50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {c.mood} <span className="text-xs font-semibold text-teal-700">({c.status})</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Symptoms: {c.symptoms || 'None'} · {formatDateTime(c.checked_in_at)}
                      {c.notes ? ` · ${c.notes}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openModal('checkin', 'edit', c)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => checkinActions.remove(c.id)}
                      className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CARE CONCIERGE */}
      {activeTab === 'concierge' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Care Concierge Requests</h3>
              <p className="text-sm text-slate-600">
                Track &amp; manage Ambulance Bookings, Home Nurse Visits, and Medicine Deliveries
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openModal('concierge', 'create', {
                  service_type: 'Home Nurse Visit',
                  status: 'Requested',
                  priority: 'Standard',
                  details: '',
                  requested_by: 'Caregiver',
                  eta_text: 'Assigning nearest partner...',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              New Concierge Request
            </button>
          </div>

          <div className="space-y-3">
            {conciergeRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-stone-50 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-slate-900">{req.service_type}</span>
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                      {req.status}
                    </span>
                    {req.priority === 'Urgent' && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                        Urgent
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{req.details}</p>
                  <p className="text-xs text-slate-500">
                    ETA: {req.eta_text} · Requested by {req.requested_by} · {formatDateTime(req.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Status for ${req.service_type}`}
                    value={req.status}
                    onChange={(e) => conciergeActions.update(req.id, { status: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  >
                    {CONCIERGE_STATUS_STEPS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openModal('concierge', 'edit', req)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => conciergeActions.remove(req.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EMERGENCY CONTACTS */}
      {activeTab === 'contacts' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Emergency Contacts</h3>
              <p className="text-sm text-slate-600">Synced with the Senior Emergency Medical ID card</p>
            </div>
            <button
              type="button"
              onClick={() =>
                openModal('contact', 'create', {
                  name: '',
                  relationship: '',
                  phone: '',
                  is_primary: false,
                  notes: '',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              Add Contact
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-stone-50 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-extrabold text-slate-900">{c.name}</h4>
                    {Boolean(c.is_primary) && (
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-700">{c.relationship}</p>
                  <a
                    href={`tel:${c.phone}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {c.phone}
                  </a>
                  {c.notes && <p className="mt-1 text-xs text-slate-600">{c.notes}</p>}
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openModal('contact', 'edit', { ...c, is_primary: Boolean(c.is_primary) })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => contactActions.remove(c.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: MEDICAL ID */}
      {activeTab === 'medical-id' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Emergency Medical ID Profiles</h3>
              <p className="text-sm text-slate-600">
                Instantly accessible from the Senior SOS screen without login friction
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenMedicalId}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-600 bg-red-50 px-4 py-2 text-sm font-bold text-red-800 hover:bg-red-100"
              >
                <HeartPulse className="h-4 w-4" />
                Preview Digital Card
              </button>
              <button
                type="button"
                onClick={() =>
                  openModal('profile', 'create', {
                    full_name: '',
                    age: 70,
                    gender: 'Female',
                    blood_group: 'O+',
                    allergies: '',
                    chronic_conditions: '',
                    primary_doctor_name: '',
                    primary_doctor_phone: '',
                    hospital_preference: '',
                    home_address: '',
                    language_preference: 'Tamil / English',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                Add Medical Profile
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {profiles.map((p) => (
              <div key={p.id} className="rounded-2xl border border-slate-200 bg-stone-50 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-xl font-extrabold text-slate-900">{p.full_name}</h4>
                      <span className="rounded-lg bg-red-700 px-2.5 py-0.5 text-sm font-black text-white">
                        {p.blood_group}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      Age {p.age} · {p.gender} · {p.language_preference}
                    </p>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Allergies:</span> {p.allergies || 'None'}
                    </p>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Conditions:</span> {p.chronic_conditions || 'None'}
                    </p>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Doctor:</span> {p.primary_doctor_name} ({p.primary_doctor_phone})
                    </p>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Hospital:</span> {p.hospital_preference}
                    </p>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Address:</span> {p.home_address}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openModal('profile', 'edit', p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit Medical ID
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => profileActions.remove(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SOS ALERT LOG */}
      {activeTab === 'sos' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Emergency SOS Ticket History</h3>
              <p className="text-sm text-slate-600">Review, acknowledge, resolve, or manage SOS logs</p>
            </div>
            <button
              type="button"
              onClick={() =>
                openModal('sos', 'create', {
                  senior_name: profiles[0]?.full_name || 'Meenakshi Sundaram',
                  latitude: 13.085,
                  longitude: 80.2101,
                  location_label: 'Anna Nagar East, Chennai, Tamil Nadu (13.0850° N, 80.2101° E)',
                  location_source: 'fallback_tamil_nadu',
                  notes: 'Simulated SOS ticket created from Caregiver Dashboard',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"
            >
              <ShieldAlert className="h-4 w-4" />
              Log Test SOS
            </button>
          </div>

          <div className="space-y-3">
            {sosAlerts.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-stone-50 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-slate-900">Ticket #{a.id} · {a.senior_name}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase ${
                        a.status === 'active'
                          ? 'bg-red-600 text-white'
                          : a.status === 'acknowledged'
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{a.location_label}</p>
                  <p className="text-xs text-slate-500">
                    Triggered: {formatDateTime(a.triggered_at)} · {a.notes}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {a.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => sosActions.update(a.id, { status: 'acknowledged' })}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      Acknowledge
                    </button>
                  )}
                  {a.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => sosActions.update(a.id, { status: 'resolved' })}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      Resolve
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openModal('sos', 'edit', a)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => sosActions.remove(a.id)}
                    className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REUSABLE CRUD MODAL */}
      <CrudModal
        isOpen={Boolean(modalState.type)}
        title={`${modalState.mode === 'create' ? 'Add' : 'Edit'} ${
          modalState.type === 'medication'
            ? 'Medication'
            : modalState.type === 'appointment'
            ? 'Appointment'
            : modalState.type === 'vital'
            ? 'Vitals Reading'
            : modalState.type === 'checkin'
            ? 'Daily Check-In'
            : modalState.type === 'concierge'
            ? 'Care Concierge Request'
            : modalState.type === 'contact'
            ? 'Emergency Contact'
            : modalState.type === 'profile'
            ? 'Medical ID Profile'
            : 'SOS Ticket'
        }`}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
      >
        {formError && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-800">
            {formError}
          </div>
        )}

        {modalState.type === 'medication' && (
          <>
            <InputField label="Medicine Name" value={modalState.data.name || ''} onChange={(v) => updateField('name', v)} required />
            <InputField label="Dosage" value={modalState.data.dosage || ''} onChange={(v) => updateField('dosage', v)} required placeholder="e.g., 500 mg (1 Tablet)" />
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField
                label="Time Slot"
                value={modalState.data.time_slot || 'Morning'}
                options={['Morning', 'Afternoon', 'Night']}
                onChange={(v) => updateField('time_slot', v)}
              />
              <InputField label="Scheduled Time" value={modalState.data.scheduled_time || ''} onChange={(v) => updateField('scheduled_time', v)} required placeholder="e.g., 08:00 AM" />
            </div>
            <InputField label="Instructions" value={modalState.data.instructions || ''} onChange={(v) => updateField('instructions', v)} />
            <div className="flex gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={Boolean(modalState.data.taken_today)}
                  onChange={(e) => updateField('taken_today', e.target.checked)}
                />
                Taken Today
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={Boolean(modalState.data.is_missed)}
                  onChange={(e) => updateField('is_missed', e.target.checked)}
                />
                Flag Missed Dose
              </label>
            </div>
          </>
        )}

        {modalState.type === 'appointment' && (
          <>
            <InputField label="Appointment Title" value={modalState.data.title || ''} onChange={(v) => updateField('title', v)} required />
            <InputField label="Doctor Name" value={modalState.data.doctor_name || ''} onChange={(v) => updateField('doctor_name', v)} required />
            <InputField label="Clinic / Hospital Location" value={modalState.data.clinic_location || ''} onChange={(v) => updateField('clinic_location', v)} required />
            <div className="grid gap-3 sm:grid-cols-3">
              <InputField label="Date" type="date" value={modalState.data.appointment_date || ''} onChange={(v) => updateField('appointment_date', v)} required />
              <InputField label="Time" value={modalState.data.appointment_time || ''} onChange={(v) => updateField('appointment_time', v)} required />
              <SelectField label="Status" value={modalState.data.status || 'Upcoming'} options={['Upcoming', 'Completed', 'Cancelled']} onChange={(v) => updateField('status', v)} />
            </div>
            <InputField label="Notes" value={modalState.data.notes || ''} onChange={(v) => updateField('notes', v)} />
          </>
        )}

        {modalState.type === 'vital' && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField label="Systolic BP (mmHg)" type="number" value={modalState.data.systolic ?? ''} onChange={(v) => updateField('systolic', v)} required />
              <InputField label="Diastolic BP (mmHg)" type="number" value={modalState.data.diastolic ?? ''} onChange={(v) => updateField('diastolic', v)} required />
              <InputField label="Blood Sugar (mg/dL)" type="number" value={modalState.data.blood_sugar ?? ''} onChange={(v) => updateField('blood_sugar', v)} required />
              <InputField label="Heart Rate (bpm)" type="number" value={modalState.data.heart_rate ?? ''} onChange={(v) => updateField('heart_rate', v)} required />
            </div>
            <InputField label="Recorded By" value={modalState.data.recorded_by || ''} onChange={(v) => updateField('recorded_by', v)} />
            <InputField label="Notes" value={modalState.data.notes || ''} onChange={(v) => updateField('notes', v)} />
          </>
        )}

        {modalState.type === 'checkin' && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField label="Status" value={modalState.data.status || 'Okay'} options={['Okay', 'Needs Rest', 'Attention Needed']} onChange={(v) => updateField('status', v)} />
              <InputField label="Mood" value={modalState.data.mood || ''} onChange={(v) => updateField('mood', v)} required />
            </div>
            <InputField label="Symptoms" value={modalState.data.symptoms || ''} onChange={(v) => updateField('symptoms', v)} />
            <InputField label="Notes" value={modalState.data.notes || ''} onChange={(v) => updateField('notes', v)} />
          </>
        )}

        {modalState.type === 'concierge' && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <SelectField
                label="Service Type"
                value={modalState.data.service_type || 'Home Nurse Visit'}
                options={['Ambulance Booking', 'Home Nurse Visit', 'Medicine Delivery']}
                onChange={(v) => updateField('service_type', v)}
              />
              <SelectField
                label="Status"
                value={modalState.data.status || 'Requested'}
                options={CONCIERGE_STATUS_STEPS}
                onChange={(v) => updateField('status', v)}
              />
              <SelectField
                label="Priority"
                value={modalState.data.priority || 'Standard'}
                options={['Standard', 'Urgent']}
                onChange={(v) => updateField('priority', v)}
              />
            </div>
            <InputField label="Details" value={modalState.data.details || ''} onChange={(v) => updateField('details', v)} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField label="Requested By" value={modalState.data.requested_by || ''} onChange={(v) => updateField('requested_by', v)} />
              <InputField label="ETA / Status Note" value={modalState.data.eta_text || ''} onChange={(v) => updateField('eta_text', v)} />
            </div>
          </>
        )}

        {modalState.type === 'contact' && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField label="Contact Name" value={modalState.data.name || ''} onChange={(v) => updateField('name', v)} required />
              <InputField label="Relationship" value={modalState.data.relationship || ''} onChange={(v) => updateField('relationship', v)} required />
            </div>
            <InputField label="Phone Number" value={modalState.data.phone || ''} onChange={(v) => updateField('phone', v)} required />
            <InputField label="Notes" value={modalState.data.notes || ''} onChange={(v) => updateField('notes', v)} />
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={Boolean(modalState.data.is_primary)}
                onChange={(e) => updateField('is_primary', e.target.checked)}
              />
              Set as Primary Emergency Contact
            </label>
          </>
        )}

        {modalState.type === 'profile' && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <InputField label="Full Name" value={modalState.data.full_name || ''} onChange={(v) => updateField('full_name', v)} required />
              <InputField label="Age" type="number" value={modalState.data.age ?? ''} onChange={(v) => updateField('age', v)} required />
              <InputField label="Blood Group" value={modalState.data.blood_group || ''} onChange={(v) => updateField('blood_group', v)} required placeholder="e.g., O+" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField label="Gender" value={modalState.data.gender || ''} onChange={(v) => updateField('gender', v)} />
              <InputField label="Languages" value={modalState.data.language_preference || ''} onChange={(v) => updateField('language_preference', v)} />
            </div>
            <InputField label="Known Allergies" value={modalState.data.allergies || ''} onChange={(v) => updateField('allergies', v)} />
            <InputField label="Chronic Conditions" value={modalState.data.chronic_conditions || ''} onChange={(v) => updateField('chronic_conditions', v)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField label="Primary Doctor Name" value={modalState.data.primary_doctor_name || ''} onChange={(v) => updateField('primary_doctor_name', v)} required />
              <InputField label="Doctor Phone" value={modalState.data.primary_doctor_phone || ''} onChange={(v) => updateField('primary_doctor_phone', v)} required />
            </div>
            <InputField label="Preferred Hospital" value={modalState.data.hospital_preference || ''} onChange={(v) => updateField('hospital_preference', v)} />
            <InputField label="Home Address" value={modalState.data.home_address || ''} onChange={(v) => updateField('home_address', v)} required />
          </>
        )}

        {modalState.type === 'sos' && (
          <>
            <InputField label="Senior Name" value={modalState.data.senior_name || ''} onChange={(v) => updateField('senior_name', v)} required />
            <InputField label="Location Label" value={modalState.data.location_label || ''} onChange={(v) => updateField('location_label', v)} required />
            {modalState.mode === 'edit' && (
              <SelectField
                label="Status"
                value={modalState.data.status || 'active'}
                options={['active', 'acknowledged', 'resolved']}
                onChange={(v) => updateField('status', v)}
              />
            )}
            <InputField label="Notes" value={modalState.data.notes || ''} onChange={(v) => updateField('notes', v)} />
          </>
        )}
      </CrudModal>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', required = false, placeholder = '' }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-600">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
      />
    </label>
  );
}

function SelectField({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}
