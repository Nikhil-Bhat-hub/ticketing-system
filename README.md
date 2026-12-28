# Tixora — Interactive 3D Cricket Stadium Tickets

**Tixora** is a responsive 3D animated web app (built for both phone and laptop) for exploring Indian cricket stadiums, checking exact seat sightlines in 3D, and jumping straight to official ticketing partners for **TATA WPL 2027**, **Team India Home Matches**, and **TATA IPL 2027**.

## Features

- **6-Stage 3D Animated Booking Flow**
  1. **Match Select:** Dusk orbiting 3D stadium with twinkling twilight sky, radial cantilevered roof trusses, structural buttress columns, illuminated hospitality glass boxes, dynamic giant LED scoreboard, volumetric floodlight cones, and park bollards.
  2. **Stand Select:** Smooth overhead bird's-eye bowl view with electric-blue interactive stand highlights and floating 3D-projected labels.
  3. **Block Select:** Zooms in front of the selected stand showing upper & lower blocks with prices and seat counts.
  4. **Seat Select:** Instanced 3D curved stadium seats (with armrests and backrests), adjacent block side navigation, `Auto-pick 2`, and max 6 seat selection.
  5. **First-Person Seat POV:** Drag-to-look-around eye-level sightline over the mowed cricket outfield, 30-yard circle, wickets, sightscreens, dugouts, scrolling LED perimeter boards, and opposite stands.
  6. **Holographic Ticket Pass & Official Handoff:** Tilt-reactive iridescent ticket card with **Slide to book >>>** slider, QR code unlock, clipboard copy, `.ics` calendar export, and local pass storage — or **Notify Me** release alerts for unreleased matches.

- **Multi-Tournament Coverage (14 Authentic Indian Stadiums)**
  - **TATA WPL 2027** (22 matches · Jan 14 – Feb 7, 2027 · *Tickets Live* via **thumpN**)
  - **Team India Home Season 2027** (*IND vs ZIM ODIs Live* via **District** · *IND vs AUS 5-Test Border-Gavaskar Trophy Coming Soon*)
  - **TATA IPL 2027** (Window Mar 27 – May 30, 2027 · All 10 home venues + Final · *Notify Me* release alerts)

- **My Tixora Hub:** Persistent local storage for **Saved Alerts** and **Saved Passes**, plus instant search by team or city.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Three.js** (custom procedural textures, shaders, `InstancedMesh` 3D seating)
- **Tailwind CSS v4**
- **Framer Motion**
- **qrcode.react** & **lucide-react**

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Disclaimer

Live per-seat inventory APIs from official ticketing partners are private, so the 3D seat grid displays **indicative seat availability** for sightline preview. Final seat lock and payments take place exclusively on official partner websites (`thumpn.com`, `district.in`, `wplt20.com`, `bcci.tv`, `iplt20.com`). Notification alerts are stored locally in the browser until connected to an email/SMS backend.
