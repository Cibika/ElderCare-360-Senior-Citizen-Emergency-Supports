// Audio chime (Web Audio API) & Voice-Alert Simulation (Web Speech API)

export function playSosChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 660, 880, 988];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.22);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + idx * 0.22 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.22 + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.22);
      osc.stop(ctx.currentTime + idx * 0.22 + 0.21);
    });
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

export function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio context errors
  }
}

export function speakAlert(message, enabled = true) {
  if (!enabled) return;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(message);
      utter.rate = 0.92;
      utter.pitch = 1.0;
      utter.lang = 'en-IN';
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // Ignore speech synthesis errors
  }
}

export const TAMIL_NADU_FALLBACK_LOCATION = {
  latitude: 13.0850,
  longitude: 80.2101,
  location_label: 'Anna Nagar East, Chennai, Tamil Nadu (13.0850° N, 80.2101° E)',
  location_source: 'fallback_tamil_nadu',
};

export function captureBrowserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(TAMIL_NADU_FALLBACK_LOCATION);
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(TAMIL_NADU_FALLBACK_LOCATION);
      }
    }, 2500);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        resolve({
          latitude: lat,
          longitude: lng,
          location_label: `Live GPS Coordinates (${lat}° N, ${lng}° E) · Tamil Nadu Region`,
          location_source: 'gps',
        });
      },
      () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(TAMIL_NADU_FALLBACK_LOCATION);
      },
      { enableHighAccuracy: true, timeout: 2200, maximumAge: 60000 }
    );
  });
}
