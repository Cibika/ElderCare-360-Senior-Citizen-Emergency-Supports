import React from 'react';
import {
  X,
  HeartPulse,
  Phone,
  AlertTriangle,
  Stethoscope,
  MapPin,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';

export default function MedicalIdModal({ isOpen, onClose, profile, contacts = [] }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="medical-id-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-red-600 bg-white shadow-2xl">
        {/* Emergency Header */}
        <div className="flex items-center justify-between bg-red-700 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <HeartPulse className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-red-100">
                No-Login Emergency Access
              </p>
              <h2 id="medical-id-title" className="text-2xl font-extrabold">
                Emergency Medical ID Card
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
            aria-label="Close Medical ID Card"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {!profile ? (
          <div className="p-8 text-center text-lg text-slate-700">
            No Medical ID profile configured yet. Add one from the Caregiver Dashboard.
          </div>
        ) : (
          <div className="space-y-5 p-6">
            {/* Identity + Blood Group */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-slate-200 bg-stone-50 p-5">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">{profile.full_name}</h3>
                <p className="mt-1 text-lg font-medium text-slate-700">
                  Age {profile.age} · {profile.gender} · Speaks {profile.language_preference}
                </p>
                <p className="mt-2 flex items-start gap-2 text-base text-slate-700">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-teal-700" />
                  <span>{profile.home_address}</span>
                </p>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-red-600 bg-red-50 px-6 py-4 text-center">
                <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                  Blood Group
                </span>
                <span className="text-4xl font-black text-red-700">{profile.blood_group}</span>
              </div>
            </div>

            {/* Critical Allergies & Conditions */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
                  <h4 className="text-base font-extrabold uppercase tracking-wide">
                    Known Allergies
                  </h4>
                </div>
                <p className="mt-2 text-lg font-bold text-slate-900">
                  {profile.allergies || 'None reported'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-slate-300 bg-white p-4">
                <div className="flex items-center gap-2 text-slate-800">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-teal-700" />
                  <h4 className="text-base font-extrabold uppercase tracking-wide">
                    Chronic Conditions
                  </h4>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {profile.chronic_conditions || 'None reported'}
                </p>
              </div>
            </div>

            {/* Doctor & Hospital */}
            <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-teal-900">
                    <Stethoscope className="h-4 w-4" />
                    Primary Physician & Hospital
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {profile.primary_doctor_name}
                  </p>
                  {profile.hospital_preference && (
                    <p className="text-base text-slate-700">{profile.hospital_preference}</p>
                  )}
                </div>
                <a
                  href={`tel:${profile.primary_doctor_phone}`}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-base font-bold text-white shadow hover:bg-teal-800"
                >
                  <Phone className="h-5 w-5" />
                  {profile.primary_doctor_phone}
                </a>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <UserCheck className="h-5 w-5 text-teal-700" />
                Emergency Family Contacts
              </h4>
              <div className="space-y-2.5">
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-slate-900">{c.name}</span>
                        {Boolean(c.is_primary) && (
                          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                            Primary
                          </span>
                        )}
                      </div>
                      <p className="text-base text-slate-600">{c.relationship}</p>
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-teal-700 bg-teal-50 px-4 py-2 text-base font-bold text-teal-900 hover:bg-teal-100"
                    >
                      <Phone className="h-4 w-4" />
                      Call {c.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl bg-slate-900 py-4 text-lg font-bold text-white hover:bg-slate-800"
            >
              Close Medical ID
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
