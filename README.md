# SmartSync Dashboard

A small full-stack dashboard that monitors maker devices (ESP32 sensor hub, Raspberry Pi logger, Arduino controller): online status, last sync and an earnings figure per device, with a total.

## Structure

```
backend/   Flask API: GET /devices, GET /earnings   (sample data in app.py)
frontend/  React + Vite dashboard (Tailwind via CDN)
```

## Run

```bash
# API
cd backend && pip install -r requirements.txt && python app.py      # http://localhost:5000

# Dashboard (second terminal)
cd frontend && npm install && npm run dev                           # reads VITE_API_URL, default http://localhost:5000
```

## Tests

```bash
cd backend && pip install pytest && python -m pytest
```

## Status

Backend test passes; frontend builds. Added in this pass: the missing frontend scaffold (`package.json`, `index.html`, `main.jsx`, Vite config), configurable API URL (it was hard-coded to a Vercel host), `requirements.txt`, and a backend test. Device data is still sample data.

**Next steps:** have real devices POST heartbeats to the API and store them (SQLite), and define what "earnings" measures.

## License

MIT — see [LICENSE](LICENSE).
