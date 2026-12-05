// The ONLY way these pages talk to Fortuna OS. Do not use fetch, XMLHttpRequest, WebSocket, cookies or storage:
// the pages run in a locked frame and the check (npm run check) refuses them.
//
// Inside Fortuna OS the app answers these calls for the person signed in, and only for marketing data.
// On your own computer (npm run dev) the same calls answer with the sample data in /sample, so you can build offline.
//
//   kit.bookings(weeks)          Terrazza bookings by channel, last N weeks (SevenRooms)
//   kit.list("calendar")         Campaign calendar entries
//   kit.list("influencers")      Influencer visits and shoots
//   kit.save("calendar", entry, id?)   Add (no id) or change (with id) one entry. { remove: true } removes it.
//   kit.me()                     { role: "owner" | "marketing_lead", name, venues: ["terrazza"] }
//
// Need data that is not here (Instagram numbers, Google reviews, ad spend...)? Ask for it: see README, "Asking for more".

import sample from "../sample/sample.json";

const inApp = typeof window !== "undefined" && window.parent && window.parent !== window;
let seq = 0;
const waiting = new Map();

if (inApp) {
  window.addEventListener("message", (e) => {
    const m = e.data;
    if (!m || m.studioReply !== true || !waiting.has(m.id)) return;
    const { ok, fail } = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) fail(new Error(m.error)); else ok(m.data);
  });
}

function ask(op, args = {}) {
  if (!inApp) return Promise.resolve(offline(op, args));
  const id = `s${++seq}`;
  return new Promise((ok, fail) => {
    waiting.set(id, { ok, fail });
    window.parent.postMessage({ studio: true, id, op, ...args }, "*");
    setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); fail(new Error("Fortuna OS did not answer. Please reload the page.")); } }, 20000);
  });
}

// Sample answers for working offline. Shapes match what Fortuna OS sends.
const offlineLists = JSON.parse(JSON.stringify(sample.lists));
function offline(op, args) {
  if (op === "me") return sample.me;
  if (op === "bookings") return sample.bookings;
  if (op === "list") return { items: offlineLists[args.kind] || [], stages: sample.stages[args.kind] || [] };
  if (op === "save") {
    const items = offlineLists[args.kind] || (offlineLists[args.kind] = []);
    if (args.id) {
      const i = items.findIndex((x) => x.id === args.id);
      if (args.body?.remove) items.splice(i, 1); else if (i >= 0) items[i] = { ...items[i], ...args.body };
    } else items.push({ id: `sample${items.length + 1}`, ...args.body });
    return { ok: true };
  }
  throw new Error(`Unknown call: ${op}`);
}

export const kit = {
  inApp,
  me: () => ask("me"),
  bookings: (weeks = 8) => ask("bookings", { weeks }),
  list: (kind) => ask("list", { kind }),
  save: (kind, body, id) => ask("save", { kind, body, id }),
  // Opens a page of Fortuna OS (for example "/mkd/reviews") in the main window.
  open: (path) => { if (inApp) window.parent.postMessage({ studio: true, op: "open", path }, "*"); },
};
