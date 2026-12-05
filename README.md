# AeroGuardAI — Project Roadmap

## 🛡️ Project Title
**AI-Enabled Real-Time Digital Twin System for Health Monitoring, Fault Prediction and Mission Reliability Enhancement of Aero Piston Engines used in MALE UAVs**

**Problem Statement ID:** 26054  
**Theme:** AI in Defence  
**Solution Name:** AeroGuardAI  

---

## 🚀 Stage Breakdown

### ✅ Stage 1 — Foundation (CURRENT)
**File:** `app.py`  
**What it does:**
- Live dashboard with 8 engine sensor readings (RPM, CHT, EGT, Oil Pressure, Oil Temp, Vibration, Fuel Flow, MAP)
- Gauge visualizations for each parameter
- 60-minute trend charts
- Rule-based health scoring (0–100)
- Simulation modes: Normal / Overheating / Oil Leak / High Vibration
- Mission status: MISSION READY / CAUTION / ABORT MISSION

---

### 🔜 Stage 2 — Fault Prediction (Next)
- Statistical anomaly detection (Z-score, rolling mean/std using NumPy/Pandas)
- Fault type classification (Overheating / Oil Leak / Bearing Wear / Detonation)
- Confidence % for each prediction
- Alert notifications in dashboard

---

### 🔜 Stage 3 — Digital Twin + RUL
- Digital twin 3D engine visualization (Plotly 3D)
- Remaining Useful Life (RUL) estimation per component
- Component degradation curves
- Maintenance scheduling recommendation

---

### 🔜 Stage 4 — Mission Reliability Report
- Pre-flight go/no-go decision engine
- Full mission health report (PDF export via dataframe)
- Historical data comparison across engines
- Final demo-ready presentation mode

---

## ▶️ How to Run

```bash
# Install dependencies
pip install -r requirements.txt

# Run the app
streamlit run app.py
```

## 🛠️ Tech Stack
- Python 3.10+
- Streamlit (UI / Dashboard)
- Pandas (data handling)
- NumPy (calculations)
- Plotly (charts & gauges)

