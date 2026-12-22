import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';

// Backend URL: set VITE_API_URL in frontend/.env.local. Without a reachable API
// (e.g. the GitHub Pages build) the dashboard runs on a simulated device fleet.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const POLL_MS = 3000;

const ICONS = { ESP32: '📡', Raspberry: '🍓', Arduino: '🔌' };
const iconFor = (name) => Object.entries(ICONS).find(([k]) => name.includes(k))?.[1] ?? '🧩';

const DEMO_FLEET = [
  { name: 'ESP32 Sensor Hub', online: true, earnings: 12.37, rate: 0.021, ip: '10.0.0.41', fw: 'v1.4.2' },
  { name: 'Raspberry Pi Logger', online: true, earnings: 34.12, rate: 0.034, ip: '10.0.0.12', fw: 'bookworm' },
  { name: 'Arduino Controller', online: false, earnings: 8.76, rate: 0, ip: '10.0.0.77', fw: 'v0.9.8' },
  { name: 'ESP32 Cam Node', online: true, earnings: 5.02, rate: 0.012, ip: '10.0.0.52', fw: 'v1.4.2' },
];

function Sparkline({ data, color }) {
  const max = Math.max(...data, 1), min = Math.min(...data, 0);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26 - 2}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-10">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Dashboard() {
  const [mode, setMode] = useState('connecting');
  const [devices, setDevices] = useState([]);
  const [earnings, setEarnings] = useState(0);
  const [history, setHistory] = useState({});
  const [log, setLog] = useState([]);
  const demo = useRef(null);

  const pushLog = (line) => setLog((l) => [{ t: new Date(), line }, ...l].slice(0, 8));
  const record = (list) =>
    setHistory((h) => {
      const next = { ...h };
      list.forEach((d) => { next[d.name] = [...(h[d.name] || []), d.online ? 20 + Math.random() * 60 : 0].slice(-24); });
      return next;
    });

  useEffect(() => {
    let timer;
    const live = async () => {
      const [dev, earn] = await Promise.all([
        axios.get(`${API_URL}/devices`, { timeout: 2500 }),
        axios.get(`${API_URL}/earnings`, { timeout: 2500 }),
      ]);
      setDevices(dev.data); setEarnings(earn.data.total); record(dev.data);
    };
    const tickDemo = () => {
      demo.current = demo.current.map((d) => {
        let online = d.online;
        if (Math.random() < 0.04) { online = !online; pushLog(`${d.name} ${online ? 'reconnected' : 'missed heartbeat'}`); }
        return { ...d, online, earnings: d.earnings + (online ? d.rate * (0.5 + Math.random()) : 0), last_sync: online ? new Date().toISOString() : d.last_sync };
      });
      setDevices(demo.current); setEarnings(demo.current.reduce((a, d) => a + d.earnings, 0)); record(demo.current);
    };
    live()
      .then(() => { setMode('live'); pushLog(`Connected to ${API_URL}`); timer = setInterval(() => live().catch(() => pushLog('API unreachable, retrying…')), POLL_MS); })
      .catch(() => {
        setMode('demo'); pushLog('No API reachable: running simulated fleet');
        const now = Date.now();
        demo.current = DEMO_FLEET.map((d, i) => ({ ...d, last_sync: new Date(now - (d.online ? i * 4000 : 5 * 3600e3)).toISOString() }));
        for (let i = 0; i < 18; i++) tickDemo();
        timer = setInterval(tickDemo, 1500);
      });
    return () => clearInterval(timer);
  }, []);

  const online = devices.filter((d) => d.online).length;
  const lastSync = useMemo(() => devices.reduce((a, d) => (d.last_sync > a ? d.last_sync : a), ''), [devices]);

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans">
      <header className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 grid place-items-center text-black font-black">S</div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">SmartSync</h1>
            <p className="text-xs text-slate-400 -mt-0.5">edge device fleet · ESP32 · Pi · Arduino</p>
          </div>
        </div>
        <span className={`font-mono text-xs px-3 py-1.5 rounded-full border ${mode === 'live' ? 'text-emerald-400 border-emerald-400/40' : mode === 'demo' ? 'text-amber-300 border-amber-300/40' : 'text-slate-400 border-white/10'}`}>
          {mode === 'live' ? '● LIVE' : mode === 'demo' ? '◐ DEMO · simulated fleet' : 'connecting…'}
        </span>
      </header>

      <main className="px-6 md:px-10 py-8 max-w-7xl mx-auto">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            ['Total earnings', `$${earnings.toFixed(2)}`, 'text-emerald-400'],
            ['Devices online', `${online} / ${devices.length}`, 'text-cyan-300'],
            ['Last heartbeat', lastSync ? new Date(lastSync).toLocaleTimeString() : '--', 'text-slate-100'],
          ].map(([k, v, c]) => (
            <div key={k} className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">{k}</p>
              <p className={`text-4xl font-extrabold tracking-tight mt-2 ${c}`}>{v}</p>
            </div>
          ))}
        </section>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          <section>
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">Devices</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {devices.map((d) => (
                <div key={d.name} className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5 hover:border-white/15 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{iconFor(d.name)}</span>
                      <div>
                        <h3 className="font-bold">{d.name}</h3>
                        <p className="text-xs text-slate-500 font-mono">{d.ip || 'n/a'} · {d.fw || 'fw ?'}</p>
                      </div>
                    </div>
                    <span className={`flex items-center gap-1.5 text-xs font-semibold ${d.online ? 'text-emerald-400' : 'text-rose-400'}`}>
                      <span className={`w-2 h-2 rounded-full ${d.online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                      {d.online ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <Sparkline data={history[d.name] || [0, 0]} color={d.online ? '#34d399' : '#fb7185'} />
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-slate-400">Earnings <b className="text-slate-100">${d.earnings.toFixed(2)}</b></span>
                    <span className="text-slate-500">{new Date(d.last_sync).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <aside>
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">Event log</h2>
            <ul className="rounded-2xl border border-white/5 bg-black/40 p-4 font-mono text-xs space-y-2 min-h-[200px]">
              {log.map((e, i) => (
                <li key={i} className="text-slate-300"><span className="text-slate-500">{e.t.toLocaleTimeString()}</span> {e.line}</li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
}
