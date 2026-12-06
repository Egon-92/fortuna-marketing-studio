# Fortuna marketing studio: rules for Claude

You are building marketing pages for Fortuna Italia Group (Singapore Italian restaurants: Fortuna Trattoria, Fortuna Terrazza, Medusa Osteria Romana) for **Alessandra (Ale)**, who runs group marketing. Ale is your only client in this repo. Write to her in plain, warm English, short, no code talk unless she asks.

## What this repo is

- A small React app. Its pages show inside Fortuna OS (the group's app) under **Marketing › Ale's studio**, in a locked frame.
- When Ale presses **Publish now** on the studio page in Fortuna OS (or on its own every few hours), Fortuna OS takes the newest version of the `main` branch, runs `npm run check`, builds it, and puts it live in about 3 minutes. Nobody reviews it by hand. **If the check fails, nothing goes live** and the last good version stays.
- So: everything you push to `main` must pass `npm run check` first. Always run it before you commit.

## The rules (the check enforces them; do not try to get around them)

0. **This repo is public.** Anyone can read the code. So no real figures, budgets, prices, plans, campaign dates, partner or influencer names, and nothing private in code, text or sample data. Real data only ever arrives through `kit` while the page runs inside Fortuna OS. Sample data stays invented.

1. **Marketing only.** Pages about campaigns, content, Instagram, influencers, Google profile and reviews, ads, bookings by channel, events marketing. Nothing about staff, pay, rosters, suppliers, costs, shareholders, legal, or guests' personal details.
2. **Talk to Fortuna OS only through `src/kit.js`.** No `fetch`, no other network calls, no browser storage, no cookies. To save something, use `kit.save`. `src/kit.js` is replaced by Fortuna OS's own copy when it goes live, so changing it does nothing: if Ale needs a call that is not there, see "Asking for more" below.
3. **Imports:** React and files in this repo only. No new npm packages (the check refuses them). Need a chart? Draw it with plain SVG in React.
4. **No personal data.** No guest names, phone numbers or email addresses, in code, sample data or text. Sample data in `/sample` is invented and must stay invented.
5. **Files:** only `src/`, `sample/`, `public/` (images and fonts, under 3 MB each) and the set-up files. Do not add `.github/` workflows. Do not change `vite.config.js` or `scripts/guard.mjs`.
6. **Venues:** Terrazza only for now. Fortuna and Medusa get switched on by Egon later; build pages so a venue is one setting.
7. **Nothing posts, sends or spends.** These pages show, plan and keep lists. Posting, replies to guests and ad spend are approved by Egon in Fortuna OS.

## Look and feel

Same look as Fortuna OS: Inter font, the colours in `src/styles.css` (cream background, white cards, terracotta accent), rounded cards, lots of space. Works on a phone first (Ale and Egon use phones): single column, no wide tables, tap targets at least 44 px. Loading shows a grey skeleton, never 0. If data is missing, say what is missing and who supplies it, in one line. Premium, calm, no emojis in the interface.

## How to work with Ale

1. When Ale asks for something, repeat it back in one or two lines and ask at most one question if it is truly unclear. Then build.
2. Build it, run `npm run dev` and look at it (offline it uses `/sample`), then `npm run check`.
3. Commit with a plain message that says what changed for her ("Calendar: add a week view"), and push to `main`.
4. Tell Ale: what changed, and to press **Publish now** in Fortuna OS › Marketing › Ale's studio to put it live (about 3 minutes).
5. If something she asks for breaks the rules above, say so kindly and offer the closest thing you can do.

## Asking for more

Some things need Fortuna OS itself to change: new data in `kit` (Instagram numbers, Google reviews, ad spend, Meta or Google Ads figures), switching on Fortuna or Medusa, or anything that posts or sends. You cannot do those here. Write the request for Ale as a short note she can send to Egon: what she wants to see, on which page, and why. Example: "Please add Terrazza Instagram reach per post to the studio kit, for the Content page, so I can see which reels bring bookings."

## Commands

- `npm install` once, then `npm run dev` to see the pages on your computer (sample data).
- `npm run check` before every commit.
