# `imisszuri.com` (Static Frontend) — Implementation Plan

> **Companion Server Repository:** The multi-channel YouTube poller, `systemd` units, and Nginx config live in [`kylemsguy/vtuber-status-api`](https://github.com/kylemsguy/vtuber-status-api) (`implementation_plan.md`).

## 1. Project Overview & Goals

Build a lightweight, zero-dependency static stream status site for **Zuri Fuyuki** (`https://www.youtube.com/@ZuriFuyuki` → `imisszuri.com`), hosted on GitHub Pages and easily portable to additional VTuber status sites (e.g., `imissisa`, `imissrina`).

Inspired by `imissfauna` / `imissnimi`, stripped of heavy frameworks and build steps.

### Core Frontend Requirements (v1)

1. **Two-State Visuals:** Display a random image from one of two static pools (`live` vs. `offline`), paired with distinct background/theme colors.
2. **Stream Status Badge:**
   * **When Live:** Show a `LIVE NOW` badge linking to the active stream.
   * **When Offline:** Show a `NEXT STREAM` badge with the earliest upcoming waiting room (localized start time + link), or an offline fallback if no waiting room exists.
3. **Schedule Room Link:** When the API provides a `scheduleRoom`, display a secondary link to the weekly schedule / free chat waiting room.
4. **Zero Build / Runtime Dependencies:** Pure vanilla HTML, CSS, and JS served directly from GitHub Pages.

### Explicit Non-Goals (v1)

* **No "Do your reps" / random VOD picker** (keeps v1 stateless; stretch goal for later).
* **No frameworks:** No Node.js, Next.js, React, or npm/yarn.

---

## 2. Consumed API Contract (`GET https://api.imisszuri.com/status`)

Produced by [`kylemsguy/vtuber-status-api`](https://github.com/kylemsguy/vtuber-status-api):

```json
{
  "isLive": false,
  "live": null,
  "nextStream": {
    "id": "VIDEO_ID",
    "title": "Stream Title",
    "startTime": 1765700000,
    "url": "https://www.youtube.com/watch?v=VIDEO_ID",
    "thumbnail": "https://i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg"
  },
  "scheduleRoom": {
    "id": "SCHEDULE_VIDEO_ID",
    "title": "【Weekly Schedule 🐚🫧】",
    "startTime": 1814400000,
    "url": "https://www.youtube.com/watch?v=SCHEDULE_VIDEO_ID",
    "thumbnail": "https://i.ytimg.com/vi/SCHEDULE_VIDEO_ID/maxresdefault.jpg"
  },
  "updatedAt": 1765690000
}
```

When live, `isLive` is `true` and `live` is populated:

```json
"live": {
  "id": "VIDEO_ID",
  "title": "Live Stream Title",
  "startedAt": "2026-12-14T02:00:00Z",
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

---

## 3. Static Site Structure (`imisszuri.com` on GitHub Pages)

```text
imisszuri/
├── CNAME              # imisszuri.com
├── index.html         # markup + entry point
├── style.css          # theming (body.is-live vs body.is-offline) + responsive layout
├── app.js             # fetch /status, pick random image, safely render DOM
├── images.json        # manifest of live/offline image paths
└── img/
    ├── live/          # images displayed when isLive === true
    └── offline/       # images displayed when isLive === false
```

### Frontend Behavior

1. **Fetch Status:** `fetch("https://api.imisszuri.com/status")` on load. Handle network/fetch failures gracefully with an offline/error fallback state.
2. **Theme & Image Swap:**
   * Apply `body.is-live` or `body.is-offline` class to drive CSS custom properties (`--bg`, `--card`, `--accent`, etc.).
   * Randomly select one image from the active pool (`live` or `offline`) and set it on the hero `<img>` element.
3. **Safe DOM Rendering (No XSS):**
   * Render stream titles, URLs, and timestamps using `document.createElement` and `textContent` (never inject API strings via `innerHTML`).
   * Format `nextStream.startTime` (Unix seconds) into the visitor's local timezone via `Intl.DateTimeFormat`.
4. **Badge Priority:**
   * If `status.live`: show `LIVE NOW` + title + link.
   * Else if `status.nextStream`: show `NEXT STREAM · <localized date/time>` + title + link.
   * Else: show `OFFLINE` + fallback message.
   * Independently, if `status.scheduleRoom`: show a secondary link to the weekly schedule waiting room.

---

## 4. Cloudflare DNS & GitHub Pages Verification

1. **DNS Records:**
   * `imisszuri.com`: Apex `A` records pointing to GitHub Pages IPs (`185.199.108.153` – `185.199.111.153`). Leave DNS-only while GitHub Pages provisions its initial cert, then optionally enable proxy.
   * `api.imisszuri.com`: Proxied (`orange cloud`) `A` record pointing to the Linux server hosting `vtuber-status-api`.
2. **SSL/TLS Mode:** `Full (strict)`.
3. **Verification Checklist:**
   * [ ] Visiting `https://imisszuri.com` loads without CORS or mixed-content errors.
   * [ ] Renders a random image from the active pool (`img/live/` or `img/offline/`).
   * [ ] Displays the expected badge (`LIVE NOW`, `NEXT STREAM`, or `OFFLINE`) and secondary schedule link when present.

---

## 5. Future Stretch Goals (Post-v1)

* **Porting to `imissisa` & `imissrina`:** Reuse this static repo template by updating `CNAME`, `CONFIG` in `app.js`, and `img/` + `images.json`.
* **"Do Your Reps" (Stateless VOD Picker):** Client-side random selection from a flat `vods/<slug>.json` endpoint served by `vtuber-status-api`.