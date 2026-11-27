# RideGo – Voice-First Elder-Friendly Ride Assistant

A lightweight, local voice-first travel assistant prototype designed primarily for elderly citizens in India. Enables seniors to independently book and manage rides via natural voice commands in **English**, **Hindi**, and **Telugu** without requiring technical knowledge or complex smartphone interactions.

---

## Key Features

- **Multilingual Voice & Intent Engine**: Rule-based regex scoring for English, Hindi, and Telugu without external cloud AI dependencies.
- **Elder-Centric Design**: Short, reassuring voice prompts, single-question turns, repeat options, high-contrast visual cards, and ARIA accessibility roles (`polite` / `assertive`).
- **Senior UI Features**: High-contrast modes, large typography toggles, 1-tap quick destinations (Hospital, Temple, Market, Home), OTP display, and real-time live trip tracking.
- **Deterministic State Machine**: Strict 6-state progression (`IDLE` &rarr; `DESTINATION_CONFIRM` &rarr; `PICKUP_CONFIRM` &rarr; `RIDE_SELECT` &rarr; `FINAL_APPROVAL` &rarr; `BOOKED`).
- **Zero API Keys Required**: 100% functional offline/local mock service with realistic simulated drivers, vehicles, and fares. Satisfies all hackathon requirements.
- **Guardian Protection**: One-tap live GPS tracking share to family guardians via `/api/guardian/share`.
- **Automated Test Suite**: 74 automated pytest test cases validating conversational turns, state transitions, validation, and error paths with 100% pass rate.

---

## Architecture Overview

```
ridego/
├── docker-compose.yml              # Single-command launch file (Hackathon requirement)
├── README.md                       # Setup and documentation
├── backend/
│   ├── Dockerfile                  # Slim Python 3.11 container
│   ├── requirements.txt            # FastAPI, Uvicorn, Pydantic, Pytest, HTTPX
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py                 # 1,280+ lines of robust, production-grade FastAPI code
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py             # Fixtures and test helpers
│       └── test_main.py            # 74 comprehensive pytest test cases
└── frontend/
    ├── Dockerfile                  # Multi-stage Node + Nginx container
    ├── package.json                # React 19, Vite, Tailwind CSS v4, Motion, Lucide
    ├── vite.config.ts              # Vite server with API proxy to backend
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── App.tsx                 # Core voice assistant & state controller
        ├── main.tsx
        ├── index.css               # Tailwind CSS v4 design tokens
        ├── types.ts
        ├── i18n.ts                 # Trilingual dictionary (EN, HI, TE)
        ├── components/             # Reusable elder-friendly UI components
        │   ├── TopBar.tsx
        │   ├── BottomNav.tsx
        │   ├── HomeView.tsx
        │   ├── VoiceTabView.tsx
        │   ├── RideConfirmView.tsx
        │   ├── RideSelectView.tsx
        │   ├── LiveTripTrackerView.tsx
        │   ├── TripsView.tsx
        │   ├── HelpSosView.tsx
        │   ├── AccountView.tsx
        │   ├── ActiveRideBanner.tsx
        │   └── ImageWithFallback.tsx
        ├── data/
        │   └── rideData.ts         # Saved places, vehicle catalog & defaults
        └── utils/
            └── speech.ts           # Browser SpeechRecognition & SpeechSynthesis
```

---

## Single-Command Launch (Docker Compose)

Per hackathon submission rules, start both the backend and frontend with a single command:

```bash
docker compose up --build
```

- **Frontend Application**: `http://localhost:3000`
- **Backend API & Docs**: `http://localhost:8000/docs`

---

## Local Development (Without Docker)

### 1. Start Backend (Terminal 1)
```bash
cd backend
pip install -r requirements.txt
python app/main.py
```
*Backend runs on `http://127.0.0.1:8000`.*

### 2. Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000` and automatically proxies `/api` requests to the FastAPI backend.*

### 3. Run Automated Tests
```bash
cd backend
python -m pytest tests/test_main.py -v
```

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check, active session counter, timestamp |
| `POST` | `/api/voice-intent` | Natural language voice classification for the frontend (EN, HI, TE) |
| `POST` | `/api/session/start` | Initialize user session (supports name, language, pickup) |
| `POST` | `/api/voice-turn` | Submit voice transcript / text, advance conversation state |
| `GET` | `/api/session/{session_id}` | Retrieve current session state and stored ride options |
| `POST` | `/api/session/{session_id}/reset` | Reset booking workflow back to `IDLE` |
| `GET` | `/api/rides/{session_id}` | Fetch or regenerate 3 mock ride options (Auto, Mini, Sedan) |
| `POST` | `/api/guardian/share` | Simulate trip dispatch notice to guardian contact |
| `GET` | `/api/history` | Audit log of conversation events and transitions |

---

## Multilingual Test Matrix

All 74 pytest test cases pass cleanly across the 3 supported languages:

```text
============================= 74 passed in 0.78s ==============================
```

- **English**: "Take me to Apollo Hospital", "I prefer a cheap auto", "Change destination to the bus stop", "Emergency help"
- **Hindi**: "मुझे अस्पताल जाना है", "सस्ती गाड़ी चाहिए", "नहीं, रद्द करो", "प्रिया को फोन करो"
- **Telugu**: "నాకు రైల్వే స్టేషన్ కి వెళ్ళాలి", "తక్కువ ధరలో ఆటో కావాలి", "రద్దు చేయండి", "ఎమర్జెన్సీ సహాయం"
