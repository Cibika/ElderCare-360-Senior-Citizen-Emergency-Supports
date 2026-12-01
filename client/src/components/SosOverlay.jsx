import React from 'react';
import {
  PhoneCall,
  MapPin,
  Volume2,
  HeartPulse,
  CheckCircle2,
  X,
  Siren,
  ShieldAlert,
} from 'lucide-react';
import { formatDateTime } from '../utils/vitals';

export default function SosOverlay({
  alert,
  isOpen,
  onClose,
  onOpenMedicalId,
  onResolve,
  onReplayVoice,
  primaryContact,
}) {
  if (!isOpen || !alert) return null;

  const isAcknowledged = alert.status === 'acknowledged';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-overlay-title"
    >
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-4 border-red-600 bg-white shadow-2xl">
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-5 text-white ${
            isAcknowledged ? 'bg-teal-700' : 'bg-red-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
              {isAcknowledged ? <CheckCircle2 className="h-8 w-8" /> : <Siren className="h-8 w-8 animate-pulse" />}
            </div>
            <div>
              <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-sm font-extrabold uppercase tracking-wider">
                {isAcknowledged ? 'Help Dispatched by Caregiver' : 'Live Emergency SOS Ticket #' + alert.id}
              </span>
              <h2 id="sos-overlay-title" className="mt-1 text-2xl font-black sm:text-3xl">
                {isAcknowledged ? 'Caregiver Is On The Way' : 'Emergency Alert Sent!'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25"
            aria-label="Minimize SOS Window"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Status + Location */}
          <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-lg font-bold text-slate-900">
                  Senior: <span className="text-red-800">{alert.senior_name}</span>
                </p>
                <p className="flex items-start gap-2 text-lg font-semibold text-slate-800">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-red-700" />
                  <span>{alert.location_label}</span>
                </p>
                <p className="text-base text-slate-600">
                  Triggered: {formatDateTime(alert.triggered_at)} · Source:{' '}
                  {alert.location_source === 'gps' ? 'Browser GPS' : 'Tamil Nadu Fallback Location'}
                </p>
              </div>

              <button
                type="button"
                onClick={onReplayVoice}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-base font-bold text-slate-900 hover:bg-stone-100"
              >
                <Volume2 className="h-5 w-5 text-red-700" />
                Replay Voice Alert
              </button>
            </div>
          </div>

          {/* Indian Helplines One-Tap Dial */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <ShieldAlert className="h-6 w-6 text-red-700" />
              One-Tap Indian Emergency Helplines
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <a
                href="tel:112"
                className="flex min-h-[76px] flex-col items-center justify-center rounded-2xl bg-red-700 p-4 text-center text-white shadow-md transition hover:bg-red-800"
              >
                <div className="flex items-center gap-2 text-2xl font-black">
                  <PhoneCall className="h-6 w-6" />
                  112
                </div>
                <span className="mt-1 text-base font-semibold text-red-100">National Emergency</span>
              </a>

              <a
                href="tel:108"
                className="flex min-h-[76px] flex-col items-center justify-center rounded-2xl bg-amber-600 p-4 text-center text-white shadow-md transition hover:bg-amber-700"
              >
                <div className="flex items-center gap-2 text-2xl font-black">
                  <PhoneCall className="h-6 w-6" />
                  108
                </div>
                <span className="mt-1 text-base font-semibold text-amber-50">Ambulance (TN)</span>
              </a>

              <a
                href="tel:14567"
                className="flex min-h-[76px] flex-col items-center justify-center rounded-2xl bg-teal-700 p-4 text-center text-white shadow-md transition hover:bg-teal-800"
              >
                <div className="flex items-center gap-2 text-2xl font-black">
                  <PhoneCall className="h-6 w-6" />
                  14567
                </div>
                <span className="mt-1 text-base font-semibold text-teal-100">Elderline Support</span>
              </a>
            </div>
          </div>

          {/* Direct Actions: Medical ID + Primary Contact */}
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOpenMedicalId}
              className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-red-700 bg-white px-5 py-3 text-lg font-extrabold text-red-800 hover:bg-red-50"
            >
              <HeartPulse className="h-6 w-6" />
              Open Medical ID Card
            </button>

            {primaryContact ? (
              <a
                href={`tel:${primaryContact.phone}`}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-teal-700 bg-teal-50 px-5 py-3 text-lg font-extrabold text-teal-900 hover:bg-teal-100"
              >
                <PhoneCall className="h-6 w-6" />
                Call {primaryContact.name.split(' ')[0]}
              </a>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-slate-300 bg-stone-100 px-5 py-3 text-lg font-bold text-slate-900"
              >
                Back to Screen
              </button>
            )}
          </div>

          {/* Safe / Resolve */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => onResolve(alert.id)}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-lg font-bold text-white hover:bg-emerald-800"
            >
              <CheckCircle2 className="h-5 w-5" />
              I Am Safe (Mark Resolved)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[52px] rounded-xl border border-slate-300 px-5 py-3 text-lg font-semibold text-slate-700 hover:bg-stone-100"
            >
              Keep Active &amp; Minimize
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
