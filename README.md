<div align="center">
<img src="docs/banner.svg" alt="SmartSync" width="100%">

<a href="https://jonnyrnr.github.io/income-automation-suite1/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-10b981?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/income-automation-suite1/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/income-automation-suite1/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=fff">
<img alt="Flask" src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=fff">
<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="ESP32" src="https://img.shields.io/badge/ESP32-E7352C?style=flat-square&logo=espressif&logoColor=fff">

### A fleet dashboard for maker hardware: ESP32, Raspberry Pi and Arduino nodes with heartbeats, status and per-device earnings.

**[▶ Open the live app](https://jonnyrnr.github.io/income-automation-suite1/)**

</div>

<p align="center"><img src="docs/demo.gif" alt="SmartSync demo" width="820"></p>

A Flask API reports each device; a React dashboard shows KPIs, live status, telemetry sparklines and an event log. With no API reachable (like the hosted demo), it switches to a **simulated fleet** that drops and recovers heartbeats so you can see the UI behave.

## ✨ Features

- **KPI strip**: total earnings, devices online, last heartbeat
- **Device cards**: type icon, IP/firmware, online/offline pulse, sparkline, per-device earnings
- **Event log**: reconnects and missed heartbeats
- **Live / demo modes**: polls the API every 3 s, or simulates the fleet when it is unreachable
- **Flask API**: `GET /devices`, `GET /earnings`; CORS on; debug only with `FLASK_DEBUG=1`
- pytest for the API in CI; Pages auto-deploy of the dashboard

## 🧠 How it works

```mermaid
flowchart LR
  E[ESP32 / Pi / Arduino<br/>heartbeat] -.planned.-> API
  API[Flask API<br/>backend/app.py] -- GET /devices<br/>GET /earnings --> UI[React dashboard<br/>frontend/]
  UI -- unreachable? --> SIM[Simulated fleet]
```

```text
backend/app.py            Flask API (sample device data)
backend/tests/            pytest
frontend/src/components/Dashboard.jsx   dashboard, live + demo modes
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/income-automation-suite1.git && cd income-automation-suite1
# API
cd backend && pip install -r requirements.txt && python app.py        # http://localhost:5000
# Dashboard (second terminal)
cd frontend && npm install && npm run dev                             # VITE_API_URL defaults to http://localhost:5000
# Tests
cd backend && pip install pytest && python -m pytest
```

## 🗺️ Roadmap

- [ ] Devices POST real heartbeats (MQTT or HTTP) instead of sample data
- [ ] SQLite/Postgres storage and history charts
- [ ] Define "earnings" per device type (mining, data sales, automation jobs)
- [ ] Alerts when a node goes offline

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
