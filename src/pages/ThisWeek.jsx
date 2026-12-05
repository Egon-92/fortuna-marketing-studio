import React, { useEffect, useState } from "react";
import { kit } from "../kit.js";

// Terrazza bookings by channel (SevenRooms), last 8 weeks.
export default function ThisWeek() {
  const [s, set] = useState({ loading: true });
  useEffect(() => { kit.bookings(8).then((d) => set({ d })).catch((e) => set({ error: e.message })); }, []);
  if (s.loading) return <div className="skel" />;
  if (s.error || !s.d?.ok) return <div className="card"><h2>Not available yet</h2><p className="muted">{s.error || s.d?.error}</p></div>;
  const weeks = s.d.weeks || [];
  const last = weeks.at(-1);
  const total = weeks.reduce((x, w) => x + w.total.bookings, 0);
  const byChannel = {};
  weeks.forEach((w) => Object.entries(w.channels).forEach(([c, v]) => { byChannel[c] = (byChannel[c] || 0) + v.bookings; }));
  const top = Object.entries(byChannel).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <div className="tiles">
        <div className="tile"><b>{last ? last.total.bookings : "–"}</b><span>Bookings this week</span></div>
        <div className="tile"><b>{total}</b><span>Bookings, 8 weeks</span></div>
        <div className="tile"><b>{top[0] ? top[0][0] : "–"}</b><span>Biggest channel</span></div>
      </div>
      <div className="card">
        <h2>Where Terrazza bookings come from</h2>
        <p className="sub">Last 8 weeks · SevenRooms · cancellations and no-shows left out</p>
        <ul className="rows">
          {top.map(([c, n]) => <li key={c}><b style={{ fontWeight: 500 }}>{c}</b><span className="muted">{n} · {total ? Math.round((n / total) * 100) : 0}%</span></li>)}
        </ul>
      </div>
    </>
  );
}
