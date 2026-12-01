# ElderCare 360 – Senior Citizen Emergency Support

A full-stack, accessible, mobile-responsive web application designed to provide 360-degree emergency response and daily care coordination for senior citizens in India. Built with **React (Vite) + Tailwind CSS**, **Node.js + Express**, and a local persisted **SQLite** database (`better-sqlite3`).

---

## Key Features

### 1. Dual Role Experience (Demo Role Toggle in Navbar)
- **Senior Citizen Mode:**
  - Ultra-accessible interface (`18px–22px+` typography, high-contrast surfaces, `>= 52px` touch targets, mobile-first layout).
  - **One-Tap Pulsing SOS Button:** Captures browser GPS (with automatic fallback to a Tamil Nadu reference location in Anna Nagar East, Chennai), plays a Web Audio emergency chime and Web Speech voice announcement, creates a live SOS ticket in SQLite, and surfaces one-tap `tel:` links for **112** (Emergency), **108** (Ambulance), and **14567** (Elderline).
  - **No-Login Emergency Medical ID Card:** Instant access to blood group, allergies, chronic conditions, primary doctor, and emergency family contacts directly from the SOS overlay or header.
  - **Daily Wellness Check-In:** Large **"I'm Okay Today"** button with mood/symptom selector chips.
  - **Medication & Appointment Reminder:** Visual **Morning / Afternoon / Night** schedule with **"Mark as Taken"** buttons, missed-dose banners, and upcoming doctor appointments.
  - **Vitals Quick Log:** Blood Pressure, Blood Sugar, and Heart Rate entry with automatic abnormal-reading alerts.
  - **Quick Care Concierge:** One-tap requests for Ambulance Booking, Home Nurse Visit, and Medicine Delivery with live status tracking.

- **Caregiver / Family Dashboard:**
  - **Real-Time SOS Status Banner:** Polls active SOS tickets and supports the **Acknowledge & Dispatch Help** (`active` -> `acknowledged`) and **Mark Resolved** (`acknowledged` -> `resolved`) workflow.
  - **Proactive Health Alerts:** Flags abnormal vitals readings and missed medication doses immediately.
  - **Full CRUD Controls:** Complete **Create, Read, Update, Delete** forms persisted to SQLite across Medications, Appointments, Vitals History, Daily Check-Ins, Care Concierge Requests, Emergency Contacts, Medical ID Profiles, and SOS Logs.

---

## System Architecture

```text
┌───────────────────────────┐       HTTP / JSON (Vite Proxy /api)      ┌──────────────────────────────┐
│   React + Vite Frontend   │ ───────────────────────────────────────► │    Node.js + Express API     │
│  Tailwind CSS + Lucide    │ ◄─────────────────────────────────────── │      RESTful Endpoints       │
│  Senior Mode / Caregiver  │        Real-Time Polling (4s sync)       └──────────────┬───────────────┘
└───────────────────────────┘                                                         │
                                                                                      ▼
                                                                       ┌──────────────────────────────┐
                                                                       │   SQLite (better-sqlite3)    │
                                                                       │    server/db/eldercare.db    │
                                                                       └──────────────────────────────┘
```

---

## SQLite Database Schema (`server/db/eldercare.db`)

| Table | Purpose | Key Columns |
| :--- | :--- | :--- |
| `medical_profiles` | Emergency Medical ID card details | `full_name`, `age`, `blood_group`, `allergies`, `chronic_conditions`, `primary_doctor_name`, `primary_doctor_phone`, `home_address` |
| `emergency_contacts` | Family & medical contacts | `name`, `relationship`, `phone`, `is_primary`, `notes` |
| `sos_alerts` | Emergency SOS tickets & workflow | `senior_name`, `status` (`active`/`acknowledged`/`resolved`), `latitude`, `longitude`, `location_label`, `location_source`, `triggered_at`, `acknowledged_at`, `resolved_at` |
| `medications` | Daily medicine schedule | `name`, `dosage`, `time_slot` (`Morning`/`Afternoon`/`Night`), `scheduled_time`, `taken_today`, `is_missed` |
| `appointments` | Doctor visits & checkups | `title`, `doctor_name`, `clinic_location`, `appointment_date`, `appointment_time`, `status` |
| `vitals_logs` | BP, Sugar, Heart Rate + abnormal flags | `systolic`, `diastolic`, `blood_sugar`, `heart_rate`, `is_abnormal`, `abnormal_flags` |
| `daily_checkins` | Senior daily wellness check-ins | `status`, `mood`, `symptoms`, `notes`, `checked_in_at` |
| `care_concierge_requests` | Concierge bookings & status | `service_type`, `status` (`Requested`/`Confirmed`/`En Route`/`Completed`), `priority`, `details`, `eta_text` |

---

## REST API Endpoints

All endpoints are mounted under `/api` and return JSON:

| Module | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Medical ID** | `GET /api/medical-id`, `GET /api/medical-id/:id`, `POST /api/medical-id`, `PUT /api/medical-id/:id`, `DELETE /api/medical-id/:id` |
| **Emergency SOS** | `GET /api/sos`, `POST /api/sos`, `PUT /api/sos/:id`, `DELETE /api/sos/:id` |
| **Medications** | `GET /api/medications`, `POST /api/medications`, `PUT /api/medications/:id`, `POST /api/medications/:id/take`, `DELETE /api/medications/:id` |
| **Appointments** | `GET /api/appointments`, `POST /api/appointments`, `PUT /api/appointments/:id`, `DELETE /api/appointments/:id` |
| **Vitals** | `GET /api/vitals`, `POST /api/vitals`, `PUT /api/vitals/:id`, `DELETE /api/vitals/:id` |
| **Check-ins** | `GET /api/checkins`, `POST /api/checkins`, `PUT /api/checkins/:id`, `DELETE /api/checkins/:id` |
| **Contacts** | `GET /api/contacts`, `POST /api/contacts`, `PUT /api/contacts/:id`, `DELETE /api/contacts/:id` |
| **Care Concierge** | `GET /api/concierge`, `POST /api/concierge`, `PUT /api/concierge/:id`, `DELETE /api/concierge/:id` |

### Abnormal Vitals Thresholds (Server-Evaluated)
- **Blood Pressure:** Systolic `>= 140` or Diastolic `>= 90` (High), Systolic `<= 90` or Diastolic `<= 60` (Low)
- **Blood Sugar:** `>= 180 mg/dL` (Elevated) or `<= 70 mg/dL` (Low)
- **Heart Rate:** `>= 100 bpm` (High) or `<= 55 bpm` (Low)

---

## Setup & Running Locally

### Prerequisites
- Node.js (v18+ or v24 LTS) & npm

### 1. Install Dependencies
```bash
npm install
npm run install:all
```

### 2. Initialize & Seed Database
*(Also runs automatically on first server startup if empty; pass `--force` to reset seed data.)*
```bash
npm run seed
```

### 3. Run Both Servers
Run backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

Or run separately in two terminals:
```bash
npm run dev:server
npm run dev:client
```

### 4. Production Frontend Build
```bash
npm --prefix client run build
```
