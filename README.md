# MAMA+ — Hospital Maternal Care System

A maternal care platform for hospitals, connecting expectant mothers, nurses, and IT administrators through three strictly separated portals.

## Design system

Colour pallette:

| Layer | Token family | Usage |
|---|---|---|
| 60% neutral field | `ink-50 … ink-400` | Page background, white cards, body text |
| 30% ink structure | `ink-600 … ink-950` | Side rails, headers, iconography, dark panels |
| 10% brand red | `brand-50 … brand-950` (primary `brand-600 #C81E1E`) | Primary actions, active states, critical flags |

Semantic status colors are muted and reserved for clinical meaning only:
success (emerald), warning (amber), danger/critical (brand red).

Typography: Plus Jakarta Sans. Shared component kit: `src/components/ui/kit.tsx`.

## Portals (role-based access)

- **Patient** — *My Care Portal*: gestation tracker, daily symptom log, medication reminders,
  AI maternal companion, nurse messaging, nutrition and learning library, SOS emergency.
- **Nurse** — *Clinical Workstation*: dashboard, patient roster, triage queue,
  appointments, follow-up messaging, maternal history, critical alerts.
- **Administrator** — *Administration Console*: user governance, nurse & facility registry,
  patient oversight, content library, AI knowledge audit, system monitoring.

Each role signs in from `src/components/Auth/LoginScreen.tsx` and lands in a separate
portal with its own layout, navigation and permissions.


<<<<<<< HEAD
Start the FastAPI backend from the project root (with its Python dependencies
installed and `backend/.env` configured with `JWT_SECRET_KEY`):

```bash
uvicorn main:app --app-dir backend --reload --port 8000
```

Then start the frontend in a second terminal:

```bash
npm install
npm run dev      # http://localhost:3000
```

The frontend forwards `/api/users/*` requests to FastAPI. Set `BACKEND_URL` if
the API is not at `http://127.0.0.1:8000`. Account registration and login use
the backend database; the demo accounts below are local UI examples and are
not automatically created in that database (the backend's registration route
creates patient accounts).

Local demo accounts (password `demo1234`):

| Role | Email |
|---|---|
| Patient | amani.nduta@gmail.com |
| Nurse | grace.mwangi@stjude.org |
| Administrator | admin@mamaplus.health |
=======