/* Bug Hunt v2: four tracks, three modes, generated variations, local stats.
   Content lives in bug-hunt-data.js (window.BUG_HUNT_BANK). Nothing is sent
   to the server: scores, streaks and badges stay in this browser. */
(function () {
  "use strict";
  var stage = document.getElementById("bug-hunt-stage");
  var BANK = window.BUG_HUNT_BANK;
  if (!stage || !BANK) return;

  var TRACKS_URL = stage.dataset.tracksUrl || "/tracks/";
  var SHARE_URL = "https://codesecureacademy.com/play/bug-hunt/";
  var TRACK_KEYS = ["frontend", "backend", "cybersecurity", "graphic_design"];
  var ROUND_SECONDS = 30;
  var STORE_KEY = "csa_bughunt_v2";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MODES = {
    quick: { label: "Quick run", rounds: 8, desc: "8 rounds. Beat your best score." },
    survival: { label: "Survival", rounds: Infinity, lives: 3, desc: "Endless rounds, 3 lives. How far can you go?" },
    daily: { label: "Daily challenge", rounds: 6, desc: "Same 6 rounds for everyone today. One try." },
  };

  var BADGES = {
    first_find: { icon: "bug", name: "First find", desc: "Spot your first bug." },
    perfect: { icon: "gem", name: "Flawless", desc: "Finish a quick run without a miss." },
    speedster: { icon: "zap", name: "Speedster", desc: "Find a bug in under 3 seconds." },
    combo5: { icon: "flame", name: "On fire", desc: "Reach a 5-round streak." },
    survivor10: { icon: "shieldCheck", name: "Survivor", desc: "Clear 10 rounds in Survival." },
    survivor25: { icon: "award", name: "Unbreakable", desc: "Clear 25 rounds in Survival." },
    all_tracks: { icon: "compass", name: "All-rounder", desc: "Finish a run in all four tracks." },
    daily3: { icon: "calendar", name: "Regular", desc: "Play the daily challenge 3 days in a row." },
    daily7: { icon: "trophy", name: "Committed", desc: "Play the daily challenge 7 days in a row." },
    hunter100: { icon: "target", name: "Bug hunter", desc: "Find 100 bugs in total." },
    no_hints: { icon: "bulb", name: "No help needed", desc: "Score 8/8 without hints." },
  };

  var RANKS = [
    { min: 0, name: "Curious Beginner" },
    { min: 0.35, name: "Bug Spotter" },
    { min: 0.55, name: "Code Detective" },
    { min: 0.75, name: "Security Sleuth" },
    { min: 0.9, name: "Bug Hunter Elite" },
  ];


  /* Line icons (24px grid, stroke = currentColor). */
  var ICON_PATHS = {
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    server: '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01M10 6.5h4M10 17.5h4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M20 13h-4M4 13h4M10 4l1 2M14 4l-1 2"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  };
  function icon(name, cls) {
    return '<svg class="bh-ic ' + (cls || "") + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICON_PATHS[name] + "</svg>";
  }
  var TRACK_ICON = { frontend: "code", backend: "server", cybersecurity: "shield", graphic_design: "pen", mixed: "shuffle" };
  var MARK_EMOJI = { g: "\uD83D\uDFE9", y: "\uD83D\uDFE8", r: "\uD83D\uDFE5" };
  function gridHtml(codes) { return codes.split("").map(function (c) { return '<span class="bh-sq bh-sq-' + c + '"></span>'; }).join(""); }
  function gridEmoji(codes) { return codes.split("").map(function (c) { return MARK_EMOJI[c] || ""; }).join(""); }

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || stage).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || stage).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, rng) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, rng) { return a[Math.floor(rng() * a.length)]; }
  function fact(n) { var f = 1; for (var i = 2; i <= n; i++) f *= i; return f; }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  // Daily challenge runs on Lagos time (WAT, UTC+1).
  function todayKey(offsetDays) { return new Date(Date.now() + 3600e3 + (offsetDays || 0) * 864e5).toISOString().slice(0, 10); }

  /* ---------- storage ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  var store = load();
  store.best = store.best || {};
  store.seen = store.seen || {};
  store.finished = store.finished || {};
  store.badges = store.badges || {};
  store.found = store.found || 0;
  store.runs = store.runs || 0;
  store.streak = store.streak || { last: null, count: 0 };
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ } }

  /* ---------- round building ---------- */
  function variantCount(r) {
    if (r.build) return r.count || 1;
    var n = 1;
    if (r.vars) Object.keys(r.vars).forEach(function (k) { n *= r.vars[k].length; });
    if (r.shuffle && r.parts) n *= fact(r.parts.length);
    return n;
  }
  var TOTAL_VARIANTS = 0, TRACK_VARIANTS = {};
  TRACK_KEYS.forEach(function (k) {
    var t = 0;
    BANK[k].rounds.forEach(function (r, i) { r._id = k + ":" + i; r._track = k; t += variantCount(r); });
    TRACK_VARIANTS[k] = t; TOTAL_VARIANTS += t;
  });

  function fill(str, chosen) {
    if (str == null) return str;
    return String(str).replace(/\{\{(\w+)(?:\.(\w+))?\}\}/g, function (m, k, f) {
      if (!(k in chosen)) return m;
      var v = chosen[k];
      return f ? (v && v[f] != null ? v[f] : m) : v;
    });
  }

  function instantiate(r, rng) {
    var inst = { id: r._id, track: r._track, lang: r.lang || "design", prompt: r.prompt };
    if (r.build) {
      var b = r.build(rng);
      inst.bug = b.bug; inst.good = b.good; inst.bad = b.bad; inst.fix = b.fix;
      if (b.parts) { inst.parts = b.parts; inst.canvas = b.canvas; inst.lang = "design"; } else inst.lines = b.lines;
      return inst;
    }
    var chosen = {};
    if (r.vars) Object.keys(r.vars).forEach(function (k) { chosen[k] = pick(r.vars[k], rng); });
    inst.good = fill(r.good, chosen); inst.bad = fill(r.bad, chosen); inst.fix = fill(r.fix, chosen);
    if (r.parts) {
      var parts = r.parts.map(function (p, i) { return { html: fill(p, chosen), bad: i === r.bug }; });
      if (r.shuffle) parts = shuffle(parts, rng);
      inst.parts = parts.map(function (p) { return p.html; });
      inst.bug = parts.findIndex(function (p) { return p.bad; });
      inst.canvas = r.canvas;
    } else {
      inst.lines = r.lines.map(function (l) { return fill(l, chosen); });
      inst.bug = r.bug;
    }
    return inst;
  }

  function deck(trackKey, n, rng) {
    var pool;
    if (trackKey === "mixed") {
      pool = [];
      TRACK_KEYS.forEach(function (k) { pool = pool.concat(BANK[k].rounds); });
    } else {
      pool = BANK[trackKey].rounds.slice();
    }
    // Prefer concepts this player hasn't seen yet, so early runs feel fresh.
    var seen = {};
    TRACK_KEYS.forEach(function (k) { (store.seen[k] || []).forEach(function (id) { seen[id] = true; }); });
    var fresh = shuffle(pool.filter(function (r) { return !seen[r._id]; }), rng);
    var old = shuffle(pool.filter(function (r) { return seen[r._id]; }), rng);
    var ordered = fresh.concat(old);
    if (trackKey === "mixed" && n !== Infinity) {
      // Round-robin across tracks so a mixed run really is mixed.
      var byTrack = {}; ordered.forEach(function (r) { (byTrack[r._track] = byTrack[r._track] || []).push(r); });
      var keys = shuffle(TRACK_KEYS, rng), out = [], i = 0;
      while (out.length < Math.min(n, ordered.length)) { var q = byTrack[keys[i % keys.length]]; if (q && q.length) out.push(q.shift()); i++; }
      ordered = out;
    }
    return ordered;
  }

  /* ---------- syntax colouring (tokenise raw text, then escape) ---------- */
  var KW = /^(def|return|function|const|let|var|if|for|in|import|from|async|await|with|as|class|else|new|not|and|or|None|True|False|null|true|false|allow|deny)$/;
  function highlight(line, lang) {
    var hashComments = /^(python|firewall|shell|config)$/.test(lang);
    var slashComments = /^(javascript|css)$/.test(lang);
    var plain = /^(email|log|chat|url|http)$/.test(lang);
    if (plain) return esc(line);
    var re = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(<!--.*?-->)|(\/\/.*$)|(#.*$)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
    var out = "", last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      var t = m[0], cls = null;
      if (m[1]) cls = "s";
      else if (m[2]) cls = "c";
      else if (m[3]) cls = slashComments ? "c" : null;
      else if (m[4]) cls = hashComments ? "c" : null;
      else if (m[5]) cls = "n";
      else if (m[6] && KW.test(t)) cls = "k";
      if ((m[3] && !slashComments) || (m[4] && !hashComments)) {
        // Not a comment in this language: emit the first char and rescan the rest.
        out += esc(t.charAt(0)); last = m.index + 1; re.lastIndex = last; continue;
      }
      out += cls ? '<span class="tk-' + cls + '">' + esc(t) + "</span>" : esc(t);
      last = m.index + t.length;
    }
    return out + esc(line.slice(last));
  }

  var FILE_NAMES = { python: "views.py", javascript: "app.js", html: "index.html", css: "styles.css", email: "Inbox", firewall: "firewall.rules", http: "Response headers", log: "/var/log/auth.log", chat: "Messages", shell: "Terminal", config: "Settings", url: "Which one is fake?", design: "Design review" };

  /* ---------- game state ---------- */
  var S = null, timer = null;

  function newGame(mode, trackKey) {
    var m = MODES[mode];
    var seed = mode === "daily" ? hashStr("csa-daily-" + todayKey()) : (Date.now() ^ Math.floor(Math.random() * 1e9));
    var rng = mulberry32(seed);
    var track = mode === "daily" ? "mixed" : trackKey;
    var bank;
    if (mode === "daily") {
      // Daily: deterministic per date, independent of what this player has seen.
      var all = []; TRACK_KEYS.forEach(function (k) { all = all.concat(BANK[k].rounds); });
      var byTrack = {}; shuffle(all, rng).forEach(function (r) { (byTrack[r._track] = byTrack[r._track] || []).push(r); });
      bank = []; var keys = shuffle(TRACK_KEYS, rng);
      for (var i = 0; bank.length < m.rounds; i++) bank.push(byTrack[keys[i % 4]].shift());
    } else {
      bank = deck(track, m.rounds, rng);
    }
    S = {
      mode: mode, track: track, rng: rng, bank: bank, cursor: 0,
      round: 0, total: m.rounds, lives: m.lives || 0,
      score: 0, correct: 0, combo: 0, bestCombo: 0, hintsUsed: 0,
      grid: [], startedAt: Date.now(), newBadges: [], current: null,
    };
    store.runs++; save();
    nextRound();
  }

  function nextRound() {
    if (S.cursor >= S.bank.length) {
      // Survival keeps going: reshuffle the pool with new variations.
      S.bank = S.bank.concat(deck(S.track, Infinity, S.rng));
    }
    var r = S.bank[S.cursor++];
    S.current = instantiate(r, S.rng);
    S.round++;
    S.attempts = 0; S.hint = false; S.locked = false; S.roundStart = Date.now(); S.left = ROUND_SECONDS;
    renderRound();
    startTimer();
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      S.left = Math.max(0, ROUND_SECONDS - (Date.now() - S.roundStart) / 1000);
      var bar = $("#bh-timer-fill"), txt = $("#bh-timer-text");
      if (bar) { bar.style.transform = "scaleX(" + (S.left / ROUND_SECONDS) + ")"; bar.classList.toggle("is-low", S.left < 8); }
      if (txt) txt.textContent = Math.ceil(S.left) + "s";
      if (S.left <= 0) { stopTimer(); resolve(-1); }
    }, 100);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function multiplier() { return 1 + 0.25 * Math.min(S.combo, 4); }
  function comboHtml() { return S.combo >= 2 ? icon("flame", "bh-ic-flame") + S.combo + " streak · x" + multiplier().toFixed(2).replace(/\.?0+$/, "") : ""; }
  function livesInner() {
    var out = "";
    for (var i = 0; i < 3; i++) out += icon("heart", i < S.lives ? "bh-heart is-full" : "bh-heart is-lost");
    return out;
  }

  /* ---------- rendering ---------- */
  function trackLabel(k) { return k === "mixed" ? "Mixed" : BANK[k].name; }
  function trackIcon(k, cls) { return icon(TRACK_ICON[k] || "bug", cls); }

  function renderHome() {
    stopTimer();
    var today = todayKey();
    var dailyDone = store.daily && store.daily.date === today;
    var badgeCount = Object.keys(store.badges).length;
    var cards = TRACK_KEYS.concat(["mixed"]).map(function (k) {
      var total = k === "mixed" ? null : BANK[k].rounds.length;
      var seen = k === "mixed" ? null : (store.seen[k] || []).length;
      var best = store.best["quick:" + k];
      var variants = k === "mixed" ? TOTAL_VARIANTS : TRACK_VARIANTS[k];
      return (
        '<button type="button" class="bh-track" data-track="' + k + '">' +
        '<span class="bh-track-icon bh-ti-' + k + '">' + trackIcon(k) + "</span>" +
        '<span class="bh-track-name">' + trackLabel(k) + "</span>" +
        '<span class="bh-track-blurb">' + (k === "mixed" ? "A bit of everything, from all four tracks." : BANK[k].blurb) + "</span>" +
        '<span class="bh-track-meta">' +
        "<span>" + fmt(variants) + " rounds</span>" +
        (best != null ? "<span>Best " + fmt(best) + "</span>" : "<span>New</span>") +
        "</span>" +
        (total ? '<span class="bh-track-progress" aria-label="' + seen + " of " + total + ' bug types discovered"><span style="width:' + Math.round((seen / total) * 100) + '%"></span></span>' : "") +
        "</button>"
      );
    }).join("");

    stage.innerHTML =
      '<div class="bh-home">' +
      '<div class="bh-stats">' +
      stat(fmt(TOTAL_VARIANTS), "unique rounds") +
      stat(fmt(store.found), "bugs you've found") +
      stat((store.streak.count ? icon("flame", "bh-ic-flame") : "") + (store.streak.count || 0), "day streak") +
      stat(badgeCount + "/" + Object.keys(BADGES).length, "badges") +
      "</div>" +

      '<div class="bh-daily' + (dailyDone ? " is-done" : "") + '">' +
      '<span class="bh-daily-icon">' + icon("calendar") + "</span>" +
      '<div class="bh-daily-body"><span class="bh-kicker">Daily challenge · ' + today + "</span>" +
      (dailyDone
        ? "<strong>Done for today: " + fmt(store.daily.score) + " points</strong><span class=\"bh-daily-grid bh-grid\">" + gridHtml(store.daily.grid) + "</span><span class=\"bh-muted\">New challenge in <span id=\"bh-countdown\"></span></span>"
        : "<strong>6 rounds, the same for everyone today.</strong><span class=\"bh-muted\">One try. Keep your streak alive.</span>") +
      "</div>" +
      (dailyDone ? '<button type="button" class="btn btn-ghost" id="bh-share-daily">Share result</button>' : '<button type="button" class="btn btn-primary" id="bh-daily">Play today\'s challenge →</button>') +
      "</div>" +

      '<div class="bh-mode-row" role="radiogroup" aria-label="Mode">' +
      modeBtn("quick") + modeBtn("survival") +
      "</div>" +
      '<h2 class="bh-h">Pick your track</h2>' +
      '<div class="bh-tracks">' + cards + "</div>" +
      '<details class="bh-badges"><summary>Your badges (' + badgeCount + ")</summary><div class=\"bh-badge-grid\">" +
      Object.keys(BADGES).map(function (id) {
        var b = BADGES[id], has = store.badges[id];
        return '<div class="bh-badge' + (has ? " has" : "") + '"><span class="bh-badge-ic">' + icon(has ? b.icon : "lock") + "</span><b>" + b.name + "</b><small>" + b.desc + "</small></div>";
      }).join("") +
      "</div></details>" +
      '<p class="bh-fine">Scores, streaks and badges are saved in this browser only.</p>' +
      "</div>";

    var mode = stage.dataset.mode || "quick";
    $all(".bh-mode").forEach(function (b) {
      b.setAttribute("aria-checked", b.dataset.mode === mode ? "true" : "false");
      b.addEventListener("click", function () {
        stage.dataset.mode = b.dataset.mode;
        $all(".bh-mode").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      });
    });
    $all(".bh-track").forEach(function (b) {
      b.addEventListener("click", function () { newGame(stage.dataset.mode || "quick", b.dataset.track); });
    });
    var d = $("#bh-daily"); if (d) d.addEventListener("click", function () { newGame("daily"); });
    var sd = $("#bh-share-daily"); if (sd) sd.addEventListener("click", function () { shareX(dailyShareText()); });
    if (dailyDone) tickCountdown();
  }
  function stat(v, l) { return '<div class="bh-stat"><b>' + v + "</b><span>" + l + "</span></div>"; }
  function modeBtn(k) {
    return '<button type="button" class="bh-mode" role="radio" data-mode="' + k + '"><span class="bh-radio" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span class="bh-mode-text"><b>' + MODES[k].label + "</b><span>" + MODES[k].desc + "</span></span></button>";
  }
  function tickCountdown() {
    var el = $("#bh-countdown"); if (!el) return;
    var now = Date.now() + 3600e3; var next = Math.ceil(now / 864e5) * 864e5;
    var s = Math.max(0, Math.floor((next - now) / 1000));
    el.textContent = Math.floor(s / 3600) + "h " + Math.floor((s % 3600) / 60) + "m";
  }

  function intoView() {
    var top = stage.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * 0.6) stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function renderRound() {
    var r = S.current;
    var livesHtml = S.mode === "survival" ? '<span class="bh-lives" aria-label="' + S.lives + ' lives left">' + livesInner() + "</span>" : "";
    var counter = S.total === Infinity ? "Round " + S.round : "Round " + S.round + "/" + S.total;
    var body;
    if (r.parts) {
      body = '<div class="bh-window bh-design"><div class="bh-chrome"><i></i><i></i><i></i><span>' + FILE_NAMES.design + "</span></div>" +
        '<div class="bh-canvas" style="' + esc(r.canvas) + '">' +
        r.parts.map(function (p, i) { return '<div class="bh-hot" role="button" tabindex="0" data-i="' + i + '" aria-label="Option ' + (i + 1) + '"><span class="bh-hot-key">' + (i + 1) + "</span>" + p + "</div>"; }).join("") +
        "</div></div>";
    } else {
      body = '<div class="bh-window"><div class="bh-chrome"><i></i><i></i><i></i><span>' + esc(FILE_NAMES[r.lang] || r.lang) + "</span></div>" +
        '<div class="bh-code bh-lang-' + esc(r.lang) + '">' +
        r.lines.map(function (line, i) {
          return '<button type="button" class="bh-line" data-i="' + i + '"><span class="bh-ln">' + (i + 1) + '</span><span class="bh-src">' + highlight(line, r.lang) + "</span></button>";
        }).join("") +
        "</div></div>";
    }
    stage.innerHTML =
      '<div class="bh-hud">' +
      '<span class="bh-chip">' + trackIcon(r.track) + trackLabel(r.track) + "</span>" +
      '<span class="bh-chip bh-mono">' + counter + "</span>" +
      livesHtml +
      '<span class="bh-spacer"></span>' +
      '<span class="bh-combo' + (S.combo >= 2 ? " is-hot" : "") + '" id="bh-combo">' + comboHtml() + "</span>" +
      '<span class="bh-score bh-mono" id="bh-score">' + fmt(S.score) + " pts</span>" +
      "</div>" +
      '<div class="bh-timer" aria-hidden="true"><span id="bh-timer-fill"></span></div>' +
      '<div class="bh-qrow"><p class="bh-q">' + (r.prompt || (r.parts ? "Which part breaks a <strong>design rule</strong>?" : "Which line has the <strong>bug</strong>?")) + "</p>" +
      '<span class="bh-mono bh-muted bh-timer-label">' + icon("clock") + '<span id="bh-timer-text">' + ROUND_SECONDS + "s</span></span></div>" +
      body +
      '<div id="bh-feedback" role="status" aria-live="polite"></div>' +
      '<div class="bh-actions" id="bh-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm" id="bh-hint">50/50 hint <small>(half points)</small></button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="bh-quit">Quit</button>' +
      "</div>" +
      '<p class="bh-fine">Tip: press <kbd>1</kbd>–<kbd>' + (r.parts || r.lines).length + "</kbd> to pick, <kbd>Enter</kbd> for next.</p>";

    $all(".bh-line, .bh-hot").forEach(function (el) {
      el.addEventListener("click", function () { onPick(parseInt(el.dataset.i, 10)); });
      el.addEventListener("keydown", function (e) { if (el.classList.contains("bh-hot") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onPick(parseInt(el.dataset.i, 10)); } });
    });
    $("#bh-hint").addEventListener("click", useHint);
    intoView();
    $("#bh-quit").addEventListener("click", function () { stopTimer(); if (S.round > 1 || S.attempts) finish(); else renderHome(); });
  }

  function options() { return $all(".bh-line, .bh-hot"); }

  function useHint() {
    if (S.hint || S.locked) return;
    S.hint = true; S.hintsUsed++;
    var wrong = options().filter(function (el) { return parseInt(el.dataset.i, 10) !== S.current.bug && !el.classList.contains("is-wrong"); });
    shuffle(wrong, Math.random).slice(0, Math.ceil(wrong.length / 2)).forEach(function (el) { el.classList.add("is-dim"); disable(el); });
    $("#bh-hint").disabled = true;
  }
  function disable(el) { if (el.tagName === "BUTTON") el.disabled = true; else { el.setAttribute("aria-disabled", "true"); el.tabIndex = -1; } }

  function onPick(i) {
    if (S.locked) return;
    var el = options()[i];
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    var correct = i === S.current.bug;
    if (!correct && S.attempts === 0 && S.mode !== "survival" && S.mode !== "daily") {
      // One free retry in quick mode, for learning. No points for the second try beyond a little.
      S.attempts = 1;
      el.classList.add("is-wrong", "bh-shake"); disable(el);
      S.combo = 0; updateHud();
      $("#bh-feedback").innerHTML = '<div class="bh-fb bad"><b>Not quite.</b> ' + S.current.bad + "</div>";
      return;
    }
    resolve(i);
  }

  function resolve(i) {
    S.locked = true; stopTimer();
    var r = S.current, timedOut = i === -1, correct = i === r.bug;
    var elapsed = (Date.now() - S.roundStart) / 1000;
    var gained = 0, mark;
    if (correct && S.attempts === 0) {
      S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
      gained = Math.round((100 + Math.round(S.left * 5)) * multiplier() * (S.hint ? 0.5 : 1));
      mark = S.hint ? "y" : "g";
      S.correct++;
      if (elapsed < 3) award("speedster");
      if (S.combo >= 5) award("combo5");
    } else if (correct) {
      gained = 30; mark = "y"; S.correct += 0; S.combo = 0;
    } else {
      mark = "r"; S.combo = 0;
      if (S.mode === "survival") S.lives--;
    }
    if (correct) { store.found++; award("first_find"); if (store.found >= 100) award("hunter100"); }
    S.score += gained; S.grid.push(mark);
    var seenList = store.seen[r.track] = store.seen[r.track] || [];
    if (seenList.indexOf(r.id) < 0) seenList.push(r.id);
    save();

    var opts = options();
    opts.forEach(disable);
    if (opts[r.bug]) opts[r.bug].classList.add("is-correct");
    if (!correct && i >= 0 && opts[i]) opts[i].classList.add("is-wrong", "bh-shake");

    var title = timedOut ? "Time's up." : correct ? (S.attempts ? "Got it on the second try." : pickPraise()) : "Here's the bug.";
    $("#bh-feedback").innerHTML =
      '<div class="bh-fb ' + (correct ? "good" : "bad") + '">' +
      '<b>' + title + "</b>" + (gained ? ' <span class="bh-gain">+' + fmt(gained) + "</span>" : "") +
      "<p>" + r.good + "</p>" +
      '<p class="bh-fix">' + r.fix + "</p></div>";
    if (gained && !reduceMotion) floatPoints(gained);
    updateHud();

    var over = S.mode === "survival" ? S.lives <= 0 : S.round >= S.total;
    var actions = $("#bh-actions");
    actions.innerHTML = '<button type="button" class="btn btn-primary" id="bh-next">' + (over ? "See results →" : "Next round →") + "</button>";
    var next = $("#bh-next"); next.focus({ preventScroll: true });
    next.addEventListener("click", function () { if (over) finish(); else nextRound(); });
  }

  var PRAISE = ["Found it!", "Sharp eyes!", "Nailed it.", "That's the one.", "Squashed it.", "Exactly right."];
  function pickPraise() { return PRAISE[Math.floor(Math.random() * PRAISE.length)]; }

  function updateHud() {
    var sc = $("#bh-score"); if (sc) { sc.textContent = fmt(S.score) + " pts"; sc.classList.remove("bh-pop"); void sc.offsetWidth; sc.classList.add("bh-pop"); }
    var c = $("#bh-combo");
    if (c) { c.innerHTML = comboHtml(); c.classList.toggle("is-hot", S.combo >= 2); }
    var l = $(".bh-lives"); if (l) { l.innerHTML = livesInner(); l.setAttribute("aria-label", Math.max(0, S.lives) + " lives left"); }
  }

  function floatPoints(n) {
    var sc = $("#bh-score"); if (!sc) return;
    var f = document.createElement("span"); f.className = "bh-float"; f.textContent = "+" + fmt(n);
    sc.parentNode.appendChild(f); setTimeout(function () { f.remove(); }, 1100);
  }

  function award(id) {
    if (store.badges[id]) return;
    store.badges[id] = Date.now(); S && S.newBadges.push(id);
    toast(icon(BADGES[id].icon) + "<span>Badge unlocked: <b>" + esc(BADGES[id].name) + "</b></span>");
  }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "bh-toast"; t.setAttribute("role", "status"); t.innerHTML = msg;
    document.body.appendChild(t); setTimeout(function () { t.classList.add("out"); }, 2400); setTimeout(function () { t.remove(); }, 3000);
  }

  /* ---------- results ---------- */
  function finish() {
    stopTimer();
    var played = S.grid.length;
    if (!played) { renderHome(); return; }
    var acc = S.correct / played;
    var key = S.mode + ":" + S.track;
    var prevBest = store.best[key];
    var isBest = prevBest == null || S.score > prevBest;
    if (isBest) store.best[key] = S.score;

    if (S.mode === "quick" && S.round >= S.total) {
      if (S.track !== "mixed") { store.finished[S.track] = true; if (TRACK_KEYS.every(function (k) { return store.finished[k]; })) award("all_tracks"); }
      if (S.correct === played) award("perfect");
      if (S.correct === played && S.hintsUsed === 0) award("no_hints");
    }
    if (S.mode === "survival") { var cleared = S.correct; if (cleared >= 10) award("survivor10"); if (cleared >= 25) award("survivor25"); }
    if (S.mode === "daily") {
      var today = todayKey(), yesterday = todayKey(-1);
      store.streak.count = store.streak.last === yesterday ? store.streak.count + 1 : store.streak.last === today ? store.streak.count : 1;
      store.streak.last = today;
      store.daily = { date: today, score: S.score, grid: S.grid.join(""), v: 2 };
      if (store.streak.count >= 3) award("daily3");
      if (store.streak.count >= 7) award("daily7");
    }
    save();

    var rank = RANKS.filter(function (r) { return acc >= r.min; }).pop().name;
    var secs = Math.round((Date.now() - S.startedAt) / 1000);
    var time = secs >= 60 ? Math.floor(secs / 60) + "m " + (secs % 60) + "s" : secs + "s";
    var headStat = S.mode === "survival" ? stat(String(S.correct), "rounds survived") : stat(S.correct + "/" + played, "found first try");

    stage.innerHTML =
      '<div class="bh-result">' +
      '<span class="bh-result-ic bh-ti-' + S.track + '">' + trackIcon(S.track) + "</span>" +
      '<span class="bh-kicker">' + MODES[S.mode].label + " · " + trackLabel(S.track) + "</span>" +
      '<div class="bh-rank">' + rank + "</div>" +
      '<div class="bh-big bh-mono" id="bh-big">0</div>' +
      '<div class="bh-muted">points' + (isBest && prevBest != null ? ' · <b class="bh-newbest">New personal best!</b>' : prevBest != null ? " · best " + fmt(prevBest) : "") + "</div>" +
      '<div class="bh-grid" role="img" aria-label="' + S.correct + " of " + played + ' found first try">' + gridHtml(S.grid.join("")) + "</div>" +
      '<div class="bh-stats bh-stats-sm">' + headStat + stat(Math.round(acc * 100) + "%", "accuracy") + stat(S.bestCombo + "x", "best streak") + stat(time, "time") + "</div>" +
      (S.newBadges.length ? '<div class="bh-earned">' + S.newBadges.map(function (id) { return '<span class="bh-badge has"><span class="bh-badge-ic">' + icon(BADGES[id].icon) + "</span><b>" + BADGES[id].name + "</b></span>"; }).join("") + "</div>" : "") +
      '<div class="bh-result-actions">' +
      '<button type="button" class="btn btn-primary" id="bh-share">Share on X</button>' +
      '<button type="button" class="btn btn-ghost" id="bh-copy">Copy result</button>' +
      (S.mode !== "daily" ? '<button type="button" class="btn btn-ghost" id="bh-again">Play again</button>' : "") +
      '<button type="button" class="btn btn-ghost" id="bh-home">All tracks</button>' +
      "</div>" +
      '<div class="bh-cta"><p>Want to go from spotting bugs to building secure things? Our tracks teach this hands-on, from day one.</p><a class="btn btn-primary btn-sm" href="' + esc(TRACKS_URL) + '">Explore the tracks</a></div>' +
      "</div>";

    intoView();
    countUp($("#bh-big"), S.score);
    if (acc === 1 || (isBest && prevBest != null && acc >= 0.6)) confetti();
    var text = resultText();
    $("#bh-share").addEventListener("click", function () { shareX(text); });
    $("#bh-copy").addEventListener("click", function () { copy(text); });
    var again = $("#bh-again"); if (again) again.addEventListener("click", function () { newGame(S.mode, S.track); });
    $("#bh-home").addEventListener("click", renderHome);
  }

  function resultText() {
    var what = S.mode === "daily" ? "Daily Bug Hunt " + todayKey() : "Bug Hunt · " + trackLabel(S.track) + (S.mode === "survival" ? " · Survival" : "");
    return what + "\n" + fmt(S.score) + " pts · " + S.correct + "/" + S.grid.length + " bugs found\n" + gridEmoji(S.grid.join("")) + "\n\nCan you beat me?\n" + SHARE_URL;
  }
  function dailyShareText() {
    return "Daily Bug Hunt " + store.daily.date + "\n" + fmt(store.daily.score) + " pts\n" + gridEmoji(store.daily.grid) + "\n\nCan you beat me?\n" + SHARE_URL;
  }
  function shareX(text) { window.open("https://x.com/intent/post?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer"); }
  function copy(text) {
    var done = function () { toast("Copied. Paste it anywhere."); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) { var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); }

  function countUp(el, to) {
    if (!el) return;
    if (reduceMotion) { el.textContent = fmt(to); return; }
    var start = performance.now(), dur = 900;
    (function step(now) { var p = Math.min(1, (now - start) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(start);
  }
  function confetti() {
    if (reduceMotion) return;
    var colors = ["#2f7dff", "#8fbcff", "#7fe36b", "#ffd84d", "#ff5fa8", "#ffffff"];
    var box = document.createElement("div"); box.className = "bh-confetti"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 90; i++) {
      var c = document.createElement("i");
      c.style.left = Math.random() * 100 + "%"; c.style.background = colors[i % colors.length];
      c.style.animationDelay = Math.random() * 0.4 + "s"; c.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      c.style.setProperty("--dx", (Math.random() * 160 - 80) + "px"); c.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      box.appendChild(c);
    }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 3400);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (!S || !stage.querySelector(".bh-hud") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) { onPick(n - 1); e.preventDefault(); }
    else if (e.key === "Enter" && S.locked) { var nx = $("#bh-next"); if (nx && document.activeElement !== nx) { nx.click(); e.preventDefault(); } }
    else if (e.key === "h" || e.key === "H") useHint();
  });

  // Deep links: /play/bug-hunt/?track=backend or ?mode=daily
  var params = new URLSearchParams(location.search);
  if (params.get("mode") === "daily" && !(store.daily && store.daily.date === todayKey())) newGame("daily");
  else if (BANK[params.get("track")] || params.get("track") === "mixed") newGame(MODES[params.get("mode")] ? params.get("mode") : "quick", params.get("track"));
  else renderHome();
})();
