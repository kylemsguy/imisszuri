# imisszuri.com

A lightweight, zero-dependency static VTuber stream status site for **Zuri Fuyuki** (`https://www.youtube.com/@ZuriFuyuki`), hosted on GitHub Pages.

The multi-channel YouTube polling backend and Nginx/systemd server configuration live in the companion repository: [`kylemsguy/vtuber-status-api`](https://github.com/kylemsguy/vtuber-status-api).

## Repository Layout

```text
imisszuri/
├── CNAME                                 # GitHub Pages custom domain (imisszuri.com)
├── index.html                            # Static frontend entry point
├── style.css                             # Live/offline theming + responsive layout
├── app.js                                # Status fetcher, random image picker, safe DOM rendering
├── images.json                           # Manifest of live/offline image paths
├── img/
│   ├── live/                             # Placeholder images shown when live
│   └── offline/                          # Placeholder images shown when offline
└── imisszuri_com_implementation_plan.md  # Frontend architecture & deployment plan
```

> **Note:** The images currently in `img/live/` and `img/offline/` are placeholders sourced from `kylemsguy/imissfauna.com` (`isa` branch). Replace them with Zuri artwork and update `images.json` when ready.

## Porting to Another VTuber

1. Fork or clone this repository.
2. Update `CNAME`, `<title>` / footer link in `index.html`, and the `CONFIG` object at the top of `app.js` (`statusUrl`, `vtuberName`).
3. Replace images in `img/live/` and `img/offline/` and update `images.json`.
4. Add the channel to `channels.json` and Nginx in [`kylemsguy/vtuber-status-api`](https://github.com/kylemsguy/vtuber-status-api).

