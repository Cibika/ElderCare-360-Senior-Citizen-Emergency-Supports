import React, { useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  Calendar,
  CheckCircle2,
  Clock,
  HeartPulse,
  Moon,
  Pill,
  PhoneCall,
  ShieldAlert,
  Smile,
  Stethoscope,
  Sun,
  Sunset,
  Truck,
  UserCheck,
  Volume2,
  VolumeX,
  Activity,
} from 'lucide-react';
import {
  captureBrowserLocation,
  playGentleChime,
  playSosChime,
  speakAlert,
} from '../utils/alerts';
import { evaluateClientVitals, formatDateTime } from '../utils/vitals';

const MOOD_OPTIONS = [
  { label: 'Feeling Good', status: 'Okay', symptoms: 'None' },
  { label: 'Tired', status: 'Needs Rest', symptoms: 'Fatigue / Low Energy' },
  { label: 'Dizzy', status: 'Attention Needed', symptoms: 'Dizziness' },
  { label: 'Body Ache', status: 'Attention Needed', symptoms: 'Joint or Body Pain' },
  { label: 'Breathless', status: 'Attention Needed', symptoms: 'Shortness of Breath' },
];

const SLOT_ICON = {
  Morning: Sun,
  Afternoon: Sunset,
  Night: Moon,
};

const CONCIERGE_SERVICES = [
  {
    type: 'Ambulance Booking',
    icon: Ambulance,
    priority: 'Urgent',
    defaultDetails: 'Immediate ambulance pickup from Anna Nagar East residence',
    color: 'border-red-300 bg-red-50 text-red-900',
    btnColor: 'bg-red-700 hover:bg-red-800 text-white',
  },
  {
    type: 'Home Nurse Visit',
    icon: Stethoscope,
    priority: 'Standard',
    defaultDetails: 'Certified nurse home visit for vitals check and dressing',
    color: 'border-teal-300 bg-teal-50 text-teal-900',
    btnColor: 'bg-teal-700 hover:bg-teal-800 text-white',
  },
  {
    type: 'Medicine Delivery',
    icon: Truck,
    priority: 'Standard',
    defaultDetails: 'Doorstep refill delivery of monthly prescription medicines',
    color: 'border-amber-300 bg-amber-50 text-amber-900',
    btnColor: 'bg-amber-700 hover:bg-amber-800 text-white',
  },
];

export default function SeniorView({
  profile,
  contacts,
  medications,
  appointments,
  vitals,
  checkins,
  conciergeRequests,
  activeSos,
  onTriggerSos,
  onOpenSosModal,
  onOpenMedicalId,
  onMarkMedTaken,
  onCreateCheckin,
  onCreateVital,
  onCreateConcierge,
}) {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sosLoading, setSosLoading] = useState(false);

  // Daily check-in state
  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[0]);
  const [checkinNote, setCheckinNote] = useState('');
  const [checkinBanner, setCheckinBanner] = useState('');

  // Vitals form state
  const [systolic, setSystolic] = useState('128');
  const [diastolic, setDiastolic] = useState('82');
  const [bloodSugar, setBloodSugar] = useState('135');
  const [heartRate, setHeartRate] = useState('76');
  const [vitalResult, setVitalResult] = useState(null);

  // Concierge feedback
  const [conciergeToast, setConciergeToast] = useState('');

  const missedMeds = medications.filter((m) => !m.taken_today && m.is_missed);
  const latestCheckin = checkins[0];
  const primaryContact = contacts.find((c) => Boolean(c.is_primary)) || contacts[0];

  const handleSosClick = async () => {
    setSosLoading(true);
    playSosChime();
    speakAlert(
      'Emergency S O S activated. Capturing your location and alerting your caregiver. Dial buttons for 112, 108, and Elderline 14567 are on screen.',
      voiceEnabled
    );
    try {
      const loc = await captureBrowserLocation();
      await onTriggerSos({
        senior_name: profile?.full_name || 'Meenakshi Sundaram',
        ...loc,
        notes: 'One-tap SOS triggered from Senior Citizen Mode',
      });
    } finally {
      setSosLoading(false);
    }
  };

  const handleOkayToday = async () => {
    playGentleChime();
    const created = await onCreateCheckin({
      status: selectedMood.status,
      mood: selectedMood.label,
      symptoms: selectedMood.symptoms,
      notes: checkinNote.trim() || `Senior tapped "${selectedMood.label}" check-in.`,
    });
    setCheckinNote('');
    setCheckinBanner(`Checked in at ${formatDateTime(created.checked_in_at)} (${created.mood})`);
    speakAlert(`Daily check-in recorded. You selected ${selectedMood.label}.`, voiceEnabled);
  };

  const handleTakeMed = async (med) => {
    playGentleChime();
    await onMarkMedTaken(med.id);
    speakAlert(`${med.name} ${med.dosage} marked as taken.`, voiceEnabled);
  };

  const handleSaveVitals = async (e) => {
    e.preventDefault();
    const saved = await onCreateVital({
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      blood_sugar: Number(bloodSugar),
      heart_rate: Number(heartRate),
      recorded_by: 'Senior Self-Check',
      notes: 'Logged from Senior Citizen Mode',
    });
    setVitalResult(saved);
    if (saved.is_abnormal) {
      playSosChime();
      speakAlert(
        'Warning: Your health reading looks outside normal range. Your caregiver dashboard has been flagged.',
        voiceEnabled
      );
    } else {
      playGentleChime();
      speakAlert('Your health vitals look stable and have been saved.', voiceEnabled);
    }
  };

  const handleBookConcierge = async (svc) => {
    playGentleChime();
    const created = await onCreateConcierge({
      service_type: svc.type,
      priority: svc.priority,
      details: svc.defaultDetails,
      requested_by: profile?.full_name || 'Senior',
    });
    setConciergeToast(`${created.service_type} requested! Status: ${created.status}`);
    speakAlert(`${svc.type} requested. Caregiver has been notified.`, voiceEnabled);
    setTimeout(() => setConciergeToast(''), 5000);
  };

  const previewFlags = evaluateClientVitals(systolic, diastolic, bloodSugar, heartRate);

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-14 text-[18px] leading-relaxed text-slate-900">
      {/* Greeting & Voice Assist Bar */}
      <section className="rounded-3xl border-2 border-teal-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-bold text-teal-800">Namaskaram, {profile?.full_name || 'Senior Citizen'}</p>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Your Daily Care &amp; Safety Hub
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-lg font-bold transition ${
                voiceEnabled
                  ? 'border-teal-700 bg-teal-50 text-teal-900'
                  : 'border-slate-300 bg-stone-100 text-slate-700'
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
              Voice Alerts: {voiceEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={onOpenMedicalId}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 border-red-600 bg-red-50 px-5 py-2.5 text-lg font-extrabold text-red-800 hover:bg-red-100"
            >
              <HeartPulse className="h-6 w-6" />
              Medical ID
            </button>
          </div>
        </div>

        {/* Simple Quick-Jump Nav */}
        <nav className="mt-5 flex flex-wrap gap-2.5" aria-label="Senior quick navigation">
          {[
            ['#sos-section', 'Emergency SOS'],
            ['#checkin-section', 'Daily Check-In'],
            ['#meds-section', 'Medicines'],
            ['#vitals-section', 'Health Vitals'],
            ['#concierge-section', 'Care Services'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-300 bg-stone-50 px-4 py-2 text-lg font-bold text-slate-800 hover:border-teal-600 hover:bg-teal-50"
            >
              {label}
            </a>
          ))}
        </nav>
      </section>

      {/* Active SOS Status Strip if already active */}
      {activeSos && (
        <section className="rounded-3xl border-4 border-red-600 bg-red-50 p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-9 w-9 shrink-0 text-red-700" />
              <div>
                <p className="text-xl font-black text-red-900">
                  {activeSos.status === 'acknowledged'
                    ? 'Help Dispatched! Caregiver Acknowledged Your SOS'
                    : 'Active Emergency SOS Alert Sent'}
                </p>
                <p className="text-lg font-semibold text-red-800">{activeSos.location_label}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSosModal}
              className="min-h-[54px] rounded-2xl bg-red-700 px-6 py-3 text-lg font-extrabold text-white hover:bg-red-800"
            >
              Open SOS Screen &amp; Helplines
            </button>
          </div>
        </section>
      )}

      {/* 1. ONE-TAP EMERGENCY SOS */}
      <section
        id="sos-section"
        className="rounded-3xl border-2 border-red-300 bg-gradient-to-b from-red-50 to-white p-6 text-center shadow-sm sm:p-8"
      >
        <p className="text-lg font-extrabold uppercase tracking-wider text-red-700">
          24×7 Emergency Assistance
        </p>
        <h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">
          Need Immediate Help? Press SOS Once
        </h2>

        <div className="my-7 flex justify-center">
          <button
            type="button"
            disabled={sosLoading}
            onClick={handleSosClick}
            aria-label="Trigger Emergency SOS Alert"
            className="sos-pulse flex h-48 w-48 flex-col items-center justify-center rounded-full border-8 border-red-200 bg-red-600 text-white shadow-2xl transition active:scale-95 hover:bg-red-700 disabled:opacity-70 sm:h-56 sm:w-56"
          >
            <ShieldAlert className="h-14 w-14" />
            <span className="mt-2 text-3xl font-black tracking-wide">
              {sosLoading ? 'SENDING...' : 'SOS'}
            </span>
            <span className="mt-1 text-base font-bold text-red-100">TAP FOR HELP</span>
          </button>
        </div>

        {/* Always-Visible Helplines & Medical ID */}
        <div className="grid gap-3 text-left sm:grid-cols-3">
          <a
            href="tel:112"
            className="flex min-h-[64px] items-center justify-center gap-3 rounded-2xl border-2 border-red-600 bg-white px-4 py-3 text-xl font-black text-red-700 hover:bg-red-50"
          >
            <PhoneCall className="h-6 w-6" />
            Call 112 (Emergency)
          </a>
          <a
            href="tel:108"
            className="flex min-h-[64px] items-center justify-center gap-3 rounded-2xl border-2 border-amber-600 bg-white px-4 py-3 text-xl font-black text-amber-800 hover:bg-amber-50"
          >
            <Ambulance className="h-6 w-6" />
            Call 108 (Ambulance)
          </a>
          <a
            href="tel:14567"
            className="flex min-h-[64px] items-center justify-center gap-3 rounded-2xl border-2 border-teal-700 bg-white px-4 py-3 text-xl font-black text-teal-800 hover:bg-teal-50"
          >
            <PhoneCall className="h-6 w-6" />
            14567 (Elderline)
          </a>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenMedicalId}
            className="inline-flex min-h-[54px] items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3 text-lg font-bold text-white hover:bg-slate-800"
          >
            <HeartPulse className="h-6 w-6 text-red-400" />
            Show Emergency Medical ID Card (No Login)
          </button>
          {primaryContact && (
            <a
              href={`tel:${primaryContact.phone}`}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-6 py-3 text-lg font-bold text-slate-900 hover:bg-stone-100"
            >
              <PhoneCall className="h-5 w-5 text-teal-700" />
              Call {primaryContact.name}
            </a>
          )}
        </div>
      </section>

      {/* 2. DAILY CHECK-IN ("I'M OKAY TODAY") */}
      <section
        id="checkin-section"
        className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
            <Smile className="h-7 w-7 text-emerald-700" />
            Daily Wellness Check-In
          </h2>
          {latestCheckin && (
            <span className="rounded-xl bg-emerald-50 px-3.5 py-1.5 text-base font-bold text-emerald-800">
              Last: {latestCheckin.mood} ({formatDateTime(latestCheckin.checked_in_at)})
            </span>
          )}
        </div>

        <p className="mt-2 text-lg text-slate-700">
          Tap how you are feeling today and press the green button so your family knows you are safe.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          {MOOD_OPTIONS.map((opt) => {
            const active = selectedMood.label === opt.label;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSelectedMood(opt)}
                className={`min-h-[54px] rounded-2xl border-2 px-5 py-3 text-lg font-bold transition ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white shadow'
                    : 'border-slate-300 bg-stone-50 text-slate-900 hover:border-teal-600'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={checkinNote}
            onChange={(e) => setCheckinNote(e.target.value)}
            placeholder="Optional short note (e.g., Had breakfast, feeling energetic)"
            className="min-h-[54px] flex-1 rounded-2xl border-2 border-slate-300 px-4 py-3 text-lg text-slate-900 focus:border-teal-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleOkayToday}
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-7 py-3.5 text-xl font-extrabold text-white shadow-md hover:bg-emerald-800"
          >
            <CheckCircle2 className="h-6 w-6" />
            I&apos;m Okay Today
          </button>
        </div>

        {checkinBanner && (
          <div className="mt-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-lg font-bold text-emerald-900">
            {checkinBanner}
          </div>
        )}
      </section>

      {/* 3. MEDICATION & APPOINTMENT REMINDER */}
      <section
        id="meds-section"
        className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
            <Pill className="h-7 w-7 text-teal-700" />
            Today&apos;s Medicine Schedule
          </h2>
          <span className="rounded-xl bg-teal-50 px-4 py-1.5 text-lg font-bold text-teal-900">
            {medications.filter((m) => m.taken_today).length} of {medications.length} Taken
          </span>
        </div>

        {missedMeds.length > 0 && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 text-amber-950">
            <AlertTriangle className="mt-1 h-7 w-7 shrink-0 text-amber-700" />
            <div>
              <p className="text-lg font-extrabold">
                Missed Dose Reminder: {missedMeds.map((m) => m.name).join(', ')}
              </p>
              <p className="text-base font-medium">
                Please take your overdue medicine or notify your caregiver if you already took it.
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-4">
          {medications.map((med) => {
            const SlotIcon = SLOT_ICON[med.time_slot] || Clock;
            const taken = Boolean(med.taken_today);
            const missed = !taken && Boolean(med.is_missed);

            return (
              <div
                key={med.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border-2 p-5 sm:flex-row sm:items-center ${
                  taken
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : missed
                    ? 'border-amber-400 bg-amber-50/70'
                    : 'border-slate-200 bg-stone-50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1 text-base font-extrabold text-slate-800 shadow-sm">
                      <SlotIcon className="h-5 w-5 text-teal-700" />
                      {med.time_slot} · {med.scheduled_time}
                    </span>
                    {missed && (
                      <span className="rounded-xl bg-amber-200 px-3 py-1 text-base font-extrabold text-amber-950">
                        MISSED DOSE
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    {med.name} <span className="font-semibold text-slate-700">({med.dosage})</span>
                  </h3>
                  {med.instructions && <p className="text-lg text-slate-700">{med.instructions}</p>}
                </div>

                {taken ? (
                  <div className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600 bg-emerald-100 px-6 py-3 text-lg font-extrabold text-emerald-900">
                    <CheckCircle2 className="h-6 w-6" />
                    Taken Today
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTakeMed(med)}
                    className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-teal-700 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-teal-800"
                  >
                    <CheckCircle2 className="h-6 w-6" />
                    Mark as Taken
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Upcoming Doctor Appointments */}
        {appointments.length > 0 && (
          <div className="mt-6 border-t-2 border-slate-100 pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Calendar className="h-6 w-6 text-teal-700" />
              Upcoming Doctor Appointments
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {appointments
                .filter((a) => a.status !== 'Cancelled')
                .slice(0, 4)
                .map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-2xl border-2 border-slate-200 bg-stone-50 p-4"
                  >
                    <p className="text-lg font-extrabold text-slate-900">{appt.title}</p>
                    <p className="text-base font-bold text-teal-800">
                      {appt.appointment_date} at {appt.appointment_time}
                    </p>
                    <p className="text-base text-slate-700">
                      {appt.doctor_name} · {appt.clinic_location}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. HEALTH VITALS QUICK LOG */}
      <section
        id="vitals-section"
        className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
          <Activity className="h-7 w-7 text-teal-700" />
          Log Today&apos;s Health Vitals
        </h2>
        <p className="mt-1 text-lg text-slate-700">
          Enter your Blood Pressure, Blood Sugar, and Heart Rate. Abnormal values automatically alert your caregiver.
        </p>

        <form onSubmit={handleSaveVitals} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-lg font-bold text-slate-800">BP Top / Systolic (mmHg)</span>
            <input
              type="number"
              required
              min="50"
              max="260"
              value={systolic}
              onChange={(e) => setSystolic(e.target.value)}
              className="mt-1.5 min-h-[54px] w-full rounded-2xl border-2 border-slate-300 px-4 text-xl font-bold text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-lg font-bold text-slate-800">BP Bottom / Diastolic (mmHg)</span>
            <input
              type="number"
              required
              min="30"
              max="160"
              value={diastolic}
              onChange={(e) => setDiastolic(e.target.value)}
              className="mt-1.5 min-h-[54px] w-full rounded-2xl border-2 border-slate-300 px-4 text-xl font-bold text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-lg font-bold text-slate-800">Blood Sugar (mg/dL)</span>
            <input
              type="number"
              required
              min="30"
              max="600"
              value={bloodSugar}
              onChange={(e) => setBloodSugar(e.target.value)}
              className="mt-1.5 min-h-[54px] w-full rounded-2xl border-2 border-slate-300 px-4 text-xl font-bold text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-lg font-bold text-slate-800">Heart Rate (bpm)</span>
            <input
              type="number"
              required
              min="30"
              max="220"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              className="mt-1.5 min-h-[54px] w-full rounded-2xl border-2 border-slate-300 px-4 text-xl font-bold text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </label>

          {previewFlags.length > 0 && (
            <div className="sm:col-span-2 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-lg font-bold text-amber-950">
              Heads up — these readings are outside normal range: {previewFlags.join(', ')}
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="min-h-[56px] w-full rounded-2xl bg-teal-700 px-6 py-3.5 text-xl font-extrabold text-white shadow hover:bg-teal-800"
            >
              Save My Vitals Reading
            </button>
          </div>
        </form>

        {vitalResult && (
          <div
            className={`mt-4 rounded-2xl border-2 p-4 text-lg font-bold ${
              vitalResult.is_abnormal
                ? 'border-red-500 bg-red-50 text-red-900'
                : 'border-emerald-400 bg-emerald-50 text-emerald-900'
            }`}
          >
            {vitalResult.is_abnormal
              ? `Abnormal Reading Flagged to Caregiver: ${vitalResult.abnormal_flags.join(', ')}`
              : `Saved! Your vitals (${vitalResult.systolic}/${vitalResult.diastolic} mmHg, Sugar ${vitalResult.blood_sugar} mg/dL, HR ${vitalResult.heart_rate} bpm) look normal.`}
          </div>
        )}

        {vitals[0] && (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-stone-50 p-4 text-base text-slate-700">
            <span className="font-bold text-slate-900">Latest Saved Reading:</span>{' '}
            BP {vitals[0].systolic}/{vitals[0].diastolic} mmHg · Sugar {vitals[0].blood_sugar} mg/dL · HR{' '}
            {vitals[0].heart_rate} bpm ({formatDateTime(vitals[0].recorded_at)})
          </div>
        )}
      </section>

      {/* 5. QUICK CARE CONCIERGE */}
      <section
        id="concierge-section"
        className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
          <UserCheck className="h-7 w-7 text-teal-700" />
          Quick Care Concierge
        </h2>
        <p className="mt-1 text-lg text-slate-700">
          One tap to request local ambulance support, a home nurse visit, or doorstep medicine delivery.
        </p>

        {conciergeToast && (
          <div className="mt-4 rounded-2xl border-2 border-teal-400 bg-teal-50 p-4 text-lg font-bold text-teal-900">
            {conciergeToast}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {CONCIERGE_SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.type}
                className={`flex flex-col justify-between rounded-2xl border-2 p-5 ${svc.color}`}
              >
                <div>
                  <Icon className="h-9 w-9" />
                  <h3 className="mt-3 text-xl font-extrabold">{svc.type}</h3>
                  <p className="mt-1 text-base font-medium opacity-90">{svc.defaultDetails}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookConcierge(svc)}
                  className={`mt-5 min-h-[52px] w-full rounded-xl px-4 py-3 text-lg font-extrabold shadow ${svc.btnColor}`}
                >
                  Request Now
                </button>
              </div>
            );
          })}
        </div>

        {/* Live Request Tracking */}
        {conciergeRequests.length > 0 && (
          <div className="mt-6 space-y-3 border-t-2 border-slate-100 pt-5">
            <h3 className="text-xl font-extrabold text-slate-900">Your Active Care Requests</h3>
            {conciergeRequests.slice(0, 4).map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-stone-50 px-4 py-3.5"
              >
                <div>
                  <p className="text-lg font-extrabold text-slate-900">{req.service_type}</p>
                  <p className="text-base text-slate-700">{req.details}</p>
                  <p className="text-sm font-semibold text-teal-800">{req.eta_text}</p>
                </div>
                <span className="rounded-full border border-teal-300 bg-teal-100 px-4 py-1.5 text-base font-extrabold text-teal-900">
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
