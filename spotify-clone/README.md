# Spotify Clone (UI Replica)

A front-end clone of the Spotify web player built with plain HTML, CSS and JavaScript — no frameworks, no build step.

## Run it

Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Features

- **Layout**: sidebar (navigation + library), main view, bottom player bar — matching Spotify's current design language (dark theme, green accents, rounded panels).
- **Home**: time-based greeting, quick-pick tiles, shelves for Made For You / Recently Played / New Releases / Popular Artists.
- **Search**: live filtering of songs, artists and albums; "Browse all" category grid.
- **Playlist / Album / Artist pages**: gradient hero header, big play button, full track table.
- **Working player UI**: play/pause, next/prev, shuffle, repeat (off/all/one), seekable progress bar, volume slider with mute, like/unlike songs, simulated playback that advances tracks.
- **Keyboard**: Space toggles play/pause.
- **Responsive**: collapses to single-column layout on narrow screens.

All album art is generated locally as inline SVG gradients (`js/data.js`), so the demo works fully offline. No real audio files are included — this is a UI replica for educational purposes.
