/* Studio: the homepage "try it yourself" window. Four tracks, each a small
   hands-on lesson that runs entirely in the browser:
     Design    – poster studio with colour pickers and a live WCAG contrast check
     Frontend  – code editor with highlighting, live preview and self-checking challenges
     Backend   – API explorer: requests, server log, status codes, JSON
     Security  – password lab: strength, crack-time estimate, passphrase generator
   Frontend previews render in a sandboxed iframe with no scripts allowed, so
   visitor-written markup can't touch this page, its cookies or its CSRF token.
   Nothing typed here is sent to the server. */
(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ORDER = ["graphic_design", "frontend", "backend", "cybersecurity"];
  var NAMES = { graphic_design: "Graphic Design", frontend: "Frontend", backend: "Backend", cybersecurity: "Cybersecurity" };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function $(root, sel) { return root.querySelector(sel); }
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  var ICON = {
    graphic_design: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
    frontend: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    backend: '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01M10 6.5h4M10 17.5h4"/>',
    cybersecurity: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    laptop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  };
  function icon(name, cls) {
    return '<svg class="st-ic ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICON[name] + "</svg>";
  }

  /* =====================================================================
     DESIGN: poster studio with a live contrast checker
     ===================================================================== */
  function lum(hex) {
    var c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map(function (x) { return x + x; }).join("");
    var v = [0, 2, 4].map(function (i) { var n = parseInt(c.substr(i, 2), 16) / 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  var PALETTES = [
    { bg: "#0d1224", fg: "#ffffff", ac: "#2f7dff" },
    { bg: "#fff4e6", fg: "#2a1a08", ac: "#ff7a1a" },
    { bg: "#06231a", fg: "#eafff5", ac: "#1fae6e" },
    { bg: "#ffe14d", fg: "#141414", ac: "#ff3d6e" },
    { bg: "#140a24", fg: "#f3edff", ac: "#9b7dff" },
    { bg: "#f2f4f8", fg: "#c7ccd6", ac: "#2f7dff" }, // deliberately low contrast: a teaching moment
  ];
  var FONTS = [
    { id: "sans", label: "Sans", css: "Inter, 'Segoe UI', Arial, sans-serif", w: 800 },
    { id: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif", w: 700 },
    { id: "mono", label: "Mono", css: "'JetBrains Mono', Consolas, monospace", w: 700 },
    { id: "display", label: "Display", css: "Impact, 'Arial Black', sans-serif", w: 400 },
  ];
  var LAYOUTS = [{ id: "left", label: "Left" }, { id: "center", label: "Center" }, { id: "bottom", label: "Bottom" }];

  function designPane() {
    var el = h(
      '<div class="st-pane st-design">' +
      '<div class="st-poster-wrap"><div class="st-poster" data-poster>' +
      '<div class="st-poster-shape" data-shape></div><div class="st-poster-grid" data-gridlines hidden></div>' +
      '<div class="st-poster-copy">' +
      '<span class="st-poster-tag" contenteditable="true" spellcheck="false" data-edit>FREE WORKSHOP</span>' +
      '<h3 class="st-poster-h" contenteditable="true" spellcheck="false" data-edit data-headline>Design what you love</h3>' +
      '<p class="st-poster-p" contenteditable="true" spellcheck="false" data-edit>Saturday · 4 PM · Owerri</p>' +
      "</div></div>" +
      '<div class="st-contrast" data-contrast aria-live="polite"></div></div>' +
      '<div class="st-controls">' +
      '<div class="st-group"><span class="st-label">Palette</span><div class="st-swatches">' +
      PALETTES.map(function (p, i) { return '<button type="button" class="st-swatch" data-pal="' + i + '" style="--a:' + p.bg + ";--b:" + p.ac + ";--c:" + p.fg + '" aria-label="Palette ' + (i + 1) + '"></button>'; }).join("") +
      "</div></div>" +
      '<div class="st-group st-colors"><label class="st-color"><input type="color" data-bg value="#0d1224"><span>Background</span></label><label class="st-color"><input type="color" data-fg value="#ffffff"><span>Text</span></label></div>' +
      '<div class="st-group"><span class="st-label">Font</span><div class="st-seg">' + FONTS.map(function (f) { return '<button type="button" data-font="' + f.id + '" style="font-family:' + f.css.replace(/"/g, "'") + '">' + f.label + "</button>"; }).join("") + "</div></div>" +
      '<div class="st-group"><span class="st-label">Layout</span><div class="st-seg">' + LAYOUTS.map(function (l) { return '<button type="button" data-layout="' + l.id + '">' + l.label + "</button>"; }).join("") + "</div></div>" +
      '<div class="st-group"><span class="st-label">Headline size <output data-size-out>34</output></span><input type="range" min="22" max="52" value="34" data-size></div>' +
      '<div class="st-row"><button type="button" class="st-btn" data-gridbtn aria-pressed="false">' + icon("grid") + "Grid</button>" +
      '<button type="button" class="st-btn st-btn-primary" data-surprise>' + icon("shuffle") + "Surprise</button></div>" +
      "</div></div>"
    );
    var s = { bg: PALETTES[0].bg, fg: PALETTES[0].fg, ac: PALETTES[0].ac, font: "sans", layout: "left", size: 34, grid: false };
    var poster = $(el, "[data-poster]"), shape = $(el, "[data-shape]"), head = $(el, "[data-headline]");
    function apply() {
      poster.style.background = s.bg; poster.style.color = s.fg; shape.style.background = s.ac;
      var f = FONTS.filter(function (x) { return x.id === s.font; })[0];
      head.style.fontFamily = f.css; head.style.fontWeight = f.w; head.style.fontSize = s.size + "px";
      poster.setAttribute("data-layout", s.layout);
      $(el, "[data-bg]").value = s.bg; $(el, "[data-fg]").value = s.fg;
      $$(el, "[data-font]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.font === s.font); });
      $$(el, "[data-layout]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.layout === s.layout); });
      $$(el, "[data-pal]").forEach(function (b) { var p = PALETTES[b.dataset.pal]; b.setAttribute("aria-pressed", p.bg === s.bg && p.fg === s.fg); });
      $(el, "[data-size-out]").textContent = s.size;
      $(el, "[data-gridlines]").hidden = !s.grid; $(el, "[data-gridbtn]").setAttribute("aria-pressed", s.grid);
      var r = contrast(s.bg, s.fg), big = r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA Large" : "Fail";
      var ok = r >= 4.5;
      $(el, "[data-contrast]").className = "st-contrast " + (ok ? "is-ok" : r >= 3 ? "is-warn" : "is-bad");
      $(el, "[data-contrast]").innerHTML = '<b>' + r.toFixed(1) + ":1</b> contrast · " + big +
        '<span>' + (ok ? "Readable for almost everyone." : r >= 3 ? "Only OK for big headlines. Body text needs 4.5:1." : "Too faint. Many people can't read this.") + "</span>";
    }
    $$(el, "[data-pal]").forEach(function (b) { b.addEventListener("click", function () { var p = PALETTES[b.dataset.pal]; s.bg = p.bg; s.fg = p.fg; s.ac = p.ac; apply(); }); });
    $(el, "[data-bg]").addEventListener("input", function (e) { s.bg = e.target.value; apply(); });
    $(el, "[data-fg]").addEventListener("input", function (e) { s.fg = e.target.value; apply(); });
    $$(el, "[data-font]").forEach(function (b) { b.addEventListener("click", function () { s.font = b.dataset.font; apply(); }); });
    $$(el, "[data-layout]").forEach(function (b) { b.addEventListener("click", function () { s.layout = b.dataset.layout; apply(); }); });
    $(el, "[data-size]").addEventListener("input", function (e) { s.size = +e.target.value; apply(); });
    $(el, "[data-gridbtn]").addEventListener("click", function () { s.grid = !s.grid; apply(); });
    function surprise() {
      var p = PALETTES[Math.floor(Math.random() * 5)];
      s.bg = p.bg; s.fg = p.fg; s.ac = p.ac;
      s.font = FONTS[Math.floor(Math.random() * FONTS.length)].id;
      s.layout = LAYOUTS[Math.floor(Math.random() * LAYOUTS.length)].id;
      s.size = 26 + Math.floor(Math.random() * 20); $(el, "[data-size]").value = s.size;
      apply();
    }
    $(el, "[data-surprise]").addEventListener("click", surprise);
    $$(el, "[data-edit]").forEach(function (t) {
      t.addEventListener("keydown", function (e) { if (e.key === "Enter") e.preventDefault(); });
      t.addEventListener("paste", function (e) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); });
    });
    apply();
    return { el: el, hint: "Tap the text to edit it. Try the low-contrast palette and watch the check fail.", demo: surprise };
  }

  /* =====================================================================
     FRONTEND: highlighted editor, live preview, self-checking challenges
     ===================================================================== */
  var FE_START =
    '<div class="card">\n' +
    "  <h1>Hello, I'm Ada</h1>\n" +
    "  <p>I'm learning to build websites.</p>\n" +
    "  <button>Say hi</button>\n" +
    "</div>\n\n" +
    "<style>\n" +
    "  .card { font-family: sans-serif; padding: 24px; }\n" +
    "  h1 { color: #1f5fe0; }\n" +
    "  button { background: #1f5fe0; color: white;\n" +
    "    border: 0; padding: 10px 18px; border-radius: 6px; }\n" +
    "</style>";

  var FE_CHALLENGES = [
    { text: "Put your own name in the heading", test: function (c) { var m = c.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i); return !!m && m[1].trim().length > 0 && !/\bAda\b/.test(m[1]); } },
    { text: "Give the heading a new colour", test: function (c) { var m = c.match(/h1\s*\{[^}]*color\s*:\s*([^;}\n]+)/i); return !!m && m[1].trim().toLowerCase() !== "#1f5fe0"; } },
    { text: "Make the button fully round", test: function (c) { var m = c.match(/button\s*\{[^}]*border-radius\s*:\s*([\d.]+)\s*(px|%|rem|em)?/i); if (!m) return false; var n = parseFloat(m[1]), u = (m[2] || "px").toLowerCase(); return u === "%" ? n >= 30 : u === "px" ? n >= 20 : n >= 1.25; } },
    { text: "Add a link with <a href=\"…\">", test: function (c) { return /<a\s[^>]*href\s*=\s*["'][^"']+["'][^>]*>/i.test(c); } },
  ];

  function hlHtml(src) {
    var re = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w-]*|\/?>)|(\s[a-zA-Z-]+)(?==)|("[^"\n]*"|'[^'\n]*')|(#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|%|rem|em|s)?\b)|([a-z-]+)(?=\s*:[^:])/g;
    var out = "", last = 0, m, inStyle = false;
    while ((m = re.exec(src))) {
      var before = src.slice(last, m.index);
      out += esc(before);
      var t = m[0], cls;
      if (m[1]) cls = "c"; else if (m[2]) cls = "t"; else if (m[3]) cls = "a"; else if (m[4]) cls = "s"; else if (m[5]) cls = "n"; else if (m[6]) cls = "n"; else if (m[7]) cls = "p";
      if (m[2]) inStyle = /^<style/i.test(t) ? true : /^<\/style/i.test(t) ? false : inStyle;
      if (cls === "p" && !inStyle) cls = null;
      if (cls === "s" && !/=\s*$/.test(src.slice(Math.max(0, m.index - 2), m.index))) cls = /^["']/.test(t) && !inStyle ? null : cls;
      out += cls ? '<span class="hl-' + cls + '">' + esc(t) + "</span>" : esc(t);
      last = m.index + t.length;
    }
    return out + esc(src.slice(last)) + "\n";
  }

  function frontendPane() {
    var el = h(
      '<div class="st-pane st-fe">' +
      '<div class="st-fe-split">' +
      '<div class="st-editor"><div class="st-editor-head"><span>index.html</span><button type="button" class="st-mini" data-reset>' + icon("reset") + "Reset</button></div>" +
      '<div class="st-editor-body"><pre class="st-gutter" aria-hidden="true" data-gutter></pre>' +
      '<div class="st-code"><pre class="st-hl" aria-hidden="true" data-hl></pre><textarea data-input spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="HTML and CSS editor"></textarea></div></div></div>' +
      '<div class="st-browser"><div class="st-url"><span class="st-url-dots"><i></i><i></i><i></i></span><span class="st-url-bar">' + icon("lock") + "my-first-site.dev</span></div>" +
      '<iframe sandbox="" title="Live preview of your code" data-out></iframe></div>' +
      "</div>" +
      '<div class="st-challenges"><div class="st-ch-head"><b>Challenges</b><span data-ch-count></span><span class="st-ch-bar"><span data-ch-bar></span></span></div>' +
      '<ul data-ch-list>' + FE_CHALLENGES.map(function (c, i) { return '<li data-ch="' + i + '"><span class="st-tick">' + icon("check") + "</span>" + esc(c.text) + "</li>"; }).join("") + "</ul>" +
      '<p class="st-ch-done" data-ch-done hidden>' + icon("spark") + "All done. You just wrote real HTML and CSS.</p></div>" +
      "</div>"
    );
    var input = $(el, "[data-input]"), hl = $(el, "[data-hl]"), gutter = $(el, "[data-gutter]"), out = $(el, "[data-out]");
    var renderT = null, typing = 0, done = {};
    function paint() {
      hl.innerHTML = hlHtml(input.value);
      var n = input.value.split("\n").length, g = "";
      for (var i = 1; i <= n; i++) g += i + "\n";
      gutter.textContent = g;
      sync();
    }
    function sync() { hl.scrollTop = input.scrollTop; hl.scrollLeft = input.scrollLeft; gutter.scrollTop = input.scrollTop; }
    function render() {
      out.srcdoc = "<!doctype html><html><head><meta charset='utf-8'><style>body{margin:0;padding:18px;color:#0d1224;font-family:system-ui,sans-serif}</style></head><body>" + input.value + "</body></html>";
      var count = 0;
      FE_CHALLENGES.forEach(function (c, i) {
        var ok = c.test(input.value), li = $(el, '[data-ch="' + i + '"]');
        if (ok) count++;
        if (ok && !done[i] && !reduced) { li.classList.remove("just"); void li.offsetWidth; li.classList.add("just"); }
        done[i] = ok; li.classList.toggle("is-done", ok);
      });
      $(el, "[data-ch-count]").textContent = count + "/" + FE_CHALLENGES.length;
      $(el, "[data-ch-bar]").style.width = (count / FE_CHALLENGES.length) * 100 + "%";
      $(el, "[data-ch-done]").hidden = count !== FE_CHALLENGES.length;
    }
    function schedule() { clearTimeout(renderT); renderT = setTimeout(render, 160); }
    input.addEventListener("input", function () { typing++; paint(); schedule(); });
    input.addEventListener("scroll", sync);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); document.execCommand("insertText", false, "  "); }
    });
    $(el, "[data-reset]").addEventListener("click", function () { typing++; input.value = FE_START; paint(); render(); });
    function typeIn(text) {
      var my = ++typing;
      if (reduced) { input.value = text; paint(); render(); return; }
      var i = 0; input.value = "";
      (function step() {
        if (my !== typing) return;
        i = Math.min(text.length, i + 3);
        input.value = text.slice(0, i); paint();
        if (i % 30 < 3) render();
        if (i < text.length) setTimeout(step, 14); else render();
      })();
    }
    input.value = FE_START; paint(); render();
    return {
      el: el, hint: "Edit the code. The preview updates as you type.",
      demo: function () { typeIn(FE_START); },
      stop: function () { typing++; },
    };
  }

  /* =====================================================================
     BACKEND: API explorer with request flow, server log and status codes
     ===================================================================== */
  var COURSES = [
    { slug: "frontend", name: "Frontend Development", weeks: 8 },
    { slug: "backend", name: "Backend Development", weeks: 8 },
    { slug: "cybersecurity", name: "Cybersecurity", weeks: 8 },
    { slug: "graphic_design", name: "Graphic Design", weeks: 8 },
  ];
  var ENDPOINTS = [
    { id: "list", m: "GET", path: "/api/courses", label: "List courses" },
    { id: "one", m: "GET", path: "/api/courses/backend", label: "One course" },
    { id: "missing", m: "GET", path: "/api/courses/blockchain", label: "Missing course" },
    { id: "enroll", m: "POST", path: "/api/enroll", label: "Enroll", body: true },
    { id: "admin", m: "GET", path: "/api/admin/stats", label: "Admin only", auth: true },
  ];
  var STATUS = {
    200: ["OK", "The request worked and the data is in the response."],
    201: ["Created", "The server made something new: here, your enrollment."],
    400: ["Bad Request", "The data sent was wrong or incomplete, so the server refused it."],
    401: ["Unauthorized", "You must prove who you are (log in) before this works."],
    404: ["Not Found", "Nothing exists at that address."],
  };

  function hlJson(obj) {
    return esc(JSON.stringify(obj, null, 2))
      .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="hl-a">$1</span>$2')
      .replace(/:\s(&quot;.*?&quot;)/g, ': <span class="hl-s">$1</span>')
      .replace(/:\s(-?\d+(?:\.\d+)?)/g, ': <span class="hl-n">$1</span>')
      .replace(/:\s(true|false|null)/g, ': <span class="hl-t">$1</span>');
  }

  function backendPane() {
    var el = h(
      '<div class="st-pane st-be">' +
      '<div class="st-endpoints" role="group" aria-label="Choose a request">' +
      ENDPOINTS.map(function (e) { return '<button type="button" class="st-ep" data-ep="' + e.id + '"><span class="st-m st-m-' + e.m.toLowerCase() + '">' + e.m + "</span><code>" + e.path + "</code></button>"; }).join("") +
      "</div>" +
      '<div class="st-req-extra" data-extra></div>' +
      '<div class="st-flow" aria-hidden="true"><div class="st-node" data-n="client">' + icon("laptop") + "<span>Browser</span></div>" +
      '<div class="st-wire" data-w1><i></i></div><div class="st-node" data-n="server">' + icon("backend") + "<span>Server</span></div>" +
      '<div class="st-wire" data-w2><i></i></div><div class="st-node" data-n="db">' + icon("db") + "<span>Database</span></div></div>" +
      '<div class="st-be-split"><div class="st-log" data-log aria-label="Server log"></div>' +
      '<div class="st-resp" data-resp aria-live="polite"><div class="st-resp-empty">Pick a request above and send it.</div></div></div>' +
      "</div>"
    );
    var cur = "list", run = 0;
    var body = '{\n  "name": "Ada",\n  "email": "ada@example.com",\n  "course": "backend"\n}';
    var token = false;

    function renderExtra() {
      var ep = ENDPOINTS.filter(function (e) { return e.id === cur; })[0], x = $(el, "[data-extra]");
      $$(el, "[data-ep]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.ep === cur); });
      var html = '<div class="st-req-line"><span class="st-m st-m-' + ep.m.toLowerCase() + '">' + ep.m + "</span><code>" + ep.path + "</code>" +
        '<button type="button" class="st-btn st-btn-primary st-send" data-send>' + icon("send") + "Send</button></div>";
      if (ep.body) html += '<label class="st-body-label">Request body (JSON). Try deleting the email.</label><textarea class="st-body" data-body spellcheck="false" rows="5">' + esc(body) + "</textarea>";
      if (ep.auth) html += '<label class="st-check"><input type="checkbox" data-token' + (token ? " checked" : "") + "> Send a login token with the request</label>";
      x.innerHTML = html;
      $(x, "[data-send]").addEventListener("click", send);
      var b = $(x, "[data-body]"); if (b) b.addEventListener("input", function () { body = b.value; });
      var t = $(x, "[data-token]"); if (t) t.addEventListener("change", function () { token = t.checked; });
    }

    function respond(ep) {
      if (ep.id === "list") return { status: 200, db: "SELECT * FROM courses;", data: { count: COURSES.length, results: COURSES } };
      if (ep.id === "one") return { status: 200, db: "SELECT * FROM courses WHERE slug = 'backend';", data: COURSES[1] };
      if (ep.id === "missing") return { status: 404, db: "SELECT * FROM courses WHERE slug = 'blockchain';", data: { error: "Course not found" } };
      if (ep.id === "admin") {
        if (!token) return { status: 401, db: null, data: { error: "Login required" } };
        return { status: 200, db: "SELECT COUNT(*) FROM enrollments;", data: { students: 1240, courses: 4, next_cohort: "2027-02-01" }, note: "Sample numbers." };
      }
      var parsed;
      try { parsed = JSON.parse(body); } catch (e) { return { status: 400, db: null, data: { error: "Body is not valid JSON", detail: String(e.message) } }; }
      var errs = {};
      if (!parsed || typeof parsed !== "object") return { status: 400, db: null, data: { error: "Body must be a JSON object" } };
      if (!parsed.name || !String(parsed.name).trim()) errs.name = "This field is required.";
      if (!parsed.email) errs.email = "This field is required.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(parsed.email))) errs.email = "Enter a valid email address.";
      if (!COURSES.some(function (c) { return c.slug === parsed.course; })) errs.course = "Choose one of: frontend, backend, cybersecurity, graphic_design.";
      if (Object.keys(errs).length) return { status: 400, db: null, data: { errors: errs } };
      return { status: 201, db: "INSERT INTO enrollments (name, email, course) VALUES (%s, %s, %s);", data: { id: 1001 + Math.floor(Math.random() * 900), name: String(parsed.name), course: parsed.course, status: "pending_payment" } };
    }

    function send() {
      var my = ++run, ep = ENDPOINTS.filter(function (e) { return e.id === cur; })[0], r = respond(ep);
      var log = $(el, "[data-log]"), resp = $(el, "[data-resp]");
      log.innerHTML = ""; resp.innerHTML = '<div class="st-resp-empty">Waiting for the server…</div>';
      $$(el, ".st-node, .st-wire").forEach(function (n) { n.classList.remove("on", "go", "back"); });
      var ms = 18 + Math.floor(Math.random() * 40);
      var lines = [
        ["in", "→ " + ep.m + " " + ep.path + (ep.auth ? (token ? "  (token: eyJhbGci…)" : "  (no token)") : "")],
      ];
      if (ep.auth) lines.push(token ? ["ok", "✓ token valid, user is an admin"] : ["err", "✗ no token: stop here"]);
      if (ep.body) lines.push(r.status === 400 ? ["err", "✗ validation failed"] : ["ok", "✓ body is valid"]);
      if (r.db) lines.push(["db", r.db]);
      lines.push([r.status < 400 ? "ok" : "err", "← " + r.status + " " + STATUS[r.status][0] + " in " + ms + "ms"]);
      var step = reduced ? 0 : 280, i = 0;
      $(el, '[data-n="client"]').classList.add("on");
      var w1 = $(el, "[data-w1]"), w2 = $(el, "[data-w2]");
      if (!reduced) w1.classList.add("go");
      (function next() {
        if (my !== run) return;
        if (i < lines.length) {
          var L = lines[i++];
          log.appendChild(h('<div class="st-log-line st-log-' + L[0] + '">' + esc(L[1]) + "</div>"));
          if (i === 1) $(el, '[data-n="server"]').classList.add("on");
          if (L[0] === "db") { $(el, '[data-n="db"]').classList.add("on"); if (!reduced) w2.classList.add("go"); }
          setTimeout(next, step);
          return;
        }
        if (!reduced) { w1.classList.remove("go"); w1.classList.add("back"); }
        var st = STATUS[r.status];
        resp.innerHTML =
          '<div class="st-status st-s' + String(r.status)[0] + '"><b>' + r.status + " " + st[0] + "</b><span>" + st[1] + "</span></div>" +
          '<pre class="st-json">' + hlJson(r.data) + "</pre>" + (r.note ? '<p class="st-note">' + esc(r.note) + "</p>" : "");
      })();
    }

    $$(el, "[data-ep]").forEach(function (b) { b.addEventListener("click", function () { cur = b.dataset.ep; renderExtra(); send(); }); });
    renderExtra();
    var demoIdx = 0, demoOrder = ["list", "enroll", "missing", "admin"];
    return {
      el: el, hint: "Send requests and watch what the server does. Try Enroll without an email.",
      demo: function () { cur = demoOrder[demoIdx++ % demoOrder.length]; renderExtra(); send(); },
      stop: function () { run++; },
    };
  }

  /* =====================================================================
     SECURITY: password lab
     ===================================================================== */
  var COMMON = ["123456", "password", "123456789", "12345678", "12345", "qwerty", "abc123", "111111", "iloveyou", "admin", "letmein", "welcome", "monkey", "dragon", "000000", "1234567", "football", "121212", "qwerty123", "1234", "passw0rd", "password1", "password123", "sunshine", "princess", "baseball", "superman", "trustno1", "naija", "nigeria", "jesus", "blessing", "god", "love", "chelsea", "arsenal", "manutd", "mummy", "daddy"];
  var WORDS = ["river", "mango", "rocket", "pepper", "violet", "harbor", "candle", "jungle", "orbit", "falcon", "velvet", "comet", "pebble", "lantern", "meadow", "cactus", "puzzle", "breeze", "copper", "maple", "ember", "glacier", "tundra", "nectar", "quartz", "safari", "tango", "walrus", "yonder", "zephyr", "anchor", "bamboo", "cobalt", "dynamo", "fable", "garnet", "hazel", "igloo", "jasper", "kettle", "lemon", "marble", "nimbus", "oasis", "parrot", "quiver", "radish", "saffron", "timber", "umbrella", "vortex", "willow", "yogurt", "zebra", "plantain", "harmattan", "suya", "okra", "tiger", "cobra"];
  var SEQS = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

  function analyse(pw) {
    var res = { score: 0, bits: 0, seconds: 0, notes: [], checks: {} };
    if (!pw) return res;
    var lower = pw.toLowerCase(), base = lower.replace(/[^a-z]/g, "");
    var deleet = lower.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/@/g, "a").replace(/\$/g, "s");
    var pool = 0;
    if (/[a-z]/.test(pw)) pool += 26; if (/[A-Z]/.test(pw)) pool += 26; if (/\d/.test(pw)) pool += 10; if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
    var bits = pw.length * Math.log2(Math.max(pool, 1));
    var isCommon = COMMON.indexOf(lower) >= 0 || COMMON.indexOf(deleet) >= 0 || COMMON.indexOf(lower.replace(/\d+$/, "")) >= 0 && lower.replace(/\d+$/, "").length > 0;
    var words = pw.split(/[\s\-_.]+/).filter(Boolean);
    // Dictionary words aren't random letters: assume the attacker guesses
    // from ~20,000 common words, about 14 bits per word.
    var allWords = words.length >= 2 && words.every(function (w) { return /^[a-zA-Z]{2,}$/.test(w); });
    if (allWords) bits = Math.min(bits, words.length * 14);
    var hasCommonWord = COMMON.some(function (w) { return w.length >= 4 && isNaN(w) && deleet.indexOf(w) >= 0; });
    if (hasCommonWord) {
      // Attackers try "word + a few extras" early: count the word as one
      // ~14-bit guess plus whatever surrounds it.
      var w = COMMON.filter(function (x) { return x.length >= 4 && isNaN(x) && deleet.indexOf(x) >= 0; }).sort(function (x, y) { return y.length - x.length; })[0];
      bits = Math.min(bits, 14 + Math.max(0, pw.length - w.length) * Math.log2(Math.max(pool, 1)));
      res.notes.push("Contains a very common word.");
    }
    var unique = {}; pw.split("").forEach(function (c) { unique[c] = 1; });
    if (Object.keys(unique).length <= 2) { bits = Math.min(bits, 10); res.notes.push("Uses almost the same character throughout."); }
    else if (/(.)\1{2,}/.test(pw)) { bits -= 10; res.notes.push("Repeats the same character."); }
    var seq = false;
    SEQS.forEach(function (s) { for (var i = 0; i + 4 <= s.length; i++) if (lower.indexOf(s.substr(i, 4)) >= 0 || lower.indexOf(s.substr(i, 4).split("").reverse().join("")) >= 0) seq = true; });
    if (seq) { bits -= 12; res.notes.push("Uses a sequence like abcd, 1234 or qwerty."); }
    if (/(19|20)\d\d/.test(pw)) { bits -= 6; res.notes.push("Contains a year, which attackers try early."); }
    if (/^\d+$/.test(pw)) res.notes.push("Only numbers, like a phone number or date.");
    if (isCommon) { bits = Math.min(bits, 8); res.notes.unshift("It's on the lists attackers try first."); }
    bits = Math.max(0, bits);
    res.bits = bits;
    res.seconds = Math.pow(2, bits - 1) / 1e10;
    res.score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
    res.checks = {
      length: pw.length >= 12,
      mix: [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9\s]/].filter(function (r) { return r.test(pw); }).length >= 3 || (allWords && words.length >= 4),
      notCommon: !isCommon && !hasCommonWord,
      noPattern: !seq && !/(.)\1{2,}/.test(pw),
    };
    return res;
  }

  function human(sec) {
    if (sec < 1) return "Instantly";
    var units = [["second", 60], ["minute", 60], ["hour", 24], ["day", 365], ["year", 100], ["century", 1e9]];
    var v = sec, i = 0;
    while (i < units.length - 1 && v >= units[i][1]) { v /= units[i][1]; i++; }
    if (i === units.length - 1 && v >= 1.4e8) return "Longer than the universe has existed";
    var n = v < 10 ? Math.round(v * 10) / 10 : Math.round(v);
    var name = units[i][0];
    if (n !== 1) name = name === "century" ? "centuries" : name + "s";
    return (n >= 1000 ? Math.round(n).toLocaleString("en-US") : n) + " " + name;
  }

  function securityPane() {
    var el = h(
      '<div class="st-pane st-sec">' +
      '<label class="st-label" for="st-pw">Type a password to test</label>' +
      '<div class="st-pw-row"><input id="st-pw" class="st-pw" data-pw type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. password123">' +
      '<button type="button" class="st-btn" data-gen title="Make a random, strong passphrase for me">' + icon("shuffle") + "Generate one</button></div>" +
      '<div class="st-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="st-sec-split"><div class="st-verdict" aria-live="polite"><span class="st-label">Time to crack</span><b data-time>…</b><span class="st-bits" data-bits></span>' +
      '<ul class="st-checks" data-checks></ul></div>' +
      '<div class="st-term" aria-hidden="true"><div class="st-term-head"><i></i><i></i><i></i><span>attacker.sh</span></div><div class="st-term-body" data-term></div></div></div>' +
      '<p class="st-fine">' + icon("lock") + "Nothing you type leaves your browser. Estimate assumes an offline attack at 10 billion guesses a second.</p>" +
      "</div>"
    );
    var input = $(el, "[data-pw]"), term = $(el, "[data-term]"), tTimer = null, typing = 0, byUser = false;
    var CHECKS = [["length", "12 or more characters"], ["mix", "Mix of letters, numbers, symbols (or 4+ words)"], ["notCommon", "Not a common password or word"], ["noPattern", "No sequences like 1234 or aaa"]];
    var COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981"];
    function update() {
      var pw = input.value, a = analyse(pw);
      $$(el, ".st-meter i").forEach(function (b, i) { b.style.background = pw && i <= a.score ? COLORS[a.score] : ""; });
      $(el, "[data-time]").textContent = pw ? human(a.seconds) : "…";
      $(el, "[data-time]").style.color = pw ? COLORS[a.score] : "";
      $(el, "[data-bits]").textContent = pw ? "≈ " + Math.round(a.bits) + " bits of strength" + (a.notes[0] ? " · " + a.notes[0] : "") : "";
      $(el, "[data-checks]").innerHTML = CHECKS.map(function (c) { var ok = pw && a.checks[c[0]]; return '<li class="' + (ok ? "ok" : "") + '"><span class="st-tick">' + icon("check") + "</span>" + c[1] + "</li>"; }).join("");
      attack(pw, a);
    }
    function attack(pw, a) {
      clearInterval(tTimer);
      if (!pw) { term.innerHTML = '<div class="st-term-l">waiting for a target…</div>'; return; }
      var guesses = COMMON.slice(0, 14), n = 0, cracked = a.seconds < 1;
      term.innerHTML = "";
      function line(t, cls) { term.appendChild(h('<div class="st-term-l ' + (cls || "") + '">' + esc(t) + "</div>")); while (term.children.length > 6) term.removeChild(term.firstChild); }
      line("$ crack --wordlist leaked.txt");
      if (reduced) { line(cracked ? "FOUND: " + pw : "not in wordlist, switching to brute force…", cracked ? "hit" : "miss"); return; }
      tTimer = setInterval(function () {
        if (n < 6) { line("trying " + guesses[(n * 3 + pw.length) % guesses.length] + " …", "dim"); n++; return; }
        clearInterval(tTimer);
        line(cracked ? "FOUND: " + pw : "not in wordlist. Brute force needs ~" + human(a.seconds).toLowerCase(), cracked ? "hit" : "miss");
      }, 160);
    }
    function typeIn(text) {
      var my = ++typing;
      if (reduced) { input.value = text; update(); return; }
      var i = 0; input.value = "";
      (function step() { if (my !== typing) return; i++; input.value = text.slice(0, i); update(); if (i < text.length) setTimeout(step, 90); })();
    }
    function passphrase() {
      var pick = function () { var b = new Uint32Array(1); (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(b) : (b[0] = Math.random() * 4e9); return WORDS[b[0] % WORDS.length]; };
      var out = [];
      while (out.length < 5) { var w = pick(); if (out.indexOf(w) === -1) out.push(w); }
      return out.join("-");
    }
    input.addEventListener("input", function () { typing++; byUser = true; update(); });
    $(el, "[data-gen]").addEventListener("click", function () { byUser = true; typeIn(passphrase()); });
    update();
    var demos = ["password123", "Tunde2004", "harmattan-okra-velvet-comet-pebble"], di = 0;
    return {
      el: el, hint: "Type any password to test it, or press Generate one for a strong passphrase.",
      demo: function () { byUser = false; typeIn(demos[di++ % demos.length]); },
      // Clear text the auto-tour typed, so a visitor who opens the tab starts empty.
      fresh: function () { if (!byUser) { typing++; clearInterval(tTimer); input.value = ""; update(); } },
      stop: function () { typing++; clearInterval(tTimer); },
    };
  }

  /* =====================================================================
     Shell: tabs, auto-tour, footer links
     ===================================================================== */
  var BUILDERS = { graphic_design: designPane, frontend: frontendPane, backend: backendPane, cybersecurity: securityPane };

  function init(root) {
    var tabs = $$(root, "[data-track-tab]"), body = $(root, "[data-track-panel]"), foot = $(root, "[data-track-footer]"), link = $(root, "[data-studio-link]");
    if (!tabs.length || !body) return;
    body.innerHTML = "";
    var requested = root.getAttribute("data-initial-tab");
    var current = ORDER.indexOf(requested) >= 0 ? requested : "graphic_design";
    var touring = ORDER.indexOf(requested) < 0 && !reduced, paused = false, tourTimer = null, panes = {};
    var uid = "st" + Math.floor(Math.random() * 1e6);
    body.id = uid + "-panel";

    tabs.forEach(function (t) {
      var id = t.dataset.trackTab;
      t.id = uid + "-tab-" + id; t.setAttribute("aria-controls", body.id);
      t.innerHTML = icon(id) + "<span>" + t.textContent + "</span>" + '<span class="st-tab-progress" aria-hidden="true"></span>';
      t.classList.add("st-t-" + id);
    });

    function pane(id) {
      if (!panes[id]) { panes[id] = BUILDERS[id](); panes[id].el.hidden = true; body.appendChild(panes[id].el); }
      return panes[id];
    }

    function select(id, user, runDemo) {
      if (user) stopTour();
      if (panes[current] && panes[current].stop && current !== id) panes[current].stop();
      current = id;
      tabs.forEach(function (t) {
        var on = t.dataset.trackTab === id;
        t.classList.toggle("active", on); t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
        if (on) body.setAttribute("aria-labelledby", t.id);
      });
      var p = pane(id);
      Object.keys(panes).forEach(function (k) { panes[k].el.hidden = k !== id; });
      root.setAttribute("data-track", id);
      foot.textContent = touring ? "Touring the tracks · tap anything to take over" : p.hint;
      if (link) {
        var url = root.getAttribute("data-url-" + id);
        if (url) { link.href = url; link.innerHTML = "Explore " + NAMES[id] + ' <span aria-hidden="true">&rarr;</span>'; }
      }
      if (runDemo && p.demo) p.demo();
      else if (user && p.fresh) p.fresh();
      restartProgress();
    }

    var elapsed = 0, TOUR_MS = 9000;
    function restartProgress() {
      elapsed = 0;
      tabs.forEach(function (t) { t.classList.toggle("is-touring", touring && t.dataset.trackTab === current); t.style.setProperty("--tour", 0); });
    }

    function stopTour() {
      if (!touring) return;
      touring = false; clearInterval(tourTimer);
      tabs.forEach(function (t) { t.classList.remove("is-touring"); });
      foot.textContent = pane(current).hint;
    }

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t.dataset.trackTab, true, false); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? tabs[(i + 1) % tabs.length] : e.key === "ArrowLeft" ? tabs[(i - 1 + tabs.length) % tabs.length] : e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : null;
        if (n) { e.preventDefault(); select(n.dataset.trackTab, true, false); n.focus(); }
      });
    });
    body.addEventListener("pointerdown", stopTour);
    body.addEventListener("keydown", stopTour);
    body.addEventListener("input", stopTour);
    root.addEventListener("mouseenter", function () { paused = true; root.classList.add("is-paused"); });
    root.addEventListener("mouseleave", function () { paused = false; root.classList.remove("is-paused"); });

    select(current, false, touring);
    if (touring) {
      tourTimer = setInterval(function () {
        if (paused || document.hidden) return;
        elapsed += 100;
        var active = tabs.filter(function (t) { return t.dataset.trackTab === current; })[0];
        if (active) active.style.setProperty("--tour", Math.min(1, elapsed / TOUR_MS));
        if (elapsed >= TOUR_MS) select(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length], false, true);
      }, 100);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$(document, "[data-track-playground]").forEach(init);
  });
})();
