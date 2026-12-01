export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function evaluateClientVitals(systolic, diastolic, bloodSugar, heartRate) {
  const s = Number(systolic);
  const d = Number(diastolic);
  const bg = Number(bloodSugar);
  const hr = Number(heartRate);
  const flags = [];

  if (s >= 140 || d >= 90) flags.push(`High BP (${s}/${d})`);
  else if (s <= 90 || d <= 60) flags.push(`Low BP (${s}/${d})`);

  if (bg >= 180) flags.push(`High Sugar (${bg} mg/dL)`);
  else if (bg <= 70) flags.push(`Low Sugar (${bg} mg/dL)`);

  if (hr >= 100) flags.push(`High Heart Rate (${hr} bpm)`);
  else if (hr <= 55) flags.push(`Low Heart Rate (${hr} bpm)`);

  return flags;
}
