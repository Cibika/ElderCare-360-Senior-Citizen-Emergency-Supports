const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `API error (${res.status})`);
  }
  return data;
}

export const api = {
  // Medical ID
  getMedicalIds: () => request('/medical-id'),
  createMedicalId: (payload) => request('/medical-id', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedicalId: (id, payload) => request(`/medical-id/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMedicalId: (id) => request(`/medical-id/${id}`, { method: 'DELETE' }),

  // SOS Alerts
  getSosAlerts: () => request('/sos'),
  triggerSos: (payload) => request('/sos', { method: 'POST', body: JSON.stringify(payload) }),
  updateSosAlert: (id, payload) => request(`/sos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSosAlert: (id) => request(`/sos/${id}`, { method: 'DELETE' }),

  // Medications
  getMedications: () => request('/medications'),
  createMedication: (payload) => request('/medications', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedication: (id, payload) => request(`/medications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  markMedicationTaken: (id) => request(`/medications/${id}/take`, { method: 'POST' }),
  deleteMedication: (id) => request(`/medications/${id}`, { method: 'DELETE' }),

  // Appointments
  getAppointments: () => request('/appointments'),
  createAppointment: (payload) => request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointment: (id, payload) => request(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAppointment: (id) => request(`/appointments/${id}`, { method: 'DELETE' }),

  // Vitals
  getVitals: () => request('/vitals'),
  createVital: (payload) => request('/vitals', { method: 'POST', body: JSON.stringify(payload) }),
  updateVital: (id, payload) => request(`/vitals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVital: (id) => request(`/vitals/${id}`, { method: 'DELETE' }),

  // Daily Check-ins
  getCheckins: () => request('/checkins'),
  createCheckin: (payload) => request('/checkins', { method: 'POST', body: JSON.stringify(payload) }),
  updateCheckin: (id, payload) => request(`/checkins/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCheckin: (id) => request(`/checkins/${id}`, { method: 'DELETE' }),

  // Emergency Contacts
  getContacts: () => request('/contacts'),
  createContact: (payload) => request('/contacts', { method: 'POST', body: JSON.stringify(payload) }),
  updateContact: (id, payload) => request(`/contacts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteContact: (id) => request(`/contacts/${id}`, { method: 'DELETE' }),

  // Care Concierge
  getConciergeRequests: () => request('/concierge'),
  createConciergeRequest: (payload) => request('/concierge', { method: 'POST', body: JSON.stringify(payload) }),
  updateConciergeRequest: (id, payload) => request(`/concierge/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteConciergeRequest: (id) => request(`/concierge/${id}`, { method: 'DELETE' }),
};
