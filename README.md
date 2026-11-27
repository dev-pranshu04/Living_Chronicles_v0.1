# The Living Chronicle — Deployment Guide

This is a real React + Vite project. It already builds successfully (`npm run build` was tested before this zip was created) — no missing pieces.

## What's inside

```
living-chronicle/
├── src/
│   ├── components/     Landing, Birth, StatReveal, MainScreen, MapScreen, InfoModal
│   ├── data/            region data + random birth generation logic
│   ├── hooks/            typewriter effect hook
│   ├── assets/           all image files (logo, world map, region art, tavern scene)
│   ├── App.jsx           screen state / navigation
│   ├── main.jsx          React entry point
│   └── styles.css        the whole design system
├── index.html
├── package.json
├── vite.config.js
└── .gitignore
```

No dev nav bar in this version — the app only moves forward through the real flow: Landing → Begin a Life → Birth → Stat Reveal → Main → Map (and back).

---

## Deploying to Vercel (no local coding required)

### Step 1 — Put the code on GitHub

1. Unzip this folder somewhere on your computer.
2. Go to [github.com](https://github.com), sign in (or create a free account).
3. Click the **+** in the top right → **New repository**. Name it `living-chronicle`, leave it Public or Private, don't add a README (you already have one) → **Create repository**.
4. On the empty repo page, click **uploading an existing file**.
5. Open the unzipped folder on your computer and **drag the entire contents** (all files and folders — `src`, `index.html`, `package.json`, everything) into the browser upload area. Modern Chrome/Edge preserve folder structure when you drag a folder in.
6. Scroll down, click **Commit changes**.

### Step 2 — Connect Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/log in **using your GitHub account** (this auto-connects them, no extra steps).
2. Click **Add New... → Project**.
3. Find `living-chronicle` in the list and click **Import**.
4. Vercel will auto-detect this as a **Vite** project. You shouldn't need to change anything, but if asked:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
5. Click **Deploy**.

Vercel will install dependencies, run the build, and give you a live URL (something like `living-chronicle.vercel.app`) within about a minute.

### Step 3 — Future updates

Any time you (or I) push new changes to the same GitHub repo — including just uploading new/changed files through the same web upload screen — Vercel automatically rebuilds and redeploys. You never have to repeat the Vercel setup.

---

## If you ever get a code editor

For local development instead of the GitHub web upload:

```
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build, outputs to /dist
```

---

## Honest state of this build

- The full screen flow, random birth generation, typewriter effects, stat reveal, working modals (Journal/NPCs/Timeline/Codex/Relationships/Inventory/Settings), and the interactive map all work exactly as they did in the last HTML prototype — just as real React components now instead of one big file.
- Weather/mood/action icons are still emoji placeholders, not the generated pixel art — noted before, still true.
- Nothing persists between page refreshes yet, and there's no backend — narration, events, and the world are still hardcoded example content, not LLM-generated. That's the next real milestone, not a UI task.
