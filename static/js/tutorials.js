// Free Tutorials: progress tracking, instant search, continue-where-you-left-off,
// lesson sidebar, reading bar and keyboard navigation.
//
// Progress lives only in this browser (localStorage "csa_tutorials_v1"):
// { done: { "<lessonId>": <timestamp> }, last: { id, url, title, subject, at } }
// No account and nothing sent to the server.
(function () {
  "use strict";

  var KEY = "csa_tutorials_v1";
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === "object") { d.done = d.done || {}; return d; } } catch (e) { /* ignore */ }
    return { done: {}, last: null };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } }
  var state = load();

  function ids(attr) { return (attr || "").split(",").filter(Boolean); }
  function doneCount(list) { return list.filter(function (id) { return state.done[id]; }).length; }
  function pct(list) { return list.length ? Math.round((doneCount(list) / list.length) * 100) : 0; }

  function setRing(el, p) {
    if (!el) return;
    el.style.setProperty("--p", p);
    var l = el.querySelector("[data-tut-ring-label]");
    if (l) l.textContent = p + "%";
  }

  function markLists() {
    document.querySelectorAll("li[data-lesson-id]").forEach(function (li) {
      li.classList.toggle("is-done", !!state.done[li.getAttribute("data-lesson-id")]);
    });
    document.querySelectorAll("[data-tut-lessons]").forEach(function (box) {
      var list = ids(box.getAttribute("data-tut-lessons"));
      var p = pct(list), n = doneCount(list);
      var bar = box.querySelector("[data-tut-bar]");
      if (bar) bar.style.width = p + "%";
      var st = box.querySelector("[data-tut-state]");
      if (st) {
        st.textContent = n === 0 ? "Not started" : n === list.length ? "Completed" : n + " of " + list.length + " done";
        st.className = "tut-course-state" + (n === 0 ? "" : n === list.length ? " is-complete" : " is-progress");
      }
      var sp = box.querySelector("[data-tut-side-pct]");
      if (sp) sp.textContent = p + "% complete · " + n + "/" + list.length;
    });
    var catDone = document.querySelector("[data-tut-cat-done]");
    if (catDone) {
      var all = [];
      document.querySelectorAll(".tut-course[data-tut-lessons]").forEach(function (c) { all = all.concat(ids(c.getAttribute("data-tut-lessons"))); });
      catDone.textContent = doneCount(all);
    }
  }

  /* ---------------- Subject (syllabus) page ---------------- */
  function initSubject() {
    var head = document.querySelector(".tut-syllabus-head[data-tut-lessons]");
    if (!head) return;
    var list = ids(head.getAttribute("data-tut-lessons"));
    var n = doneCount(list), p = pct(list);
    setRing(head.querySelector("[data-tut-ring]"), p);
    var text = head.querySelector("[data-tut-progress-text]");
    var sub = head.querySelector("[data-tut-progress-sub]");
    var btn = head.querySelector("[data-tut-resume]");
    var reset = head.querySelector("[data-tut-reset]");
    if (n > 0 && btn) {
      // Continue at the first lesson not yet completed.
      var next = null;
      document.querySelectorAll(".tut-timeline li[data-lesson-id]").forEach(function (li) {
        if (!next && !state.done[li.getAttribute("data-lesson-id")]) next = li.querySelector("[data-lesson-url]");
      });
      if (n === list.length) {
        text.textContent = "Course complete. Nice work.";
        sub.textContent = "All " + list.length + " lessons done. Revisit any lesson below.";
        btn.textContent = "Review from the start";
      } else {
        text.textContent = n + " of " + list.length + " lessons done";
        sub.textContent = "Keep going, you're " + p + "% through.";
        btn.textContent = "Continue course";
        if (next) btn.href = next.getAttribute("href");
      }
      if (reset) {
        reset.hidden = false;
        reset.addEventListener("click", function () {
          if (!window.confirm("Reset your progress for this course on this device?")) return;
          list.forEach(function (id) { delete state.done[id]; });
          save(state);
          window.location.reload();
        });
      }
    }
  }

  /* ---------------- Lesson page ---------------- */
  function initLesson() {
    var page = document.querySelector('[data-tut-page="lesson"]');
    if (!page) return;
    var id = page.getAttribute("data-lesson-id");

    state.last = { id: id, url: window.location.pathname, title: page.getAttribute("data-lesson-title"), subject: page.getAttribute("data-subject"), at: Date.now() };
    save(state);

    var btn = page.querySelector("[data-tut-complete]");
    var label = page.querySelector("[data-tut-complete-label]");
    var finish = page.querySelector("[data-tut-finish]");
    function paint() {
      var on = !!state.done[id];
      btn.setAttribute("aria-pressed", String(on));
      label.textContent = on ? "Lesson complete" : "Mark lesson as complete";
      finish.classList.toggle("is-complete", on);
      markLists();
    }
    if (btn) {
      btn.addEventListener("click", function () {
        if (state.done[id]) delete state.done[id]; else state.done[id] = Date.now();
        save(state);
        paint();
        if (state.done[id]) {
          finish.classList.remove("pop"); void finish.offsetWidth; finish.classList.add("pop");
        }
      });
      paint();
    }

    // Collapse the lesson list by default on small screens.
    var side = page.querySelector("[data-tut-side]");
    if (side && window.matchMedia("(max-width: 980px)").matches) side.removeAttribute("open");
    // Keep the current lesson visible in the sidebar list.
    var cur = page.querySelector(".tut-side-list .is-current");
    var listEl = page.querySelector(".tut-side-list");
    if (cur && listEl && side && side.open) listEl.scrollTop = cur.offsetTop - listEl.clientHeight / 2;

    // Reading progress bar.
    var bar = document.querySelector("[data-tut-readbar]");
    var main = page.querySelector(".tut-main");
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var r = main.getBoundingClientRect();
        var total = r.height - window.innerHeight;
        var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
        if (bar) bar.style.transform = "scaleX(" + p + ")";
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ← / → between lessons (not while typing).
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      var link = e.key === "ArrowRight" ? page.querySelector("[data-tut-next]") : e.key === "ArrowLeft" ? page.querySelector("[data-tut-prev]") : null;
      if (link) window.location.href = link.getAttribute("href");
    });
  }

  /* ---------------- Hub page ---------------- */
  function initHub() {
    var hub = document.querySelector('[data-tut-page="hub"]');
    if (!hub) return;

    // Mini editor.
    var input = document.getElementById("try-input"), frame = document.getElementById("try-preview"), t;
    if (input && frame) {
      var render = function () { frame.srcdoc = '<!doctype html><meta charset="utf-8"><body style="font-family:system-ui,sans-serif;padding:16px;margin:0;background:#fff">' + input.value; };
      input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(render, 150); });
      render();
    }

    var dataEl = document.getElementById("tut-index");
    var index = [];
    try { index = JSON.parse(dataEl.textContent); } catch (e) { index = []; }

    // Continue card + per-subject chip ticks.
    var cont = document.querySelector("[data-tut-continue]");
    var doneTotal = Object.keys(state.done).length;
    var lessons = index.filter(function (x) { return x.k !== "subject"; });
    if (cont && state.last && state.last.url) {
      cont.hidden = false;
      cont.querySelector("[data-tut-continue-link]").href = state.last.url;
      cont.querySelector("[data-tut-continue-title]").textContent = state.last.title || "Your last lesson";
      cont.querySelector("[data-tut-continue-meta]").textContent =
        (state.last.subject ? state.last.subject + " · " : "") + doneTotal + " lesson" + (doneTotal === 1 ? "" : "s") + " completed overall";
      setRing(cont.querySelector("[data-tut-ring]"), lessons.length ? Math.round((doneTotal / lessons.length) * 100) : 0);
    }

    // Search.
    var box = document.querySelector("[data-tut-search]");
    var q = document.getElementById("tut-search-input");
    var res = document.getElementById("tut-search-results");
    if (!box || !q || !res) return;
    var active = -1, shown = [];

    function norm(s) { return (s || "").toLowerCase(); }
    function score(item, terms) {
      var hay = norm(item.t + " " + item.s + " " + item.c), title = norm(item.t), sc = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i];
        if (hay.indexOf(w) === -1) return -1;
        if (title.indexOf(w) === 0) sc += 6; else if (title.indexOf(" " + w) !== -1) sc += 4; else if (title.indexOf(w) !== -1) sc += 3; else sc += 1;
      }
      if (item.k === "subject") sc += 3;
      return sc;
    }
    function hiText(text, terms) {
      var span = document.createElement("span"), lower = norm(text), i = 0;
      var marks = [];
      terms.forEach(function (w) { var p = lower.indexOf(w); if (p !== -1) marks.push([p, p + w.length]); });
      marks.sort(function (a, b) { return a[0] - b[0]; });
      marks.forEach(function (m) {
        if (m[0] < i) return;
        span.appendChild(document.createTextNode(text.slice(i, m[0])));
        var b = document.createElement("mark"); b.textContent = text.slice(m[0], m[1]); span.appendChild(b);
        i = m[1];
      });
      span.appendChild(document.createTextNode(text.slice(i)));
      return span;
    }
    function close() { res.hidden = true; q.setAttribute("aria-expanded", "false"); active = -1; }
    function setActive(i) {
      var items = res.querySelectorAll("[role=option]");
      items.forEach(function (el, j) { el.classList.toggle("is-active", j === i); el.setAttribute("aria-selected", String(j === i)); });
      active = i;
      if (items[i]) items[i].scrollIntoView({ block: "nearest" });
    }
    function run() {
      var terms = norm(q.value).trim().split(/\s+/).filter(Boolean);
      res.innerHTML = "";
      if (!terms.length) { close(); return; }
      shown = index.map(function (it) { return { it: it, s: score(it, terms) }; })
        .filter(function (x) { return x.s >= 0; })
        .sort(function (a, b) { return b.s - a.s; })
        .slice(0, 8).map(function (x) { return x.it; });
      if (!shown.length) {
        var none = document.createElement("div");
        none.className = "tut-search-empty";
        none.textContent = "No lessons match “" + q.value.trim() + "”. Try a shorter word.";
        res.appendChild(none);
      }
      shown.forEach(function (it, i) {
        var a = document.createElement("a");
        a.href = it.u; a.setAttribute("role", "option"); a.id = "tut-opt-" + i;
        a.className = "tut-result" + (state.done[it.id] ? " is-done" : "");
        var tag = document.createElement("span");
        tag.className = "tut-result-kind"; tag.textContent = it.k === "subject" ? "Course" : "Lesson";
        var main = document.createElement("span"); main.className = "tut-result-main";
        var title = document.createElement("b"); title.appendChild(hiText(it.t, terms));
        var meta = document.createElement("span");
        meta.textContent = it.k === "subject" ? it.n + " lessons" : it.s + " · " + it.c;
        main.appendChild(title); main.appendChild(meta);
        a.appendChild(tag); a.appendChild(main);
        if (state.done[it.id]) {
          var tick = document.createElement("span"); tick.className = "tut-result-done"; tick.textContent = "Done"; a.appendChild(tick);
        }
        a.addEventListener("mouseenter", function () { setActive(i); });
        res.appendChild(a);
      });
      res.hidden = false; q.setAttribute("aria-expanded", "true");
      setActive(shown.length ? 0 : -1);
    }
    q.addEventListener("input", run);
    q.addEventListener("focus", function () { if (q.value.trim()) run(); });
    q.addEventListener("keydown", function (e) {
      var n = res.querySelectorAll("[role=option]").length;
      if (e.key === "ArrowDown") { e.preventDefault(); if (n) setActive((active + 1) % n); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (n) setActive((active - 1 + n) % n); }
      else if (e.key === "Enter") { var el = res.querySelectorAll("[role=option]")[active]; if (el) { e.preventDefault(); window.location.href = el.href; } }
      else if (e.key === "Escape") { close(); q.blur(); }
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); q.focus(); q.select(); }
    });

    // Tick chips for finished courses: needs per-subject ids, which the hub
    // doesn't carry, so mark from the index (lessons share subject name).
    var bySubject = {};
    lessons.forEach(function (l) { (bySubject[l.u.split("/").slice(0, 4).join("/")] = bySubject[l.u.split("/").slice(0, 4).join("/")] || []).push(String(l.id)); });
    document.querySelectorAll(".tut-chip").forEach(function (chip) {
      var key = chip.getAttribute("href").split("/").slice(0, 4).join("/");
      var list = bySubject[key] || [];
      var n = doneCount(list);
      if (n) {
        chip.classList.add(n === list.length ? "is-complete" : "is-progress");
        chip.style.setProperty("--chip-p", Math.round((n / list.length) * 100) + "%");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    markLists();
    initHub();
    initSubject();
    initLesson();
  });
})();
