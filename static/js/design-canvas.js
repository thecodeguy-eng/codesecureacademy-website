// Design canvas for Graphic Design tutorials: a small visual editor
// (select, drag with snapping guides, style panel, layers, add elements,
// live contrast check, PNG export). No code is shown to the learner.
//
// The starting design is the lesson's own example markup (seeded by our
// migrations, so trusted content). It is rendered inside a shadow root so
// its CSS can't leak into the page. Learner input only ever changes inline
// style values and textContent; nothing they type is parsed as HTML.
(function () {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";
  var FONTS = [
    ["Sans", "system-ui, -apple-system, 'Segoe UI', sans-serif"],
    ["Serif", "Georgia, 'Times New Roman', serif"],
    ["Rounded", "'Trebuchet MS', 'Segoe UI', sans-serif"],
    ["Display", "Impact, 'Arial Black', sans-serif"],
    ["Mono", "ui-monospace, Consolas, monospace"],
  ];
  var TAG_NAMES = { h1: "Headline", h2: "Heading", h3: "Heading", h4: "Label", p: "Text", a: "Button", button: "Button", span: "Text", article: "Card", img: "Image" };
  var ADDABLE = {
    heading: { label: "Heading", html: '<h2 style="margin:0;font-size:28px;color:#0d1224">Your headline</h2>' },
    text: { label: "Text", html: '<p style="margin:0;max-width:240px;color:#444;line-height:1.5">Write something here</p>' },
    button: { label: "Button", html: '<a style="display:inline-block;padding:10px 18px;border-radius:10px;background:#1f5fe0;color:#fff;font-weight:600;text-decoration:none">Button</a>' },
    shape: { label: "Shape", html: '<div style="width:120px;height:80px;border-radius:12px;background:#c3d9ff"></div>' },
    circle: { label: "Circle", html: '<div style="width:80px;height:80px;border-radius:50%;background:#f97316"></div>' },
  };
  var ICON = {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    thirds: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    left: '<path d="M4 6h16M4 12h10M4 18h14"/>',
    center: '<path d="M4 6h16M7 12h10M5 18h14"/>',
    right: '<path d="M4 6h16M10 12h10M6 18h14"/>',
    heading: '<path d="M6 4v16M18 4v16M6 12h12"/>',
    text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    button: '<rect x="3" y="7" width="18" height="10" rx="5"/>',
    shape: '<rect x="4" y="5" width="16" height="14" rx="3"/>',
    circle: '<circle cx="12" cy="12" r="8"/>',
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + "</svg>"; }

  /* ---------- colour helpers ---------- */
  function parseRGB(s) {
    var m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/.exec(s || "");
    if (!m) return null;
    var a = m[4] === undefined ? 1 : m[4].indexOf("%") > -1 ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a: a };
  }
  function hex(c) { return "#" + [c.r, c.g, c.b].map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function lum(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function blend(top, under) {
    var a = top.a;
    return { r: top.r * a + under.r * (1 - a), g: top.g * a + under.g * (1 - a), b: top.b * a + under.b * (1 - a), a: 1 };
  }

  function prettify(s) { s = s.replace(/^--/, "").replace(/[-_]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); }

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val);
    } catch (e) { /* private mode */ }
    return null;
  }

  /* ================================================================== */
  function init(box) {
    var srcEl = box.querySelector("script[type=\"application/json\"]");
    if (!srcEl) return;
    var source;
    try { source = JSON.parse(srcEl.textContent); } catch (e) { return; }

    var lessonId = box.getAttribute("data-lesson");
    var saveKey = lessonId ? "csa_tut_design_" + lessonId : null;

    var parsed = new DOMParser().parseFromString(source, "text/html");
    parsed.querySelectorAll("script").forEach(function (s) { s.remove(); });
    var css = Array.prototype.map.call(parsed.querySelectorAll("style"), function (s) { return s.textContent; }).join("\n");
    parsed.querySelectorAll("style").forEach(function (s) { s.remove(); });
    var originalHTML = parsed.body.innerHTML.trim();

    // Custom properties declared on :root become "Design controls".
    var VARS = [];
    var rootBlock = /:root\s*\{([^}]*)\}/.exec(css);
    if (rootBlock) {
      rootBlock[1].replace(/(--[\w-]+)\s*:\s*([^;]+);?/g, function (_, n, v) { VARS.push({ name: n, value: v.trim() }); return ""; });
    }
    // Start from browser defaults so the site's theme (e.g. light text in
    // dark mode) doesn't leak into the design through inheritance.
    css = ":host { all: initial; display: block; }\n.dc-root { color: #000; font: 16px/normal system-ui, sans-serif; text-align: left; }\n" + css;
    css = css.replace(/:root/g, ":host").replace(/(^|[\s,}])body(?=\s*[{,])/g, "$1.dc-root");
    css += "\n.dc-root { position: relative; min-height: 300px; box-sizing: border-box; }\n.dc-root, .dc-root * { cursor: default; user-select: none; -webkit-user-select: none; -webkit-user-drag: none; }\n.dc-root [contenteditable] { user-select: text; -webkit-user-select: text; cursor: text; }\n";

    var stage = box.querySelector("[data-dc-stage]");
    var host = box.querySelector("[data-dc-host]");
    var overlay = box.querySelector("[data-dc-overlay]");
    var sel = overlay.querySelector("[data-dc-sel]");
    var gx = overlay.querySelector("[data-dc-gx]");
    var gy = overlay.querySelector("[data-dc-gy]");
    var panel = box.querySelector("[data-dc-panel]");
    var layersEl = box.querySelector("[data-dc-layers]");
    var status = box.querySelector("[data-dc-status]");
    var shadow = host.attachShadow({ mode: "open" });
    var styleEl = document.createElement("style");
    styleEl.textContent = css;
    var root = document.createElement("div");
    root.className = "dc-root";
    shadow.appendChild(styleEl);
    shadow.appendChild(root);

    var selected = null, history = [], lastPush = 0;

    function say(t) { if (status) status.textContent = t; }

    /* ---------- state ---------- */
    function snapshot() {
      var vars = {};
      VARS.forEach(function (v) { var x = host.style.getPropertyValue(v.name); if (x) vars[v.name] = x.trim(); });
      return JSON.stringify({ html: root.innerHTML, vars: vars });
    }
    function restore(json) {
      var d = JSON.parse(json);
      root.innerHTML = d.html;
      VARS.forEach(function (v) { host.style.removeProperty(v.name); });
      Object.keys(d.vars || {}).forEach(function (k) { host.style.setProperty(k, d.vars[k]); });
      select(null);
      buildLayers();
      buildPanel();
    }
    function pushHistory(force) {
      var now = Date.now();
      if (!force && now - lastPush < 700) return;
      lastPush = now;
      history.push(snapshot());
      if (history.length > 60) history.shift();
    }
    var saveTimer;
    function changed() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { if (saveKey) store(saveKey, snapshot()); }, 300);
      positionSel();
    }

    /* ---------- elements ---------- */
    function selectable(el) { return el && el !== root && root.contains(el) && el.nodeType === 1; }
    function isLeaf(el) { return el.children.length === 0 || Array.prototype.every.call(el.children, function (c) { return /^(B|STRONG|EM|I|BR|SPAN)$/.test(c.tagName); }); }
    function nameOf(el) {
      if (el.hasAttribute("data-dc-name")) return el.getAttribute("data-dc-name");
      var cls = Array.prototype.filter.call(el.classList, function (c) { return !/^(s\d|t|sw|cell)$/.test(c); })[0];
      var CLASS_NAMES = { btn: "Button", meta: "Details", fine: "Small print", t: "Tile", sw: "Swatch", hot: "Tile" };
      var base = cls ? CLASS_NAMES[cls] || prettify(cls) : TAG_NAMES[el.tagName.toLowerCase()] || (el.children.length ? "Group" : "Box");
      var txt = isLeaf(el) ? el.textContent.trim().slice(0, 22) : "";
      return txt ? base + " · " + txt : base;
    }
    function getTranslate(el) {
      var t = (el.style.translate || "").split(/\s+/);
      return { x: parseFloat(t[0]) || 0, y: parseFloat(t[1]) || 0 };
    }
    function setTranslate(el, x, y) {
      if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
      el.style.translate = Math.round(x) + "px " + Math.round(y) + "px";
    }

    var thirds = overlay.querySelector(".dc-thirds-grid");
    function positionSel() {
      var s = stage.getBoundingClientRect();
      if (thirds) {
        var hr = host.getBoundingClientRect();
        thirds.style.cssText = "left:" + (hr.left - s.left) + "px;top:" + (hr.top - s.top) + "px;width:" + hr.width + "px;height:" + hr.height + "px";
      }
      if (!selected || !root.contains(selected)) { sel.hidden = true; return; }
      var r = selected.getBoundingClientRect();
      sel.hidden = false;
      sel.style.left = r.left - s.left + "px";
      sel.style.top = r.top - s.top + "px";
      sel.style.width = r.width + "px";
      sel.style.height = r.height + "px";
      sel.setAttribute("data-label", nameOf(selected).split(" · ")[0]);
    }

    function select(el) {
      if (selected && selected.isContentEditable) finishEdit();
      selected = selectable(el) ? el : null;
      positionSel();
      buildPanel();
      layersEl.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-on", b._el === selected); });
    }

    /* ---------- layers ---------- */
    function buildLayers() {
      layersEl.innerHTML = "";
      (function walk(parent, depth) {
        Array.prototype.forEach.call(parent.children, function (el) {
          if (/^(BR|B|STRONG|EM|I)$/.test(el.tagName)) return;
          var b = document.createElement("button");
          b.type = "button";
          b.className = "dc-layer" + (el === selected ? " is-on" : "");
          b.style.paddingLeft = 10 + depth * 14 + "px";
          b.textContent = nameOf(el);
          b._el = el;
          b.addEventListener("click", function () { select(el); });
          layersEl.appendChild(b);
          if (depth < 3 && !isLeaf(el)) walk(el, depth + 1);
        });
      })(root, 0);
    }

    /* ---------- contrast badge ---------- */
    function contrastFor(el) {
      var cs = getComputedStyle(el);
      var fg = parseRGB(cs.color);
      var n = el, bg = null;
      while (n && n !== host) {
        var st = n === root ? getComputedStyle(root) : getComputedStyle(n);
        if (st.backgroundImage && st.backgroundImage !== "none") return null;
        var c = parseRGB(st.backgroundColor);
        if (c && c.a > 0) { bg = bg ? blend(bg, c) : c; if (c.a >= 1) break; }
        n = n === root ? null : n.parentElement || (n.getRootNode && n.getRootNode().host);
      }
      if (!fg) return null;
      bg = bg && bg.a >= 1 ? bg : blend(bg || { r: 255, g: 255, b: 255, a: 0 }, { r: 255, g: 255, b: 255, a: 1 });
      if (fg.a < 1) fg = blend(fg, bg);
      var size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
      var large = size >= 24 || (bold && size >= 18.66);
      var r = ratio(fg, bg);
      return { r: r, pass: r >= (large ? 3 : 4.5), aaa: r >= (large ? 4.5 : 7), large: large };
    }

    /* ---------- panel ---------- */
    function row(label, control) {
      var w = document.createElement("label");
      w.className = "dc-row";
      var s = document.createElement("span"); s.textContent = label;
      w.appendChild(s); w.appendChild(control);
      return w;
    }
    function slider(min, max, step, value, unit, onInput) {
      var wrap = document.createElement("span"); wrap.className = "dc-slider";
      var r = document.createElement("input"); r.type = "range"; r.min = min; r.max = max; r.step = step; r.value = value;
      var out = document.createElement("output"); out.textContent = fmt(value) + unit;
      function fmt(v) { v = +v; return step < 1 ? v.toFixed(step < 0.1 ? 2 : 1) : String(Math.round(v)); }
      r.addEventListener("input", function () { pushHistory(); out.textContent = fmt(r.value) + unit; onInput(+r.value); changed(); });
      wrap.appendChild(r); wrap.appendChild(out);
      return wrap;
    }
    function colour(value, onInput) {
      var c = document.createElement("input"); c.type = "color"; c.value = value;
      c.addEventListener("input", function () { pushHistory(); onInput(c.value); changed(); });
      return c;
    }
    function section(title) {
      var s = document.createElement("div"); s.className = "dc-sec";
      if (title) { var h = document.createElement("h4"); h.textContent = title; s.appendChild(h); }
      panel.appendChild(s);
      return s;
    }

    function varsSection() {
      if (!VARS.length) return;
      var s = section("Design controls");
      VARS.forEach(function (v) {
        var cur = (host.style.getPropertyValue(v.name) || v.value).trim();
        var label = prettify(v.name), ctl;
        if (/^#[0-9a-f]{3,8}$/i.test(cur)) {
          var full = cur.length === 4 ? "#" + cur[1] + cur[1] + cur[2] + cur[2] + cur[3] + cur[3] : cur.slice(0, 7);
          ctl = colour(full, function (val) { host.style.setProperty(v.name, val); refreshBadge(); });
        } else if (/px$/.test(cur)) {
          ctl = slider(8, 40, 1, parseFloat(cur), "px", function (val) { host.style.setProperty(v.name, val + "px"); });
        } else if (/ratio/i.test(v.name)) {
          ctl = slider(1, 1.8, 0.01, parseFloat(cur), "", function (val) { host.style.setProperty(v.name, String(val)); });
        } else if (!isNaN(parseFloat(cur))) {
          ctl = slider(0, 360, 1, parseFloat(cur), "°", function (val) { host.style.setProperty(v.name, String(val)); });
        } else return;
        s.appendChild(row(label, ctl));
      });
    }

    var badge;
    function refreshBadge() {
      if (!badge || !selected) return;
      if (!isLeaf(selected) || !selected.textContent.trim()) { badge.hidden = true; return; }
      var c = contrastFor(selected);
      badge.hidden = false;
      if (!c) { badge.className = "dc-badge"; badge.textContent = "Contrast: text sits on an image or gradient, check it by eye"; return; }
      badge.className = "dc-badge " + (c.pass ? "is-pass" : "is-fail");
      badge.textContent = "Contrast " + c.r.toFixed(1) + ":1 · " + (c.aaa ? "AAA" : c.pass ? "AA pass" : "Fails") + (c.large ? " (large text)" : "");
    }

    function buildPanel() {
      panel.innerHTML = "";
      varsSection();
      if (!selected) {
        var hint = section("");
        hint.innerHTML = '<p class="dc-hint">Click anything on the canvas to select it. Drag to move it. Double-click text to edit it.</p>';
        return;
      }
      var el = selected, cs = getComputedStyle(el);
      var head = section("");
      head.className += " dc-head";
      var t = document.createElement("b"); t.textContent = nameOf(el).split(" · ")[0];
      var del = document.createElement("button"); del.type = "button"; del.className = "dc-icon-btn"; del.title = "Delete (Del)"; del.innerHTML = icon("trash");
      del.addEventListener("click", removeSelected);
      head.appendChild(t); head.appendChild(del);

      var leafText = isLeaf(el) && el.textContent.trim();
      var c1 = section("Colour");
      if (leafText) {
        c1.appendChild(row("Text", colour(hex(parseRGB(cs.color)), function (v) { el.style.color = v; refreshBadge(); })));
      }
      var bg = parseRGB(cs.backgroundColor);
      var fillWrap = document.createElement("span"); fillWrap.className = "dc-fill";
      var fill = colour(bg && bg.a > 0 ? hex(bg) : "#ffffff", function (v) { el.style.background = v; none.checked = false; refreshBadge(); });
      var noneLbl = document.createElement("label"); noneLbl.className = "dc-none";
      var none = document.createElement("input"); none.type = "checkbox"; none.checked = !(bg && bg.a > 0) && cs.backgroundImage === "none";
      none.addEventListener("change", function () { pushHistory(true); el.style.background = none.checked ? "transparent" : fill.value; changed(); refreshBadge(); });
      noneLbl.appendChild(none); noneLbl.appendChild(document.createTextNode("None"));
      fillWrap.appendChild(fill); fillWrap.appendChild(noneLbl);
      c1.appendChild(row("Fill", fillWrap));
      if (leafText) {
        badge = document.createElement("div"); badge.className = "dc-badge"; c1.appendChild(badge); refreshBadge();
      } else badge = null;

      if (leafText) {
        var ty = section("Text");
        var font = document.createElement("select");
        var curFam = cs.fontFamily.toLowerCase();
        FONTS.forEach(function (f) {
          var o = document.createElement("option"); o.value = f[1]; o.textContent = f[0];
          if (curFam.indexOf(f[1].split(",")[0].replace(/'/g, "").toLowerCase()) > -1) o.selected = true;
          font.appendChild(o);
        });
        font.addEventListener("change", function () { pushHistory(true); el.style.fontFamily = font.value; changed(); });
        ty.appendChild(row("Font", font));
        ty.appendChild(row("Size", slider(10, 80, 1, parseFloat(cs.fontSize), "px", function (v) { el.style.fontSize = v + "px"; refreshBadge(); })));
        var wsel = document.createElement("select");
        [["400", "Regular"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"]].forEach(function (w) {
          var o = document.createElement("option"); o.value = w[0]; o.textContent = w[1];
          if (String(cs.fontWeight) === w[0]) o.selected = true;
          wsel.appendChild(o);
        });
        wsel.addEventListener("change", function () { pushHistory(true); el.style.fontWeight = wsel.value; changed(); refreshBadge(); });
        ty.appendChild(row("Weight", wsel));
        var ls = parseFloat(cs.letterSpacing); ls = isNaN(ls) ? 0 : ls / parseFloat(cs.fontSize);
        ty.appendChild(row("Spacing", slider(-0.06, 0.3, 0.01, ls, "em", function (v) { el.style.letterSpacing = v + "em"; })));
        var lh = parseFloat(cs.lineHeight); lh = isNaN(lh) ? 1.2 : lh / parseFloat(cs.fontSize);
        ty.appendChild(row("Line height", slider(0.9, 2.4, 0.05, lh, "", function (v) { el.style.lineHeight = String(v); })));
      }
      var al = document.createElement("span"); al.className = "dc-seg";
      ["left", "center", "right"].forEach(function (a) {
        var b = document.createElement("button"); b.type = "button"; b.innerHTML = icon(a); b.title = "Align " + a;
        b.className = cs.textAlign === a || (a === "left" && cs.textAlign === "start") ? "is-on" : "";
        b.addEventListener("click", function () {
          pushHistory(true); el.style.textAlign = a;
          al.querySelectorAll("button").forEach(function (x) { x.classList.toggle("is-on", x === b); }); changed();
        });
        al.appendChild(b);
      });
      var lay = section("Shape & layout");
      lay.appendChild(row("Align", al));
      if (cs.display === "grid") {
        var cols = cs.gridTemplateColumns.split(" ").length;
        lay.appendChild(row("Columns", slider(1, 5, 1, cols, "", function (v) { el.style.gridTemplateColumns = "repeat(" + v + ", 1fr)"; })));
      }
      var stageW = Math.max(200, Math.round(root.getBoundingClientRect().width));
      lay.appendChild(row("Width", slider(40, stageW, 1, Math.round(el.getBoundingClientRect().width), "px", function (v) { el.style.width = v + "px"; el.style.maxWidth = "none"; el.style.boxSizing = "border-box"; })));
      lay.appendChild(row("Radius", slider(0, 60, 1, parseFloat(cs.borderTopLeftRadius) || 0, "px", function (v) { el.style.borderRadius = v + "px"; })));
      lay.appendChild(row("Border", slider(0, 6, 1, parseFloat(cs.borderTopWidth) || 0, "px", function (v) { el.style.border = v + "px solid currentColor"; })));
      lay.appendChild(row("Space below", slider(0, 60, 1, parseFloat(cs.marginBottom) || 0, "px", function (v) { el.style.marginBottom = v + "px"; })));
      var sc = parseFloat(cs.scale); sc = isNaN(sc) ? 100 : sc * 100;
      lay.appendChild(row("Scale", slider(50, 160, 1, sc, "%", function (v) { el.style.scale = String(v / 100); })));
      lay.appendChild(row("Opacity", slider(0, 100, 1, Math.round(parseFloat(cs.opacity) * 100), "%", function (v) { el.style.opacity = String(v / 100); refreshBadge(); })));
    }

    /* ---------- text editing ---------- */
    function startEdit(el) {
      if (!isLeaf(el) || !el.textContent.trim()) return;
      pushHistory(true);
      el.setAttribute("contenteditable", "plaintext-only");
      if (el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
      el.style.cursor = "text";
      el.focus();
      var r = document.createRange(); r.selectNodeContents(el);
      var s = shadow.getSelection ? shadow.getSelection() : window.getSelection(); if (s) { s.removeAllRanges(); s.addRange(r); }
      say("Editing text. Click outside or press Enter to finish.");
    }
    function finishEdit() {
      if (!selected || !selected.isContentEditable) return;
      var txt = selected.textContent; // keep text only, never markup
      selected.removeAttribute("contenteditable");
      selected.style.cursor = "";
      selected.textContent = txt;
      buildLayers(); changed(); say("Text updated.");
    }
    // Links and images in a design are draggable by default; the browser's
    // own drag would cancel ours, and clicking a link would navigate.
    root.addEventListener("dragstart", function (e) { e.preventDefault(); });
    root.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a"); if (a) e.preventDefault(); });
    root.addEventListener("keydown", function (e) {
      if (e.target.isContentEditable && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishEdit(); }
    });
    root.addEventListener("paste", function (e) {
      if (!e.target.isContentEditable) return;
      e.preventDefault();
      var t = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, t);
    });

    /* ---------- dragging with snap guides ---------- */
    var drag = null;
    function rectsFor(el) {
      var out = [], s = stage.getBoundingClientRect();
      root.querySelectorAll("*").forEach(function (o) {
        if (o === el || el.contains(o) || o.contains(el)) return;
        var r = o.getBoundingClientRect(); if (!r.width || !r.height) return;
        out.push(r);
      });
      out.push(root.getBoundingClientRect());
      return { rects: out, s: s };
    }
    host.addEventListener("pointerdown", function (e) {
      var t = e.composedPath()[0];
      if (t && t.nodeType === 3) t = t.parentElement;
      if (selected && selected.isContentEditable && selected.contains(t)) return;
      if (!selectable(t)) { select(null); return; }
      if (selected !== t) select(t);
      var tr = getTranslate(t);
      drag = { el: t, sx: e.clientX, sy: e.clientY, tx: tr.x, ty: tr.y, r0: t.getBoundingClientRect(), moved: false, ctx: rectsFor(t) };
      host.setPointerCapture(e.pointerId);
    });
    host.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      if (!drag.moved) { pushHistory(true); drag.moved = true; }
      var r = drag.r0, L = r.left + dx, T = r.top + dy, W = r.width, H = r.height, TH = 6;
      var bestX = null, bestY = null;
      drag.ctx.rects.forEach(function (o) {
        [[L, o.left], [L, o.right], [L + W / 2, o.left + o.width / 2], [L + W, o.right], [L + W, o.left]].forEach(function (p) {
          var d = p[1] - p[0]; if (Math.abs(d) < TH && (!bestX || Math.abs(d) < Math.abs(bestX.d))) bestX = { d: d, at: p[1] };
        });
        [[T, o.top], [T, o.bottom], [T + H / 2, o.top + o.height / 2], [T + H, o.bottom], [T + H, o.top]].forEach(function (p) {
          var d = p[1] - p[0]; if (Math.abs(d) < TH && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d: d, at: p[1] };
        });
      });
      if (e.altKey) { bestX = bestY = null; }
      if (bestX) dx += bestX.d;
      if (bestY) dy += bestY.d;
      var s = drag.ctx.s;
      gx.hidden = !bestX; if (bestX) gx.style.left = bestX.at - s.left + "px";
      gy.hidden = !bestY; if (bestY) gy.style.top = bestY.at - s.top + "px";
      setTranslate(drag.el, drag.tx + dx, drag.ty + dy);
      positionSel();
    });
    function endDrag() {
      if (!drag) return;
      if (drag.moved) { changed(); say("Moved. Hold Alt while dragging to turn snapping off."); }
      drag = null; gx.hidden = gy.hidden = true;
    }
    host.addEventListener("pointerup", endDrag);
    host.addEventListener("pointercancel", endDrag);
    host.addEventListener("dblclick", function (e) {
      var t = e.composedPath()[0]; if (t && t.nodeType === 3) t = t.parentElement;
      if (selectable(t)) { select(t); startEdit(t); }
    });

    /* ---------- add elements (drag from palette, or click) ---------- */
    function addElement(kind, clientX, clientY) {
      pushHistory(true);
      var tmp = document.createElement("div"); tmp.innerHTML = ADDABLE[kind].html;
      var el = tmp.firstChild;
      el.setAttribute("data-dc-name", ADDABLE[kind].label);
      el.style.position = "absolute"; el.style.left = "0"; el.style.top = "0"; el.style.zIndex = "5";
      root.appendChild(el);
      var rr = root.getBoundingClientRect(), er = el.getBoundingClientRect();
      var x = clientX == null ? (rr.width - er.width) / 2 : clientX - rr.left - er.width / 2;
      var y = clientY == null ? Math.max(16, (rr.height - er.height) / 2) : clientY - rr.top - er.height / 2;
      setTranslate(el, Math.max(0, Math.min(x, rr.width - er.width)), Math.max(0, Math.min(y, rr.height - er.height)));
      buildLayers(); select(el); changed();
      say(ADDABLE[kind].label + " added. Drag it into place.");
    }
    box.querySelectorAll("[data-dc-add]").forEach(function (b) {
      var kind = b.getAttribute("data-dc-add"), ghost = null, start = null;
      b.innerHTML = icon(kind) + "<span>" + ADDABLE[kind].label + "</span>";
      b.addEventListener("pointerdown", function (e) { start = { x: e.clientX, y: e.clientY }; b.setPointerCapture(e.pointerId); });
      b.addEventListener("pointermove", function (e) {
        if (!start) return;
        if (!ghost && Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 6) {
          ghost = document.createElement("div"); ghost.className = "dc-ghost"; ghost.textContent = ADDABLE[kind].label;
          document.body.appendChild(ghost);
        }
        if (ghost) { ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; }
      });
      b.addEventListener("pointerup", function (e) {
        var wasDrag = !!ghost;
        if (ghost) { ghost.remove(); ghost = null; }
        start = null;
        var s = stage.getBoundingClientRect();
        if (!wasDrag) addElement(kind);
        else if (e.clientX >= s.left && e.clientX <= s.right && e.clientY >= s.top && e.clientY <= s.bottom) addElement(kind, e.clientX, e.clientY);
      });
    });

    /* ---------- toolbar ---------- */
    function removeSelected() {
      if (!selected) return;
      pushHistory(true);
      selected.remove(); select(null); buildLayers(); changed(); say("Deleted. Undo brings it back.");
    }
    function undo() {
      if (!history.length) { say("Nothing to undo."); return; }
      restore(history.pop()); changed(); say("Undone.");
    }
    function resetAll() {
      pushHistory(true);
      root.innerHTML = originalHTML;
      VARS.forEach(function (v) { host.style.removeProperty(v.name); });
      if (saveKey) store(saveKey, null);
      select(null); buildLayers(); buildPanel(); say("Back to the original design.");
    }
    box.querySelectorAll("[data-dc-act]").forEach(function (b) {
      var a = b.getAttribute("data-dc-act");
      b.insertAdjacentHTML("afterbegin", icon(a));
      b.addEventListener("click", function () {
        if (a === "undo") undo();
        else if (a === "reset") resetAll();
        else if (a === "thirds") { var on = stage.classList.toggle("dc-thirds"); b.setAttribute("aria-pressed", String(on)); positionSel(); }
        else if (a === "download") download(b);
      });
    });

    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (!box.contains(t) && t !== document.body) return;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      if (selected && selected.isContentEditable) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
      if (!selected) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSelected(); return; }
      if (e.key === "Escape") { select(null); return; }
      var step = e.shiftKey ? 10 : 1, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) { e.preventDefault(); pushHistory(); var tr = getTranslate(selected); setTranslate(selected, tr.x + d[0], tr.y + d[1]); changed(); }
    });
    document.addEventListener("pointerdown", function (e) {
      if (selected && selected.isContentEditable && e.target !== host) finishEdit();
    });
    window.addEventListener("resize", positionSel);
    window.addEventListener("scroll", positionSel, { passive: true });

    /* ---------- PNG export ---------- */
    function download(btn) {
      var was = selected; select(null);
      var r = root.getBoundingClientRect();
      var wrap = document.createElement("div");
      wrap.setAttribute("style", host.getAttribute("style") || "");
      var st = document.createElement("style");
      st.textContent = css.replace(/:host/g, ".dc-export");
      wrap.className = "dc-export";
      wrap.appendChild(st);
      var clone = root.cloneNode(true);
      clone.style.width = r.width + "px";
      wrap.appendChild(clone);
      var xml = new XMLSerializer().serializeToString(wrap);
      var svg = '<svg xmlns="' + SVGNS + '" width="' + r.width + '" height="' + r.height + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + "</foreignObject></svg>";
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement("canvas"), k = 2;
          c.width = r.width * k; c.height = r.height * k;
          var ctx = c.getContext("2d"); ctx.scale(k, k); ctx.drawImage(img, 0, 0);
          c.toBlob(function (blob) {
            if (!blob) { say("Your browser blocked the download. Try Chrome or Edge."); return; }
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "csa-design-" + (lessonId || "canvas") + ".png";
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
            say("Downloaded your design as a PNG.");
          }, "image/png");
        } catch (err) { say("Your browser blocked the download. Try Chrome or Edge."); }
        if (was) select(was);
      };
      img.onerror = function () { say("Couldn't create the image in this browser."); if (was) select(was); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    /* ---------- boot ---------- */
    root.innerHTML = originalHTML;
    var saved = saveKey ? store(saveKey) : null;
    if (saved) { try { restore(saved); say("Restored your last design. Reset brings back the original."); } catch (e) { root.innerHTML = originalHTML; } }
    buildLayers();
    buildPanel();
    positionSel();
    if (!saved) say("Click anything to select it. Drag to move. Double-click text to edit.");
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-design-canvas]").forEach(init);
  });
})();
