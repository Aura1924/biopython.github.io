/* ============ Spotify clone app logic ============ */
"use strict";

const $ = (sel) => document.querySelector(sel);
const content = $("#content");
const mainEl = $("#main");

const byId = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const ICONS = {
  play: '<svg viewBox="0 0 16 16"><path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.287V1.713Z"/></svg>',
  pause: '<svg viewBox="0 0 16 16"><path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7Zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6Z"/></svg>',
  heart: '<svg viewBox="0 0 16 16"><path d="M1.69 2A4.58 4.58 0 0 1 8 2.02l.29.31.3-.3a4.58 4.58 0 0 1 6.42 6.42l-7.07 7.07-6.95-6.95A4.58 4.58 0 0 1 1.69 2Z"/></svg>',
  download: '<svg viewBox="0 0 16 16"><path d="M4.5 1.75a.75.75 0 0 1 1.5 0v5.44l1.9-1.9a.75.75 0 1 1 1.06 1.06l-3.18 3.18a.75.75 0 0 1-1.06 0L1.53 6.35a.75.75 0 0 1 1.06-1.06l1.91 1.9V1.75ZM1.5 12.25a.75.75 0 0 1 .75.75v1h11.5v-1a.75.75 0 0 1 1.5 0v1.75a.75.75 0 0 1-.75.75H1.5a.75.75 0 0 1-.75-.75V13a.75.75 0 0 1 .75-.75Z"/></svg>',
  dots: '<svg viewBox="0 0 16 16"><path d="M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm6.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z"/></svg>'
};

/* ================= Player state ================= */
const player = {
  queue: [],        // array of track ids
  index: -1,
  playing: false,
  position: 0,      // seconds
  volume: 0.7,
  muted: false,
  shuffle: false,
  repeat: 0,        // 0 off, 1 all, 2 one
  timer: null,
  liked: new Set([2, 7, 12, 14]),
  contextName: ""
};

function loadTrack(i, autoplay = true) {
  if (i < 0 || i >= player.queue.length) return;
  player.index = i;
  const t = byId[player.queue[i]];
  player.position = 0;
  $("#npArt").src = t.art;
  $("#npTitle").textContent = t.title;
  $("#npArtist").textContent = t.artist;
  $("#totTime").textContent = fmt(t.dur);
  $("#likeBtn").classList.toggle("liked", player.liked.has(t.id));
  updateProgressUI();
  refreshPlayingRows();
  if (autoplay) setPlaying(true); else renderPlayButton();
}

function setPlaying(v) {
  player.playing = v && player.index >= 0;
  clearInterval(player.timer);
  if (player.playing) {
    player.timer = setInterval(() => {
      const t = byId[player.queue[player.index]];
      player.position += 1;
      if (player.position >= t.dur) next(true);
      updateProgressUI();
    }, 1000);
  }
  renderPlayButton();
}

function togglePlay() {
  if (player.index < 0) {
    const pl = PLAYLISTS[1];
    openPlaylist(pl.id, true);
    return;
  }
  setPlaying(!player.playing);
}

function next(auto = false) {
  if (!player.queue.length) return;
  if (player.repeat === 2 && auto) { player.position = 0; updateProgressUI(); return; }
  let ni;
  if (player.shuffle) {
    ni = Math.floor(Math.random() * player.queue.length);
  } else {
    ni = player.index + 1;
    if (ni >= player.queue.length) {
      if (player.repeat === 1 || !auto) ni = 0;
      else { setPlaying(false); player.position = byId[player.queue[player.index]].dur; updateProgressUI(); return; }
    }
  }
  loadTrack(ni, player.playing || auto);
}

function prev() {
  if (!player.queue.length) return;
  if (player.position > 3) { player.position = 0; updateProgressUI(); return; }
  loadTrack((player.index - 1 + player.queue.length) % player.queue.length, player.playing);
}

function updateProgressUI() {
  const t = player.index >= 0 ? byId[player.queue[player.index]] : null;
  const pct = t ? Math.min(100, (player.position / t.dur) * 100) : 0;
  $("#progressFill").style.width = pct + "%";
  $("#progressKnob").style.left = pct + "%";
  $("#curTime").textContent = fmt(t ? player.position : 0);
}

function renderPlayButton() {
  $("#playIcon").classList.toggle("hidden", player.playing);
  $("#pauseIcon").classList.toggle("hidden", !player.playing);
  $("#playBtn").title = player.playing ? "Pause" : "Play";
}

function refreshPlayingRows() {
  document.querySelectorAll(".track-row").forEach((row) => {
    const id = +row.dataset.track;
    const isCur = id === player.queue[player.index] && player.index >= 0;
    row.classList.toggle("playing", isCur);
    const likeCell = row.querySelector(".like-cell");
    if (likeCell) likeCell.classList.toggle("on", player.liked.has(id));
  });
}

/* ================= Sidebar library ================= */
function renderLibrary() {
  const ul = $("#playlistList");
  ul.innerHTML = "";
  PLAYLISTS.forEach((pl) => {
    const li = document.createElement("li");
    li.className = "pl-row";
    li.dataset.pl = pl.id;
    const cover = pl.id === "liked"
      ? `<div class="liked-thumb">${ICONS.heart}</div>`
      : `<img class="pl-thumb" src="${byId[pl.tracks[0]].art}" alt="">`;
    li.innerHTML = `${cover}
      <div style="min-width:0">
        <div class="pl-name">${pl.name}</div>
        <div class="pl-meta">Playlist • ${pl.owner}</div>
      </div>`;
    li.addEventListener("click", () => openPlaylist(pl.id));
    ul.appendChild(li);
  });
}

/* ================= Views ================= */
let historyStack = [];
let view = "home";

function pushHistory(fn) {
  historyStack.push(fn);
}

function cardHTML(item, round = false) {
  return `<div class="card${round ? " round" : ""}" data-open="${item.open}">
    <img src="${item.art}" alt="">
    <div class="card-title">${item.name}</div>
    <div class="card-sub">${item.sub}</div>
    <button class="card-play" title="Play" data-play="${item.open}">${ICONS.play}</button>
  </div>`;
}

function shelf(title, items, round = false) {
  return `<section class="shelf">
    <div class="shelf-head"><span class="shelf-title">${title}</span><a href="#" class="show-all">Show all</a></div>
    <div class="card-row">${items.map((i) => cardHTML(i, round)).join("")}</div>
  </section>`;
}

function homeView() {
  view = "home";
  const h = new Date().getHours();
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const quick = PLAYLISTS.slice(0, 6).map((pl) => ({
    open: `pl:${pl.id}`, name: pl.name,
    art: pl.id === "liked" ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23477dc8'/><stop offset='1' stop-color='%2396e6ff'/></linearGradient></defs><rect width='80' height='80' fill='url(%23g)'/><path d='M40 58 L24 42 a11 11 0 0 1 16 -15 a11 11 0 0 1 16 15 Z' fill='white'/></svg>")
      : byId[pl.tracks[0]].art
  }));
  content.innerHTML = `
    <h1 class="greeting">${greet}</h1>
    <div class="quick-grid">
      ${quick.map((q) => `
        <div class="qp-tile" data-open="${q.open}">
          <img src="${q.art}" alt=""><span>${q.name}</span>
          <button class="qp-play" data-play="${q.open}" title="Play">${ICONS.play}</button>
        </div>`).join("")}
    </div>
    ${shelf("Made for you", PLAYLISTS.filter((p) => p.owner === "Spotify").slice(0, 6).map((pl) => ({
      open: `pl:${pl.id}`, art: byId[pl.tracks[0]].art, name: pl.name, sub: pl.desc })))}
    ${shelf("Recently played", PLAYLISTS.slice(4, 10).map((pl) => ({
      open: `pl:${pl.id}`, art: byId[pl.tracks[1] || pl.tracks[0]].art, name: pl.name, sub: pl.desc })))}
    ${shelf("New releases for the weekend", ALBUMS.map((a) => ({
      open: `al:${a.id}`, art: a.art, name: a.name, sub: `Album • ${a.artist}` })))}
    ${shelf("Popular artists", ARTISTS.map((ar) => ({
      open: `ar:${ar.id}`, art: ar.art, name: ar.name, sub: "Artist" })), true)}
  `;
  bindCards();
}

function searchView(query = "") {
  view = "search";
  if (!query) {
    content.innerHTML = `
      <h1 class="greeting" style="margin-top:8px">Browse all</h1>
      <div class="cat-grid">
        ${CATEGORIES.map((c) => `<div class="cat-card" style="background:${c.color.trim()}">${c.name}</div>`).join("")}
      </div>`;
    return;
  }
  const q = query.toLowerCase();
  const tl = TRACKS.filter((t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.album.toLowerCase().includes(q));
  const top = tl[0];
  const rest = tl.slice(1);
  content.innerHTML = `
    <h1 class="greeting">Results for “${query}”</h1>
    ${top ? `
    <div style="display:grid; grid-template-columns: 1fr 2fr; gap: 24px; margin-bottom:32px;">
      <div>
        <div class="card" style="cursor:pointer" data-track="${top.id}">
          <img src="${top.art}" alt="" style="border-radius:6px">
          <div class="card-title">${top.title}</div>
          <div class="card-sub">Song • ${top.artist}</div>
          <button class="card-play" data-track="${top.id}">${ICONS.play}</button>
        </div>
      </div>
      <div>
        <h2 style="font-size:22px;margin-bottom:12px">Songs</h2>
        <table class="track-table"><tbody>${rest.slice(0, 4).map((t) => trackRow(t, 0, true)).join("")}</tbody></table>
      </div>
    </div>` : `<p style="color:var(--text-sub)">No results found for “${query}”. Please check your spelling, or try different keywords.</p>`}
    ${tl.length ? shelf("Artists & albums", ARTISTS.filter((a) => a.name.toLowerCase().includes(q))
        .map((a) => ({ open: `ar:${a.id}`, art: a.art, name: a.name, sub: "Artist" }))
        .concat(ALBUMS.filter((a) => a.name.toLowerCase().includes(q))
        .map((a) => ({ open: `al:${a.id}`, art: a.art, name: a.name, sub: `Album • ${a.artist}` }))), true) : ""}
  `;
  bindCards();
  bindTrackRows();
}

function trackRow(t, num, compact = false) {
  return `<tr class="track-row" data-track="${t.id}">
    <td class="num">
      <span class="idx">${num}</span>
      <span class="eq"><i></i><i></i><i></i><i></i></span>
      <span class="play-mini">${ICONS.play}</span>
    </td>
    <td>
      <div class="t-main">
        <img class="t-art" src="${t.art}" alt="">
        <div>
          <div class="t-title">${t.title}</div>
          <div class="t-artist">${t.artist}</div>
        </div>
      </div>
    </td>
    ${compact ? "" : `<td class="album">${t.album}</td>`}
    <td class="like-cell${player.liked.has(t.id) ? " on" : ""}" data-like="${t.id}">
      <button title="Save to Liked Songs">${ICONS.heart}</button>
    </td>
    ${compact ? "" : `<td class="dur">${fmt(t.dur)}</td>`}
  </tr>`;
}

function playlistView(id) {
  view = "playlist";
  const pl = PLAYLISTS.find((p) => p.id === id);
  if (!pl) return homeView();
  const tracks = pl.tracks.map((tid) => byId[tid]);
  const totalMin = Math.round(tracks.reduce((s, t) => s + t.dur, 0) / 60);
  const cover = id === "liked" ? tracks[0].art : tracks[0].art;
  document.querySelectorAll(".pl-row").forEach((r) => r.classList.toggle("selected", r.dataset.pl === id));

  content.innerHTML = `
    <div class="page-hero" style="background:linear-gradient(to bottom, ${pl.color}, rgba(18,18,18,0) 100%); padding-top:24px;">
      <div class="pl-header">
        <img class="pl-header-art" src="${cover}" alt="">
        <div>
          <div class="pl-type">Playlist</div>
          <h1 class="pl-big-title">${pl.name}</h1>
          <p class="pl-summary">${pl.desc}</p>
          <p class="pl-summary" style="margin-top:8px"><b>${pl.owner}</b> • ${tracks.length} songs, about ${totalMin} min</p>
        </div>
      </div>
    </div>
    <div class="pl-controls">
      <button class="big-play" id="plPlay" title="Play">${ICONS.play}</button>
      <button class="icon-lg" title="Follow">${ICONS.heart}</button>
      <button class="icon-lg" title="Download">${ICONS.download}</button>
      <button class="icon-lg" title="More options">${ICONS.dots}</button>
    </div>
    <table class="track-table">
      <thead><tr><th class="num">#</th><th>Title</th><th>Album</th><th></th><th class="dur">⏱</th></tr></thead>
      <tbody>${tracks.map((t, i) => trackRow(t, i + 1)).join("")}</tbody>
    </table>`;
  bindTrackRows();
  $("#plPlay").addEventListener("click", () => {
    if (player.contextName === pl.id && player.playing) { setPlaying(false); }
    else if (player.contextName === pl.id) { setPlaying(true); }
    else { player.queue = [...pl.tracks]; player.contextName = pl.id; loadTrack(0, true); }
  });
}

function albumView(id) {
  view = "album";
  const al = ALBUMS.find((a) => a.id === id);
  if (!al) return homeView();
  const tracks = al.tracks.map((tid) => byId[tid]);
  content.innerHTML = `
    <div class="page-hero" style="background:linear-gradient(to bottom, #333, rgba(18,18,18,0)); padding-top:24px;">
      <div class="pl-header">
        <img class="pl-header-art" src="${al.art}" alt="">
        <div>
          <div class="pl-type">Album</div>
          <h1 class="pl-big-title">${al.name}</h1>
          <p class="pl-summary"><b>${al.artist}</b> • ${al.year} • ${tracks.length} songs</p>
        </div>
      </div>
    </div>
    <div class="pl-controls">
      <button class="big-play" id="alPlay" title="Play">${ICONS.play}</button>
      <button class="icon-lg">${ICONS.heart}</button>
      <button class="icon-lg">${ICONS.dots}</button>
    </div>
    <table class="track-table">
      <thead><tr><th class="num">#</th><th>Title</th><th>Album</th><th></th><th class="dur">⏱</th></tr></thead>
      <tbody>${tracks.map((t, i) => trackRow(t, i + 1)).join("")}</tbody>
    </table>`;
  bindTrackRows();
  $("#alPlay").addEventListener("click", () => {
    player.queue = [...al.tracks]; player.contextName = al.id; loadTrack(0, true);
  });
}

function artistView(id) {
  view = "artist";
  const ar = ARTISTS.find((a) => a.id === id);
  if (!ar) return homeView();
  const tracks = ar.tracks.map((tid) => byId[tid]);
  content.innerHTML = `
    <div class="page-hero" style="background:linear-gradient(to bottom, #1f3b57, rgba(18,18,18,0)); padding-top:24px;">
      <div class="pl-header">
        <img class="pl-header-art" src="${ar.art}" style="border-radius:50%" alt="">
        <div>
          <div class="pl-type">Artist</div>
          <h1 class="pl-big-title">${ar.name}</h1>
          <p class="pl-summary">${(1240000 + ar.name.length * 98765).toLocaleString()} monthly listeners</p>
        </div>
      </div>
    </div>
    <div class="pl-controls">
      <button class="big-play" id="arPlay" title="Play">${ICONS.play}</button>
      <button class="btn btn-white" style="padding:8px 24px">Follow</button>
      <button class="icon-lg">${ICONS.dots}</button>
    </div>
    <h2 style="font-size:22px;margin:16px 0 8px">Popular</h2>
    <table class="track-table">
      <thead><tr><th class="num">#</th><th>Title</th><th>Album</th><th></th><th class="dur">⏱</th></tr></thead>
      <tbody>${tracks.map((t, i) => trackRow(t, i + 1)).join("")}</tbody>
    </table>`;
  bindTrackRows();
  $("#arPlay").addEventListener("click", () => {
    player.queue = [...ar.tracks]; player.contextName = ar.id; loadTrack(0, true);
  });
}

function openTarget(token) {
  const [kind, id] = token.split(":");
  if (kind === "pl") playlistView(id);
  else if (kind === "al") albumView(id);
  else if (kind === "ar") artistView(id);
  content.scrollTop = 0;
}

function openPlaylist(id, autoplay = false) {
  pushHistory(() => {});
  playlistView(id);
  if (autoplay) {
    const pl = PLAYLISTS.find((p) => p.id === id);
    player.queue = [...pl.tracks]; player.contextName = id; loadTrack(0, true);
  }
}

function bindCards() {
  content.querySelectorAll("[data-open]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-play]") || e.target.closest("[data-track]")) return;
      openTarget(el.dataset.open);
    });
  });
  content.querySelectorAll("[data-play]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const token = btn.dataset.play;
      const [kind, id] = token.split(":");
      const obj = kind === "pl" ? PLAYLISTS.find((p) => p.id === id) : null;
      if (obj) openPlaylist(id, true);
    });
  });
}

function bindTrackRows() {
  content.querySelectorAll(".track-row").forEach((row) => {
    row.addEventListener("dblclick", playRow);
    row.addEventListener("click", (e) => {
      if (e.target.closest(".like-cell")) return;
      playRow(e);
    });
    row.querySelector(".play-mini")?.addEventListener("click", playRow);
  });
  content.querySelectorAll(".like-cell").forEach((cell) => {
    cell.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = +cell.dataset.like;
      player.liked.has(id) ? player.liked.delete(id) : player.liked.add(id);
      cell.classList.toggle("on", player.liked.has(id));
      if (id === player.queue[player.index]) $("#likeBtn").classList.toggle("liked", player.liked.has(id));
    });
  });
  function playRow(e) {
    const id = +e.currentTarget.dataset.track;
    if (!player.queue.includes(id)) player.queue = Array.from(content.querySelectorAll(".track-row")).map((r) => +r.dataset.track);
    player.contextName = view;
    loadTrack(player.queue.indexOf(id), true);
  }
}

/* ================= Topbar / nav wiring ================= */
$("#navSearch").addEventListener("click", (e) => {
  e.preventDefault();
  $("#searchBox").classList.remove("hidden");
  $("#searchInput").focus();
  searchView("");
});
document.querySelector(".nav-item[href='#']").addEventListener("click", (e) => {
  e.preventDefault();
  $("#searchBox").classList.add("hidden");
  $("#searchInput").value = "";
  homeView();
});
$("#searchInput").addEventListener("input", (e) => {
  searchView(e.target.value.trim());
});

$("#backBtn").addEventListener("click", () => { history.back(); });
$("#fwdBtn").addEventListener("click", () => { history.forward(); });

mainEl.querySelector(".content").addEventListener("scroll", (e) => {
  mainEl.classList.toggle("scrolled", e.target.scrollTop > 24);
});

/* ================= Player controls wiring ================= */
$("#playBtn").addEventListener("click", togglePlay);
$("#nextBtn").addEventListener("click", () => next(false));
$("#prevBtn").addEventListener("click", prev);
$("#shuffleBtn").addEventListener("click", (e) => {
  player.shuffle = !player.shuffle;
  e.currentTarget.classList.toggle("active", player.shuffle);
});
$("#repeatBtn").addEventListener("click", (e) => {
  player.repeat = (player.repeat + 1) % 3;
  e.currentTarget.classList.toggle("active", player.repeat > 0);
  e.currentTarget.title = ["Enable repeat", "Repeat playlist", "Repeat one"][player.repeat];
});
$("#likeBtn").addEventListener("click", (e) => {
  if (player.index < 0) return;
  const id = player.queue[player.index];
  player.liked.has(id) ? player.liked.delete(id) : player.liked.add(id);
  e.currentTarget.classList.toggle("liked", player.liked.has(id));
  refreshPlayingRows();
});

function slider(barSel, fillSel, knobSel, onSet) {
  const bar = $(barSel);
  const set = (clientX) => {
    const r = bar.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    $(fillSel).style.width = pct * 100 + "%";
    $(knobSel).style.left = pct * 100 + "%";
    onSet(pct);
  };
  let down = false;
  bar.addEventListener("mousedown", (e) => { down = true; set(e.clientX); });
  window.addEventListener("mousemove", (e) => { if (down) set(e.clientX); });
  window.addEventListener("mouseup", () => { down = false; });
}

slider("#progressBar", "#progressFill", "#progressKnob", (pct) => {
  if (player.index >= 0) {
    player.position = Math.floor(pct * byId[player.queue[player.index]].dur);
    $("#curTime").textContent = fmt(player.position);
  }
});

function applyVolume() {
  const v = player.muted ? 0 : player.volume;
  $("#volumeFill").style.width = v * 100 + "%";
  $("#volumeKnob").style.left = v * 100 + "%";
}
slider("#volumeBar", "#volumeFill", "#volumeKnob", (pct) => {
  player.volume = pct; player.muted = pct === 0; applyVolume();
});
$("#muteBtn").addEventListener("click", () => {
  player.muted = !player.muted;
  $("#muteBtn").classList.toggle("active", player.muted);
  applyVolume();
});

/* Keyboard: space toggles play when not typing */
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault();
    togglePlay();
  }
});

/* ================= Init ================= */
renderLibrary();
homeView();
applyVolume();
$("#volumeFill").style.width = "70%";
$("#volumeKnob").style.left = "70%";
