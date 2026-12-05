import React, { useEffect, useState } from "react";
import { kit } from "../kit.js";

// The campaign calendar. Same list as Marketing › Campaign calendar in Fortuna OS: changes here show there too.
export default function Calendar() {
  const [s, set] = useState({ loading: true });
  const [draft, setDraft] = useState({ date: "", title: "", channel: "Instagram", venue: "terrazza" });
  const [msg, setMsg] = useState("");
  const load = () => kit.list("calendar").then((d) => set({ d })).catch((e) => set({ error: e.message }));
  useEffect(() => { load(); }, []);
  const add = async () => {
    setMsg("");
    try { await kit.save("calendar", draft); setDraft({ ...draft, title: "" }); load(); }
    catch (e) { setMsg(e.message); }
  };
  if (s.loading) return <div className="skel" />;
  if (s.error) return <div className="card"><h2>Not available yet</h2><p className="muted">{s.error}</p></div>;
  const items = [...(s.d.items || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return (
    <>
      <div className="card">
        <h2>Coming up</h2>
        <ul className="rows">
          {items.length ? items.map((x) => <li key={x.id}><b style={{ fontWeight: 500 }}>{x.date} · {x.title}</b><span className="muted">{x.channel || ""} · {x.status}</span></li>) : <li className="muted">Nothing planned yet.</li>}
        </ul>
      </div>
      <div className="card">
        <h2>Add to the calendar</h2>
        <div className="form">
          <input className="field" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          <input className="field" placeholder="What goes out" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <input className="field" placeholder="Channel" value={draft.channel} onChange={(e) => setDraft({ ...draft, channel: e.target.value })} />
          <button className="btn" onClick={add}>Add</button>
        </div>
        {msg && <p className="muted">{msg}</p>}
      </div>
    </>
  );
}
