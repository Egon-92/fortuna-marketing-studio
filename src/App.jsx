import React, { useEffect, useState } from "react";
import { kit } from "./kit.js";
import ThisWeek from "./pages/ThisWeek.jsx";
import Calendar from "./pages/Calendar.jsx";

// Alessandra's marketing studio. Add a page: make a file in src/pages, then add one line to PAGES.
const PAGES = [
  { key: "week", label: "Terrazza this week", Page: ThisWeek },
  { key: "calendar", label: "Calendar", Page: Calendar },
];

export default function App() {
  const [page, setPage] = useState(() => (PAGES.some((p) => `#${p.key}` === window.location.hash) ? window.location.hash.slice(1) : PAGES[0].key));
  const [me, setMe] = useState(null);
  useEffect(() => { kit.me().then(setMe).catch(() => setMe(null)); }, []);
  useEffect(() => { window.location.hash = page; }, [page]);
  const Current = (PAGES.find((p) => p.key === page) || PAGES[0]).Page;
  return (
    <div className="wrap">
      {!kit.inApp && <p className="sub">Working offline with invented sample data. Inside Fortuna OS the real Terrazza figures show.</p>}
      <nav className="tabs">
        {PAGES.map((p) => <button key={p.key} className={`tab${p.key === page ? " on" : ""}`} onClick={() => setPage(p.key)}>{p.label}</button>)}
      </nav>
      <Current me={me} />
    </div>
  );
}
