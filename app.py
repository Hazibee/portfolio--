"""
AeroGuardAI — Stage 1: Foundation
===========================================
AI-Enabled Real-Time Digital Twin System
Health Monitoring & Fault Prediction
for Aero Piston Engines in MALE UAVs

Problem Statement ID: 26054
Theme: AI in Defence
Solution: AeroGuardAI Prototype
"""

import numpy as np
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots
import streamlit as st
import time
import random

# ─────────────────────────────────────────
# PAGE CONFIG
# ─────────────────────────────────────────
st.set_page_config(
    page_title="AeroGuardAI | UAV Engine Monitor",
    page_icon="✈️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ─────────────────────────────────────────
# STYLING
# ─────────────────────────────────────────
st.markdown("""
<style>
    /* Dark defence theme */
    .stApp { background-color: #0a0f1e; }
    section[data-testid="stSidebar"] { background-color: #0d1526; border-right: 1px solid #1e3a5f; }

    /* Header */
    .header-box {
        background: linear-gradient(135deg, #0d2137 0%, #0a1628 100%);
        border: 1px solid #1e4a7a;
        border-radius: 12px;
        padding: 20px 30px;
        margin-bottom: 20px;
    }
    .header-title {
        font-size: 2.2rem;
        font-weight: 800;
        color: #00d4ff;
        margin: 0;
        letter-spacing: 2px;
    }
    .header-sub {
        color: #7fb3cc;
        font-size: 0.9rem;
        margin-top: 4px;
        letter-spacing: 1px;
    }

    /* Metric cards */
    .metric-card {
        background: #0d1f35;
        border: 1px solid #1e4a7a;
        border-radius: 10px;
        padding: 16px 20px;
        text-align: center;
        margin-bottom: 10px;
    }
    .metric-label {
        color: #7fb3cc;
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 1px;
        text-transform: uppercase;
        margin-bottom: 6px;
    }
    .metric-value {
        font-size: 1.9rem;
        font-weight: 700;
        margin: 0;
    }
    .metric-unit {
        color: #7fb3cc;
        font-size: 0.75rem;
    }

    /* Status badge */
    .status-ok   { color: #00e676; }
    .status-warn { color: #ffb300; }
    .status-crit { color: #ff1744; }

    /* Section titles */
    .section-title {
        color: #00d4ff;
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: 2px;
        text-transform: uppercase;
        border-left: 3px solid #00d4ff;
        padding-left: 10px;
        margin: 20px 0 12px 0;
    }

    /* Health bar */
    .health-bar-container {
        background: #0d1f35;
        border: 1px solid #1e4a7a;
        border-radius: 10px;
        padding: 18px 22px;
        margin-bottom: 12px;
    }

    /* Plotly chart background override */
    .js-plotly-plot .plotly { background: transparent !important; }
</style>
""", unsafe_allow_html=True)


# ─────────────────────────────────────────
# CONSTANTS — Normal operating ranges
# ─────────────────────────────────────────
ENGINE_SPECS = {
    "RPM": {"min": 1800, "max": 2800, "unit": "rpm", "warn": 2600, "crit": 2750},
    "CHT": {"min": 150, "max": 230, "unit": "°C", "warn": 210, "crit": 225},
    "EGT": {"min": 600, "max": 850, "unit": "°C", "warn": 820, "crit": 840},
    "Oil Pressure": {"min": 55, "max": 85, "unit": "PSI", "warn_low": 60, "crit_low": 55},
    "Oil Temp": {"min": 70, "max": 110, "unit": "°C", "warn": 100, "crit": 108},
    "Vibration": {"min": 0.0, "max": 2.0, "unit": "mm/s", "warn": 1.5, "crit": 1.8},
    "Fuel Flow": {"min": 8.0, "max": 20.0, "unit": "L/hr", "warn": 18, "crit": 19.5},
    "MAP": {"min": 20, "max": 29, "unit": "inHg", "warn": 27.5, "crit": 28.5},
}

UAV_ENGINES = {
    "UAV-Alpha (Engine #1)": {"serial": "PE-2024-A01", "hours": 342, "cycles": 128},
    "UAV-Bravo (Engine #2)": {"serial": "PE-2024-B07", "hours": 198, "cycles": 74},
    "UAV-Charlie (Engine #3)": {"serial": "PE-2024-C12", "hours": 512, "cycles": 211},
}


# ─────────────────────────────────────────
# DATA GENERATION — Simulated engine readings
# ─────────────────────────────────────────
def generate_base_readings(engine_name: str, fault_mode: str = "Normal") -> dict:
    """Generate a single snapshot of engine sensor readings."""
    np.random.seed(int(time.time()) % 10000)

    noise = lambda val, pct=0.015: val + val * np.random.uniform(-pct, pct)

    if fault_mode == "Normal":
        return {
            "RPM":          round(noise(2200, 0.03)),
            "CHT":          round(noise(185, 0.04), 1),
            "EGT":          round(noise(720, 0.03), 1),
            "Oil Pressure": round(noise(72, 0.04), 1),
            "Oil Temp":     round(noise(88, 0.04), 1),
            "Vibration":    round(noise(0.6, 0.15), 2),
            "Fuel Flow":    round(noise(13.5, 0.05), 1),
            "MAP":          round(noise(24.5, 0.03), 1),
        }
    elif fault_mode == "Overheating":
        return {
            "RPM":          round(noise(2250, 0.03)),
            "CHT":          round(noise(220, 0.03), 1),   # HIGH
            "EGT":          round(noise(835, 0.02), 1),   # HIGH
            "Oil Pressure": round(noise(68, 0.04), 1),
            "Oil Temp":     round(noise(104, 0.04), 1),   # HIGH
            "Vibration":    round(noise(0.8, 0.15), 2),
            "Fuel Flow":    round(noise(16.0, 0.05), 1),
            "MAP":          round(noise(24.5, 0.03), 1),
        }
    elif fault_mode == "Oil Leak":
        return {
            "RPM":          round(noise(2180, 0.03)),
            "CHT":          round(noise(192, 0.04), 1),
            "EGT":          round(noise(730, 0.03), 1),
            "Oil Pressure": round(noise(57, 0.04), 1),   # LOW — danger
            "Oil Temp":     round(noise(97, 0.04), 1),   # rising
            "Vibration":    round(noise(1.1, 0.15), 2),
            "Fuel Flow":    round(noise(13.8, 0.05), 1),
            "MAP":          round(noise(24.5, 0.03), 1),
        }
    elif fault_mode == "High Vibration":
        return {
            "RPM":          round(noise(2200, 0.05)),
            "CHT":          round(noise(188, 0.04), 1),
            "EGT":          round(noise(725, 0.03), 1),
            "Oil Pressure": round(noise(71, 0.04), 1),
            "Oil Temp":     round(noise(90, 0.04), 1),
            "Vibration":    round(noise(1.72, 0.08), 2),  # HIGH
            "Fuel Flow":    round(noise(13.5, 0.05), 1),
            "MAP":          round(noise(24.5, 0.03), 1),
        }
    return {}


def generate_time_series(fault_mode: str = "Normal", points: int = 60) -> pd.DataFrame:
    """Generate 60-point time series data for trend charts."""
    np.random.seed(42)
    rows = []
    base_time = pd.Timestamp.now() - pd.Timedelta(minutes=points)
    for i in range(points):
        t = base_time + pd.Timedelta(minutes=i)
        # Gradually inject fault in last 20 points
        severity = 0 if i < 40 else (i - 40) / 20.0
        rows.append({
            "Time": t,
            "RPM":          2200 + np.random.normal(0, 25),
            "CHT":          185 + np.random.normal(0, 3) + (severity * 38 if fault_mode == "Overheating" else 0),
            "EGT":          720 + np.random.normal(0, 8) + (severity * 120 if fault_mode == "Overheating" else 0),
            "Oil Pressure": 72 - np.random.uniform(0, 1) - (severity * 16 if fault_mode == "Oil Leak" else 0),
            "Oil Temp":     88 + np.random.normal(0, 2) + (severity * 20 if fault_mode in ["Overheating", "Oil Leak"] else 0),
            "Vibration":    0.6 + np.random.uniform(0, 0.1) + (severity * 1.2 if fault_mode == "High Vibration" else 0),
            "Fuel Flow":    13.5 + np.random.normal(0, 0.3),
            "MAP":          24.5 + np.random.normal(0, 0.2),
        })
    return pd.DataFrame(rows)


# ─────────────────────────────────────────
# HEALTH SCORING — Simple rule-based logic
# ─────────────────────────────────────────
def evaluate_health(readings: dict) -> dict:
    """Evaluate each parameter: OK / WARNING / CRITICAL."""
    statuses = {}
    s = ENGINE_SPECS

    statuses["CHT"] = (
        "CRITICAL" if readings["CHT"] >= s["CHT"]["crit"] else
        "WARNING"  if readings["CHT"] >= s["CHT"]["warn"] else "OK"
    )
    statuses["EGT"] = (
        "CRITICAL" if readings["EGT"] >= s["EGT"]["crit"] else
        "WARNING"  if readings["EGT"] >= s["EGT"]["warn"] else "OK"
    )
    statuses["Oil Pressure"] = (
        "CRITICAL" if readings["Oil Pressure"] <= s["Oil Pressure"]["crit_low"] else
        "WARNING"  if readings["Oil Pressure"] <= s["Oil Pressure"]["warn_low"] else "OK"
    )
    statuses["Oil Temp"] = (
        "CRITICAL" if readings["Oil Temp"] >= s["Oil Temp"]["crit"] else
        "WARNING"  if readings["Oil Temp"] >= s["Oil Temp"]["warn"] else "OK"
    )
    statuses["Vibration"] = (
        "CRITICAL" if readings["Vibration"] >= s["Vibration"]["crit"] else
        "WARNING"  if readings["Vibration"] >= s["Vibration"]["warn"] else "OK"
    )
    statuses["RPM"] = (
        "CRITICAL" if readings["RPM"] >= s["RPM"]["crit"] else
        "WARNING"  if readings["RPM"] >= s["RPM"]["warn"] else "OK"
    )
    statuses["Fuel Flow"] = (
        "CRITICAL" if readings["Fuel Flow"] >= s["Fuel Flow"]["crit"] else
        "WARNING"  if readings["Fuel Flow"] >= s["Fuel Flow"]["warn"] else "OK"
    )
    statuses["MAP"] = (
        "CRITICAL" if readings["MAP"] >= s["MAP"]["crit"] else
        "WARNING"  if readings["MAP"] >= s["MAP"]["warn"] else "OK"
    )

    # Overall health score (0-100)
    crit_count = sum(1 for v in statuses.values() if v == "CRITICAL")
    warn_count = sum(1 for v in statuses.values() if v == "WARNING")
    score = max(0, 100 - (crit_count * 30) - (warn_count * 10))

    return {"statuses": statuses, "score": score, "crit": crit_count, "warn": warn_count}


# ─────────────────────────────────────────
# PLOTLY HELPERS
# ─────────────────────────────────────────
DARK_BG = "#0a0f1e"
GRID_COLOR = "#1e3a5f"
FONT_COLOR = "#7fb3cc"

def make_gauge(value, title, min_val, max_val, warn, unit, crit=None, invert=False):
    """Create a Plotly gauge for a single metric."""
    if invert:
        color = "red" if value <= (crit or warn) else ("orange" if value <= warn else "green")
    else:
        color = "red" if (crit and value >= crit) else ("orange" if value >= warn else "green")

    fig = go.Figure(go.Indicator(
        mode="gauge+number",
        value=value,
        number={"suffix": f" {unit}", "font": {"color": "#00d4ff", "size": 20}},
        title={"text": title, "font": {"color": "#7fb3cc", "size": 13}},
        gauge={
            "axis": {"range": [min_val, max_val], "tickcolor": FONT_COLOR, "tickfont": {"color": FONT_COLOR, "size": 10}},
            "bar": {"color": color, "thickness": 0.3},
            "bgcolor": "#0d1f35",
            "bordercolor": "#1e4a7a",
            "steps": [
                {"range": [min_val, max_val * 0.75], "color": "#0d2137"},
                {"range": [max_val * 0.75, max_val * 0.9], "color": "#1a2a0a"},
                {"range": [max_val * 0.9, max_val], "color": "#2a1a0a"},
            ],
            "threshold": {
                "line": {"color": "red", "width": 2},
                "thickness": 0.8,
                "value": warn
            }
        }
    ))
    fig.update_layout(
        paper_bgcolor=DARK_BG,
        plot_bgcolor=DARK_BG,
        height=180,
        margin=dict(t=40, b=10, l=20, r=20),
        font={"color": FONT_COLOR}
    )
    return fig


def make_trend_chart(df: pd.DataFrame, param: str, color: str, warn_line=None):
    """Line chart for a single parameter over time."""
    fig = go.Figure()
    fig.add_trace(go.Scatter(
        x=df["Time"], y=df[param],
        mode="lines",
        line=dict(color=color, width=2),
        fill="tozeroy",
        fillcolor=color.replace(")", ", 0.08)").replace("rgb", "rgba") if color.startswith("rgb") else color + "15",
        name=param
    ))
    if warn_line:
        fig.add_hline(y=warn_line, line_dash="dash", line_color="#ffb300", line_width=1,
                      annotation_text="⚠ Warn", annotation_font_color="#ffb300")
    fig.update_layout(
        paper_bgcolor=DARK_BG,
        plot_bgcolor=DARK_BG,
        height=200,
        margin=dict(t=20, b=20, l=40, r=20),
        xaxis=dict(showgrid=True, gridcolor=GRID_COLOR, tickfont=dict(color=FONT_COLOR, size=9)),
        yaxis=dict(showgrid=True, gridcolor=GRID_COLOR, tickfont=dict(color=FONT_COLOR, size=10)),
        showlegend=False,
        font=dict(color=FONT_COLOR)
    )
    return fig


# ─────────────────────────────────────────
# SIDEBAR
# ─────────────────────────────────────────
with st.sidebar:
    st.markdown("## ✈️ AeroGuardAI")
    st.markdown("<small style='color:#7fb3cc'>Digital Twin — Stage 1 Prototype</small>", unsafe_allow_html=True)
    st.markdown("---")

    selected_uav = st.selectbox("🛸 Select UAV Engine", list(UAV_ENGINES.keys()))
    fault_mode   = st.selectbox("⚙️ Simulation Mode", ["Normal", "Overheating", "Oil Leak", "High Vibration"])
    auto_refresh = st.toggle("🔄 Auto Refresh (Live Sim)", value=False)
    refresh_rate = st.slider("Refresh Rate (sec)", 1, 5, 2) if auto_refresh else 2

    st.markdown("---")
    eng_info = UAV_ENGINES[selected_uav]
    st.markdown(f"""
    **Engine Serial:** `{eng_info['serial']}`  
    **Total Hours:** `{eng_info['hours']} hrs`  
    **Mission Cycles:** `{eng_info['cycles']}`  
    """)
    st.markdown("---")
    st.markdown("<small style='color:#7fb3cc'>Problem ID: 26054<br>AI in Defence — MALE UAV<br>Health Monitoring System</small>", unsafe_allow_html=True)


# ─────────────────────────────────────────
# MAIN DASHBOARD
# ─────────────────────────────────────────
# Header
st.markdown(f"""
<div class="header-box">
  <p class="header-title">🛡️ AEROGUARD AI</p>
  <p class="header-sub">AI-ENABLED DIGITAL TWIN · REAL-TIME HEALTH MONITORING · MALE UAV PISTON ENGINE SYSTEM</p>
  <p style="color:#3a7a9c; font-size:0.78rem; margin-top:8px;">
    Problem Statement ID: 26054 &nbsp;|&nbsp; Selected Engine: {selected_uav} &nbsp;|&nbsp; Mode: <span style="color:{'#00e676' if fault_mode=='Normal' else '#ff1744'}">{fault_mode}</span>
  </p>
</div>
""", unsafe_allow_html=True)

# Auto refresh placeholder
placeholder = st.empty()

def render_dashboard():
    with placeholder.container():
        # Get current readings
        readings = generate_base_readings(selected_uav, fault_mode)
        health   = evaluate_health(readings)
        df_trend = generate_time_series(fault_mode)

        # ── ROW 1: Health Summary Banner ──────────────
        col_h1, col_h2, col_h3, col_h4 = st.columns(4)

        score = health["score"]
        score_color = "#00e676" if score >= 80 else ("#ffb300" if score >= 50 else "#ff1744")
        overall_status = "MISSION READY" if score >= 80 else ("CAUTION" if score >= 50 else "ABORT MISSION")

        col_h1.markdown(f"""
        <div class="metric-card">
          <div class="metric-label">Engine Health Score</div>
          <div class="metric-value" style="color:{score_color}">{score}</div>
          <div class="metric-unit">/ 100</div>
        </div>""", unsafe_allow_html=True)

        col_h2.markdown(f"""
        <div class="metric-card">
          <div class="metric-label">Mission Status</div>
          <div class="metric-value" style="color:{score_color}; font-size:1.2rem">{overall_status}</div>
        </div>""", unsafe_allow_html=True)

        col_h3.markdown(f"""
        <div class="metric-card">
          <div class="metric-label">Critical Alerts</div>
          <div class="metric-value" style="color:{'#ff1744' if health['crit']>0 else '#00e676'}">{health['crit']}</div>
          <div class="metric-unit">parameters</div>
        </div>""", unsafe_allow_html=True)

        col_h4.markdown(f"""
        <div class="metric-card">
          <div class="metric-label">Warnings</div>
          <div class="metric-value" style="color:{'#ffb300' if health['warn']>0 else '#00e676'}">{health['warn']}</div>
          <div class="metric-unit">parameters</div>
        </div>""", unsafe_allow_html=True)

        # ── ROW 2: Gauges ─────────────────────────────
        st.markdown('<div class="section-title">📡 LIVE SENSOR READINGS</div>', unsafe_allow_html=True)
        g1, g2, g3, g4 = st.columns(4)

        g1.plotly_chart(make_gauge(readings["RPM"], "Engine RPM",
            ENGINE_SPECS["RPM"]["min"], ENGINE_SPECS["RPM"]["max"],
            ENGINE_SPECS["RPM"]["warn"], "rpm", ENGINE_SPECS["RPM"]["crit"]),
            use_container_width=True, key="g_rpm")

        g2.plotly_chart(make_gauge(readings["CHT"], "Cylinder Head Temp",
            ENGINE_SPECS["CHT"]["min"], ENGINE_SPECS["CHT"]["max"],
            ENGINE_SPECS["CHT"]["warn"], "°C", ENGINE_SPECS["CHT"]["crit"]),
            use_container_width=True, key="g_cht")

        g3.plotly_chart(make_gauge(readings["EGT"], "Exhaust Gas Temp",
            ENGINE_SPECS["EGT"]["min"], ENGINE_SPECS["EGT"]["max"],
            ENGINE_SPECS["EGT"]["warn"], "°C", ENGINE_SPECS["EGT"]["crit"]),
            use_container_width=True, key="g_egt")

        g4.plotly_chart(make_gauge(readings["Oil Pressure"], "Oil Pressure",
            ENGINE_SPECS["Oil Pressure"]["min"], ENGINE_SPECS["Oil Pressure"]["max"],
            ENGINE_SPECS["Oil Pressure"]["warn_low"], "PSI",
            ENGINE_SPECS["Oil Pressure"]["crit_low"], invert=True),
            use_container_width=True, key="g_oil")

        g5, g6, g7, g8 = st.columns(4)

        g5.plotly_chart(make_gauge(readings["Oil Temp"], "Oil Temperature",
            ENGINE_SPECS["Oil Temp"]["min"], ENGINE_SPECS["Oil Temp"]["max"],
            ENGINE_SPECS["Oil Temp"]["warn"], "°C", ENGINE_SPECS["Oil Temp"]["crit"]),
            use_container_width=True, key="g_oilt")

        g6.plotly_chart(make_gauge(readings["Vibration"], "Vibration Level",
            ENGINE_SPECS["Vibration"]["min"], ENGINE_SPECS["Vibration"]["max"],
            ENGINE_SPECS["Vibration"]["warn"], "mm/s", ENGINE_SPECS["Vibration"]["crit"]),
            use_container_width=True, key="g_vib")

        g7.plotly_chart(make_gauge(readings["Fuel Flow"], "Fuel Flow Rate",
            ENGINE_SPECS["Fuel Flow"]["min"], ENGINE_SPECS["Fuel Flow"]["max"],
            ENGINE_SPECS["Fuel Flow"]["warn"], "L/hr", ENGINE_SPECS["Fuel Flow"]["crit"]),
            use_container_width=True, key="g_fuel")

        g8.plotly_chart(make_gauge(readings["MAP"], "Manifold Pressure",
            ENGINE_SPECS["MAP"]["min"], ENGINE_SPECS["MAP"]["max"],
            ENGINE_SPECS["MAP"]["warn"], "inHg", ENGINE_SPECS["MAP"]["crit"]),
            use_container_width=True, key="g_map")

        # ── ROW 3: Trend Charts ───────────────────────
        st.markdown('<div class="section-title">📈 60-MINUTE TREND ANALYSIS</div>', unsafe_allow_html=True)

        t1, t2 = st.columns(2)
        t3, t4 = st.columns(2)

        with t1:
            st.markdown("<small style='color:#7fb3cc'>Cylinder Head Temperature (°C)</small>", unsafe_allow_html=True)
            st.plotly_chart(make_trend_chart(df_trend, "CHT", "#ff6b6b", warn_line=ENGINE_SPECS["CHT"]["warn"]),
                use_container_width=True, key="t_cht")

        with t2:
            st.markdown("<small style='color:#7fb3cc'>Oil Pressure (PSI)</small>", unsafe_allow_html=True)
            st.plotly_chart(make_trend_chart(df_trend, "Oil Pressure", "#00d4ff", warn_line=ENGINE_SPECS["Oil Pressure"]["warn_low"]),
                use_container_width=True, key="t_oil")

        with t3:
            st.markdown("<small style='color:#7fb3cc'>Vibration Level (mm/s)</small>", unsafe_allow_html=True)
            st.plotly_chart(make_trend_chart(df_trend, "Vibration", "#ffb300", warn_line=ENGINE_SPECS["Vibration"]["warn"]),
                use_container_width=True, key="t_vib")

        with t4:
            st.markdown("<small style='color:#7fb3cc'>Exhaust Gas Temperature (°C)</small>", unsafe_allow_html=True)
            st.plotly_chart(make_trend_chart(df_trend, "EGT", "#c084fc", warn_line=ENGINE_SPECS["EGT"]["warn"]),
                use_container_width=True, key="t_egt")

        # ── ROW 4: Parameter Status Table ────────────
        st.markdown('<div class="section-title">🔍 PARAMETER STATUS SUMMARY</div>', unsafe_allow_html=True)

        rows = []
        for param, status in health["statuses"].items():
            val = readings[param]
            unit = ENGINE_SPECS[param]["unit"]
            icon = "🟢" if status == "OK" else ("🟡" if status == "WARNING" else "🔴")
            rows.append({"Parameter": param, "Value": f"{val} {unit}", "Status": f"{icon} {status}"})

        df_status = pd.DataFrame(rows)
        st.dataframe(
            df_status,
            hide_index=True,
            use_container_width=True,
            column_config={
                "Parameter": st.column_config.TextColumn("Parameter", width="medium"),
                "Value": st.column_config.TextColumn("Current Value", width="medium"),
                "Status": st.column_config.TextColumn("Health Status", width="medium"),
            }
        )

        # Timestamp
        st.markdown(f"<small style='color:#3a5a7a'>Last Updated: {pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S')} | Stage 1 — Foundation Build</small>",
            unsafe_allow_html=True)

render_dashboard()

if auto_refresh:
    time.sleep(refresh_rate)
    st.rerun()

