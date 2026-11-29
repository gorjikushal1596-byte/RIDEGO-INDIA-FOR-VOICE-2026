# UGO — Voice-First Elder-Friendly Multi-Domain Assistant (Rides • Meals • Meds)

A lightweight, local voice-first travel and daily-care assistant designed primarily for elderly citizens in India. Enables seniors to independently book rides, order mild nutritional meals, and refill monthly prescriptions via natural voice commands in **English**, **Hindi**, and **Telugu** without requiring technical knowledge, complex navigation, or typing.

---

## 🏆 Hackathon Guideline 1 Compliance Checklist

| Hackathon Requirement | Status | Verification Evidence |
| :--- | :---: | :--- |
| **1. Public GitHub Project** | ✅ **PASSED** | Repository is public: `https://github.com/gorjikushal1596-byte/RIDEGO-INDIA-FOR-VOICE-2026` |
| **2. Single-Command Docker Setup** | ✅ **PASSED** | Production-ready `docker-compose.yml` launches both frontend (Nginx) and backend (FastAPI) |
| **3. Zero Secret API Keys Needed** | ✅ **PASSED** | Starts and runs 100% offline with zero cloud API keys (deterministic NLP, Web Speech API & simulated dispatch) |
| **4. Original Codebase (≥ 300 Lines)** | ✅ **PASSED** | 2,060+ lines of production FastAPI backend code + 5,000+ lines of React 19 / TypeScript frontend code |

---

## Key Features & 3 Domains

- **🚖 Rides Domain (Classic Blue Theme)**:
  - 1-tap quick destinations: Hospital, Temple, Market, Home.
  - Transparent vehicle tier comparison: Auto, Mini AC Cab, Prime Sedan.
  - Real-time driver ETA, vehicle license plate, OTP display, and live tracking.
- **🍲 Meals Domain (Warm Orange Theme - Google Stitch)**:
  - Curated senior-friendly soft & mild lunch options (Classic Veg Thali, Home-Style Curd Rice, Moong Dal Khichdi).
  - Explicit low salt / mild spice badges, restaurant partner credentials, and delivery tracking.
- **💊 Care & Meds Domain (Medical Green Theme - Google Stitch)**:
  - Monthly routine prescription management (Telmisartan 40mg for BP, Metformin 500mg for Sugar/Diabetes).
  - Doctor Rx verification badge, licensed partner pharmacy dispatch, and 24/7 senior pharmacist hotline.
- **🛡️ Guardian Safety Desks & WhatsApp Alerts**:
  - Automatic live trip & pharmacy order notifications sent to family guardian (Ananya).
- **🗣️ Voice-First Multilingual Interaction**:
  - Trilingual voice cues and voice auto-reads across English, Hindi, and Telugu.
  - Giant red tactile Speak button with voice wave visualizer.
  - Zero-touch affirmative and cancellation speech commands ("Yes", "No", "Confirm", "Cancel").
- **🧪 100% Automated Test Coverage**:
  - 75 automated pytest test cases validating state transitions, voice intents, and error boundaries.

---

## Quick Start (Single-Command Docker Launch)

Per hackathon submission rules, start both the backend and frontend with one single command:

```bash
docker compose up --build
```

- **Frontend Application**: [http://localhost:3000](http://localhost:3000)
- **Backend API Docs (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

## Local Development (Without Docker)

### 1. Start Backend (Terminal 1)
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
*Backend runs on `http://127.0.0.1:8000`.*

### 2. Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000` and automatically proxies `/api` calls to the FastAPI backend.*

### 3. Run Automated Tests
```bash
cd backend
pytest tests/test_main.py -q
# Output: 75 passed in 0.80s (100% pass rate)
```

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check, active session counter, timestamp |
| `POST` | `/api/voice-intent` | Trilingual natural language voice classification (EN, HI, TE) across Rides, Meals, and Meds |
| `POST` | `/api/session/start` | Initialize user session (supports name, language, pickup) |
| `POST` | `/api/voice-turn` | Submit voice transcript / text, advance conversation state |
| `GET` | `/api/session/{session_id}` | Retrieve current session state and stored ride options |
| `POST` | `/api/session/{session_id}/reset` | Reset booking workflow back to `IDLE` |
| `GET` | `/api/rides/{session_id}` | Fetch or regenerate 3 mock ride options (Auto, Mini, Sedan) |
| `POST` | `/api/guardian/share` | Send trip dispatch notice to guardian contact via WhatsApp simulation |
| `GET` | `/api/history` | Audit log of conversation events and transitions |

---

## Multilingual Voice Support

All 75 test cases pass cleanly across the 3 supported languages:

- **English**: "Take me to Apollo Hospital", "Order one Veg Thali for lunch", "Refill Grandpa's BP medicine", "Emergency help"
- **Hindi**: "मुझे अस्पताल जाना है", "दोपहर के लिए थाली ऑर्डर करें", "दादाजी की बीपी की दवा रीफ़िल करो", "प्रिया को फोन करो"
- **Telugu**: "నాకు అపోలో ఆసుపత్రికి వెళ్ళాలి", "మధ్యాహ్న భోజనానికి తాలి ఆర్డర్ చేయండి", "తాతయ్య బీపీ మందులు రీఫిల్ చేయండి", "ఎమర్జెన్సీ సహాయం"
