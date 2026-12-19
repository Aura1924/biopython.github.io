/* ============ Demo data for the Spotify clone ============ */

// Generate a deterministic gradient "album art" as an inline SVG data URI
function art(seed, w = 300, h = 300) {
  const palettes = [
    ["#8e2de2", "#4a00e0"], ["#f953c6", "#b91d73"], ["#00b09b", "#96c93d"],
    ["#ff416c", "#ff4b2b"], ["#1f4037", "#99f2c8"], ["#ee0979", "#ff6a00"],
    ["#2c3e50", "#fd746c"], ["#136a8a", "#267871"], ["#cb356b", "#bd3f32"],
    ["#6441a5", "#2a0845"], ["#f7971e", "#ffd200"], ["#56ab2f", "#a8e063"],
    ["#c31432", "#240b36"], ["#005c97", "#363795"], ["#e65c00", "#f9d423"],
    ["#3a1c71", "#d76d77"]
  ];
  const p = palettes[Math.abs(seed * 7919) % palettes.length];
  const q = palettes[Math.abs(seed * 104729 + 13) % palettes.length];
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0' stop-color='${p[0]}'/><stop offset='1' stop-color='${q[1]}'/>` +
    `</linearGradient></defs>` +
    `<rect width='100%' height='100%' fill='url(%23g)'/>` +
    `<circle cx='${(seed * 53) % w}' cy='${(seed * 97) % h}' r='${40 + (seed * 13) % 60}' fill='rgba(255,255,255,0.15)'/>` +
    `<circle cx='${(seed * 31) % w}' cy='${(seed * 71) % h}' r='${20 + (seed * 17) % 40}' fill='rgba(0,0,0,0.18)'/>` +
    `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/%2523/g, "%23");
}

const TRACKS = [
  { id: 1,  title: "Midnight Drive",      artist: "Neon Harbor",        album: "City Lights",       dur: 214 },
  { id: 2,  title: "Golden Hour",         artist: "Isla & The tides",   album: "Saltwater",         dur: 187 },
  { id: 3,  title: "Static Bloom",        artist: "Velvet Circuit",     album: "Analog Dreams",     dur: 243 },
  { id: 4,  title: "Runaway Signals",     artist: "The Paper Satellites", album: "Orbit",           dur: 205 },
  { id: 5,  title: "Coffee & Rain",       artist: "Mara Lowe",          album: "Quiet Mornings",    dur: 176 },
  { id: 6,  title: "Concrete Garden",     artist: "Basement Fox",       album: "Rooftop Sessions",  dur: 231 },
  { id: 7,  title: "Ultraviolet",         artist: "Nova Kade",          album: "Spectrum",          dur: 198 },
  { id: 8,  title: "Slow Motion Summer",  artist: "Palm Radio",         album: "Heatwave",          dur: 222 },
  { id: 9,  title: "Ghost in the Bass",   artist: "Kito",               album: "Afterparty",        dur: 254 },
  { id: 10, title: "Northern Lights",     artist: "Aurora Fields",      album: "Fjord",             dur: 288 },
  { id: 11, title: "Cassette Heart",      artist: "Soft Static",        album: "Rewind",            dur: 193 },
  { id: 12, title: "Last Train Home",     artist: "Elliot Vance",       album: "Nightlines",        dur: 240 },
  { id: 13, title: "Citrus Sky",          artist: "Marlo Quinn",        album: "Daydream FM",       dur: 171 },
  { id: 14, title: "Neon Rainfall",       artist: "Tokyo Terrace",      album: "Shibuya Nights",    dur: 236 },
  { id: 15, title: "Wildflower Radio",    artist: "June & July",        album: "Meadowland",        dur: 209 },
  { id: 16, title: "Deep End",            artist: "Coral Kids",         album: "Undertow",          dur: 197 },
  { id: 17, title: "Satellite Eyes",      artist: "Lumen",              album: "Signal Lost",       dur: 262 },
  { id: 18, title: "Amber Streetlights",  artist: "The Night Owls",     album: "Small Hours",       dur: 218 },
  { id: 19, title: "Featherweight",       artist: "Cassia Rae",         album: "Gravity",           dur: 184 },
  { id: 20, title: "Overdrive Lullaby",   artist: "Glass Avenue",       album: "Redline",           dur: 249 }
];
TRACKS.forEach((t, i) => (t.art = art(i + 1)));

const PLAYLISTS = [
  { id: "liked", name: "Liked Songs", type: "Playlist", owner: "You",
    desc: "Every song you've loved, in one place.", tracks: [1,2,3,5,7,9,11,14,16,18], color: "#477dc8" },
  { id: "today", name: "Today's Top Hits", type: "Playlist", owner: "Spotify",
    desc: "The hottest tracks right now. Cover: Neon Harbor.", tracks: [1,4,7,8,14,20,2,13], color: "#cb356b" },
  { id: "chill", name: "Chill Hits", type: "Playlist", owner: "Spotify",
    desc: "Kick back to the best new and recent chill hits.", tracks: [5,10,15,19,2,13,16], color: "#136a8a" },
  { id: "workout", name: "Workout Beats", type: "Playlist", owner: "Spotify",
    desc: "High-energy tracks to power your session.", tracks: [9,3,20,4,17,7,14], color: "#ee0979" },
  { id: "focus", name: "Deep Focus", type: "Playlist", owner: "Spotify",
    desc: "Keep calm and focus with ambient and post-rock music.", tracks: [10,17,19,5,11,16], color: "#00b09b" },
  { id: "rock", name: "Rock Classics", type: "Playlist", owner: "Spotify",
    desc: "Rock legends & epic songs that continue to inspire generations.", tracks: [6,3,12,20,4,18], color: "#c31432" },
  { id: "indie", name: "indie mix", type: "Playlist", owner: "You",
    desc: "My indie finds, refreshed weekly.", tracks: [2,8,13,15,19,11], color: "#6441a5" },
  { id: "late", name: "Late Night Vibes", type: "Playlist", owner: "You",
    desc: "For the small hours.", tracks: [12,18,1,17,9,14], color: "#240b36" },
  { id: "roadtrip", name: "Road Trip Anthems", type: "Playlist", owner: "You",
    desc: "Windows down, volume up.", tracks: [1,4,8,6,15,13,20], color: "#f7971e" },
  { id: "discover", name: "Discover Weekly", type: "Playlist", owner: "Spotify",
    desc: "Your weekly mixtape of fresh music. Enjoy new discoveries picked just for you.", tracks: [16,10,3,19,7,12,5], color: "#3a1c71" },
  { id: "jazzcafe", name: "Café Jazz", type: "Playlist", owner: "Spotify",
    desc: "Sweet jazz beats to accompany your every day.", tracks: [5,15,19,2,11], color: "#56ab2f" },
  { id: "throwback", name: "Throwback Thursday", type: "Playlist", owner: "You",
    desc: "Nostalgia in stereo.", tracks: [11,6,18,3,14,8], color: "#ff416c" }
];

const ALBUMS = [
  { id: "citylights", name: "City Lights", artist: "Neon Harbor", year: 2025, tracks: [1,4,12,18,7,14] },
  { id: "spectrum", name: "Spectrum", artist: "Nova Kade", year: 2026, tracks: [7,3,9,17,20] },
  { id: "quiet", name: "Quiet Mornings", artist: "Mara Lowe", year: 2024, tracks: [5,2,19,15,11] },
  { id: "heatwave", name: "Heatwave", artist: "Palm Radio", year: 2026, tracks: [8,13,16,15,2] },
  { id: "nightlines", name: "Nightlines", artist: "Elliot Vance", year: 2025, tracks: [12,18,1,17,9] },
  { id: "rooftop", name: "Rooftop Sessions", artist: "Basement Fox", year: 2023, tracks: [6,3,20,4,14] }
];
ALBUMS.forEach((a, i) => (a.art = art(i + 21)));

const ARTISTS = [
  { id: "neonharbor", name: "Neon Harbor", tracks: [1,4,12,18] },
  { id: "novakade", name: "Nova Kade", tracks: [7,3,9] },
  { id: "maralowe", name: "Mara Lowe", tracks: [5,2,19] },
  { id: "palmradio", name: "Palm Radio", tracks: [8,13,16] },
  { id: "aurorafields", name: "Aurora Fields", tracks: [10,17] },
  { id: "kitomusic", name: "Kito", tracks: [9,20,3] },
  { id: "paper-sats", name: "The Paper Satellites", tracks: [4,14,1] },
  { id: "glassave", name: "Glass Avenue", tracks: [20,6,12] }
];
ARTISTS.forEach((a, i) => (a.art = art(i + 41, 300, 300)));

const CATEGORIES = [
  { name: "Pop", color: "#8d67ab" }, { name: "Hip-Hop", color: "#ba5d07" },
  { name: "Rock", color: "#e61e32" }, { name: "Electronic", color: "#7358ff" },
  { name: "Indie", color: "#503750" }, { name: "Jazz", color: "#477d95" },
  { name: "Charts", color: "#8400e7" }, { name: "New Releases", color: "#0064d2" },
  { name: "Live Lists", color: "#d84000" }, { name: "Podcasts", color: "#148a08" },
  { name: "Workout", color: "#7358ff" }, { name: "Focus", color: "#b02897" },
  { name: "Sleep", color: "#323aa3" }, { name: "Party", color: "#e91429" },
  { name: "Mood", color: "#d8a200" }, { name: "Decades", color: " #af285c" }
];
