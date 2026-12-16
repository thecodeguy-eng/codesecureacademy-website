// Tutorial code editor + highlighter (tutorials/article_detail.html), and the
// simpler "try it" editor in the homepage tutorials teaser (legacy markup).
//
// Live subjects (html/css/js): a textarea layered over a syntax-highlighted
// <pre>, line numbers, auto-indent, Ctrl+Enter to run, edits saved per
// lesson on this device, full-screen mode and a Console tab.
//
// Security: the preview iframe is sandbox="allow-scripts allow-modals" with
// NO allow-same-origin, so visitor code runs in an opaque origin and can't
// touch this page's cookies, CSRF token or DOM. The console shim inside it
// can only postMessage strings back; we accept a message only when
// event.source is that exact iframe and it carries this editor's random
// token, and we render it with textContent (never as HTML).
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Highlighter                                                          */
  /* ------------------------------------------------------------------ */
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function span(cls, s) { return '<span class="tk-' + cls + '">' + esc(s) + "</span>"; }
  function words(s) { var o = {}; s.split(" ").forEach(function (w) { if (w) o[w] = 1; }); return o; }

  var KW = {
    js: words("break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return super switch this throw try typeof var void while yield async await null undefined true false from"),
    python: words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self"),
    php: words("echo print function return if else elseif foreach for while do switch case break continue class public private protected static new array as true false null use namespace require include require_once extends implements interface fn match"),
    sql: words("select from where insert into values update set delete create table primary key foreign references join left right inner outer full on and or not null order by group having limit offset as distinct count sum avg min max int integer varchar text date datetime boolean drop alter add index unique default in like between is exists union all case when then else end auto_increment serial"),
    c: words("abstract boolean bool break byte case catch char class const continue default do double else enum extends final finally float for if implements import int interface long new package private protected public return short static super switch this throw throws try void while var val fun let func struct using namespace include std cout cin endl string true false null nil override async await print println late required export in is as when object data sealed open guard self Self protocol extension mut get set foreach"),
    sh: words("sudo cd ls mkdir rm cp mv chmod chown cat echo grep find apt apt-get pwd touch nano man whoami ps kill ssh export if then fi for do done while in less head tail tar curl wget systemctl ufw ping ip ifconfig netstat"),
  };
  var LANG_MAP = {
    js: "js", javascript: "js", react: "js", nextjs: "js",
    python: "python", django: "python", flask: "python",
    php: "php", laravel: "php",
    sql: "sql",
    linux: "sh", sh: "sh", none: "sh",
    java: "c", c: "c", cpp: "c", csharp: "c", dart: "c", flutter: "c", kotlin: "c", swift: "c",
  };

  function hlCode(src, lang) {
    var kind = LANG_MAP[lang] || lang;
    if (kind === "html") return hlHtml(src);
    if (kind === "css") return hlCss(src);
    var kw = KW[kind] || KW.c;
    var parts = [];
    if (kind === "python") parts.push('"""[\\s\\S]*?(?:"""|$)', "'''[\\s\\S]*?(?:'''|$)");
    if (kind === "sql") parts.push("--[^\\n]*", "/\\*[\\s\\S]*?(?:\\*/|$)");
    if (kind === "python" || kind === "sh" || kind === "php") parts.push("#[^\\n]*");
    if (kind !== "python" && kind !== "sh" && kind !== "sql") parts.push("//[^\\n]*", "/\\*[\\s\\S]*?(?:\\*/|$)");
    var commentEnd = parts.length;
    // A python triple-quoted string is matched above as a "comment"-group
    // token only for colour purposes; render those as strings instead.
    var tripleEnd = kind === "python" ? 2 : 0;
    parts.push('"(?:\\\\.|[^"\\\\\\n])*"?', "'(?:\\\\.|[^'\\\\\\n])*'?");
    if (kind === "js") parts.push("`(?:\\\\.|[^`\\\\])*`?");
    var stringEnd = parts.length;
    parts.push("\\b\\d[\\d_]*(?:\\.\\d+)?\\b");
    parts.push("@[A-Za-z_]\\w*");
    parts.push("\\$[A-Za-z_]\\w*");
    parts.push("[A-Za-z_]\\w*");
    var re = new RegExp(parts.map(function (p) { return "(" + p + ")"; }).join("|"), "g");
    var out = "", last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      var tok = m[0], g = 0;
      for (var i = 1; i < m.length; i++) if (m[i] !== undefined) { g = i; break; }
      if (g <= tripleEnd) out += span("str", tok);
      else if (g <= commentEnd) out += span("com", tok);
      else if (g <= stringEnd) out += span("str", tok);
      else if (g === stringEnd + 1) out += span("num", tok);
      else if (g === stringEnd + 2) out += span("dec", tok);
      else if (g === stringEnd + 3) out += span("var", tok);
      else {
        var key = kind === "sql" ? tok.toLowerCase() : tok;
        if (kw[key]) out += span("kw", tok);
        else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 8))) out += span("fn", tok);
        else if (/^[A-Z][a-z]/.test(tok) && kind !== "sql") out += span("type", tok);
        else out += esc(tok);
      }
      last = re.lastIndex;
      if (tok === "") re.lastIndex++;
    }
    return out + esc(src.slice(last));
  }

  function hlCss(src) {
    var re = /(\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(@[\w-]+)|([{}])|(#[0-9a-fA-F]{3,8}\b)|(-?\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\b)|([\w-]+)(?=\s*:)|([^\s{};:,]+)/g;
    var out = "", last = 0, m, depth = 0;
    while ((m = re.exec(src))) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      var t = m[0];
      if (m[1]) out += span("com", t);
      else if (m[2]) out += span("str", t);
      else if (m[3]) out += span("kw", t);
      else if (m[4]) { depth += t === "{" ? 1 : -1; if (depth < 0) depth = 0; out += esc(t); }
      else if (m[5] && depth > 0) out += span("num", t);
      else if (m[6] && depth > 0) out += span("num", t);
      else if (m[7] && depth > 0) out += span("prop", t);
      else if (depth === 0) out += span("sel", t);
      else out += span("val", t);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function hlTag(t) {
    var m = /^(<\/?)([\w:-]*)([\s\S]*?)(\/?>?)$/.exec(t);
    if (!m) return esc(t);
    var attrs = m[3].replace(/([\w:@.-]+)(\s*=\s*)?("[^"]*"?|'[^']*'?|[^\s>]+)?/g, function (_, n, eq, v) {
      return "\u0001" + n + "\u0002" + (eq ? eq + (v ? "\u0003" + v + "\u0004" : "") : (v || ""));
    });
    attrs = esc(attrs)
      .replace(/\u0001([^\u0002]*)\u0002/g, '<span class="tk-attr">$1</span>')
      .replace(/\u0003([^\u0004]*)\u0004/g, '<span class="tk-str">$1</span>');
    return '<span class="tk-punc">' + esc(m[1]) + '</span><span class="tk-tag">' + esc(m[2]) + "</span>" + attrs + '<span class="tk-punc">' + esc(m[4]) + "</span>";
  }

  function hlHtml(src) {
    var re = /(<!--[\s\S]*?(?:-->|$))|(<!DOCTYPE[^>]*>?)|(<style\b[^>]*>)([\s\S]*?)(<\/style>|$)|(<script\b[^>]*>)([\s\S]*?)(<\/script>|$)|(<\/?[A-Za-z][^>]*>?)/gi;
    var out = "", last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      if (m[1] || m[2]) out += span("com", m[0]);
      else if (m[3] !== undefined) out += hlTag(m[3]) + hlCss(m[4]) + (m[5] ? hlTag(m[5]) : "");
      else if (m[6] !== undefined) out += hlTag(m[6]) + hlCode(m[7], "js") + (m[8] ? hlTag(m[8]) : "");
      else out += hlTag(m[9]);
      last = re.lastIndex;
      if (m[0] === "") re.lastIndex++;
    }
    return out + esc(src.slice(last));
  }

  window.CSAHighlight = { code: hlCode, html: hlHtml, css: hlCss };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                              */
  /* ------------------------------------------------------------------ */
  function gutter(el, code) {
    var n = code.split("\n").length, s = "";
    for (var i = 1; i <= n; i++) s += i + "\n";
    el.textContent = s;
  }

  function copyText(text, btn) {
    function done(ok) {
      var label = btn.querySelector("span");
      if (!label) return;
      var old = label.getAttribute("data-label") || label.textContent;
      label.setAttribute("data-label", old);
      label.textContent = ok ? "Copied" : "Press Ctrl+C";
      btn.classList.toggle("is-done", ok);
      setTimeout(function () { label.textContent = old; btn.classList.remove("is-done"); }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta); done(ok);
    }
  }

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val);
    } catch (e) { return null; }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Legacy editor (homepage teaser markup: textarea + iframe only)       */
  /* ------------------------------------------------------------------ */
  function initLegacy(root, input, output) {
    var initial = input.value, timer;
    function render() { output.srcdoc = input.value; }
    input.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var s = input.selectionStart;
        input.value = input.value.slice(0, s) + "  " + input.value.slice(input.selectionEnd);
        input.selectionStart = input.selectionEnd = s + 2;
      }
    });
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 400); });
    var run = root.querySelector("[data-code-run]");
    if (run) run.addEventListener("click", render);
    var reset = root.querySelector("[data-code-reset]");
    if (reset) reset.addEventListener("click", function () { input.value = initial; render(); input.focus(); });
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Full editor                                                          */
  /* ------------------------------------------------------------------ */
  var EMPTY_CONSOLE = '<li class="ide-console-empty">Nothing logged yet. Add <code>console.log("hi")</code> inside a &lt;script&gt; and press Run.</li>';

  function initEditor(root) {
    var input = root.querySelector("[data-code-input]");
    var frame = root.querySelector("[data-code-output]");
    var hl = root.querySelector("[data-code-hl]");
    var gut = root.querySelector("[data-code-gutter]");
    var con = root.querySelector("[data-console]");
    if (!input || !frame) return;
    if (!hl || !gut || !con) { initLegacy(root, input, frame); return; }

    var status = root.querySelector("[data-code-status]");
    var count = root.querySelector("[data-console-count]");
    var page = document.querySelector("[data-tut-page='lesson'][data-lesson-id]");
    var saveKey = page ? "csa_tut_code_" + page.getAttribute("data-lesson-id") : null;
    var original = input.value;
    var token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    var logs = 0, errors = 0, trapTab = true;

    function setStatus(t) { if (status) status.textContent = t; }

    var saved = saveKey ? store(saveKey) : null;
    if (saved && saved !== original) {
      input.value = saved;
      setStatus("Restored your last edit. Reset brings back the original.");
    }

    function paint() {
      hl.innerHTML = hlHtml(input.value) + "\n";
      gutter(gut, input.value);
    }

    var SHIM = "<script>(function(){var T=" + JSON.stringify(token) + ";" +
      "function f(x){try{if(typeof x==='string')return x;if(x instanceof Error)return x.name+': '+x.message;var j=JSON.stringify(x);return j===undefined?String(x):j;}catch(e){return String(x);}}" +
      "function s(t,a){try{parent.postMessage({csa:T,t:t,m:[].map.call(a,f).join(' ')},'*');}catch(e){}}" +
      "['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);if(o)o.apply(console,arguments);};});" +
      "window.addEventListener('error',function(e){s('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')]);});})();<\/script>";

    function withShim(code) {
      var m = /<head[^>]*>/i.exec(code) || /<html[^>]*>/i.exec(code) || /<!doctype[^>]*>/i.exec(code);
      if (m) { var at = m.index + m[0].length; return code.slice(0, at) + SHIM + code.slice(at); }
      return SHIM + code;
    }

    function clearConsole() {
      logs = 0; errors = 0;
      con.innerHTML = EMPTY_CONSOLE;
      if (count) { count.hidden = true; count.classList.remove("is-error"); }
    }

    function render(flash) {
      clearConsole();
      frame.srcdoc = withShim(input.value);
      if (flash) {
        frame.classList.remove("just-ran"); void frame.offsetWidth; frame.classList.add("just-ran");
        setStatus("Ran your code.");
      }
    }

    window.addEventListener("message", function (e) {
      if (e.source !== frame.contentWindow || !e.data || e.data.csa !== token) return;
      var empty = con.querySelector(".ide-console-empty");
      if (empty) con.removeChild(empty);
      var type = /^(log|info|warn|error)$/.test(e.data.t) ? e.data.t : "log";
      var li = document.createElement("li");
      li.className = "ide-log ide-log-" + type;
      li.textContent = String(e.data.m).slice(0, 2000);
      con.appendChild(li);
      logs++; if (type === "error") errors++;
      if (count) { count.hidden = false; count.textContent = logs; count.classList.toggle("is-error", errors > 0); }
      while (con.children.length > 200) con.removeChild(con.firstChild);
    });

    root.querySelectorAll("[data-out-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        var which = b.getAttribute("data-out-tab");
        root.querySelectorAll("[data-out-tab]").forEach(function (o) { o.setAttribute("aria-selected", String(o === b)); });
        frame.hidden = which !== "preview";
        con.hidden = which !== "console";
      });
    });

    var timer;
    input.addEventListener("input", function () {
      paint();
      clearTimeout(timer);
      timer = setTimeout(function () {
        render(false);
        var same = input.value === original;
        if (saveKey) store(saveKey, same ? null : input.value);
        setStatus(same ? "Edit the code. The preview updates as you type." : "Your edit is saved on this device.");
      }, 350);
    });
    input.addEventListener("scroll", function () {
      hl.scrollTop = input.scrollTop; hl.scrollLeft = input.scrollLeft;
      gut.scrollTop = input.scrollTop;
    });
    input.addEventListener("mousedown", function () { trapTab = true; });

    var VOID = /^<(br|hr|img|input|meta|link|area|base|col|embed|source|track|wbr)\b/i;
    input.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); render(true); return; }
      if (e.key === "Escape") {
        if (root.classList.contains("ide-full")) { toggleFull(false); return; }
        trapTab = false; setStatus("Tab now moves focus. Click the editor to indent again.");
        return;
      }
      var s = input.selectionStart, en = input.selectionEnd, v = input.value;
      if (e.key === "Tab" && trapTab) {
        e.preventDefault();
        if (e.shiftKey) {
          var ls = v.lastIndexOf("\n", s - 1) + 1;
          if (v.substr(ls, 2) === "  ") {
            input.value = v.slice(0, ls) + v.slice(ls + 2);
            input.selectionStart = input.selectionEnd = Math.max(ls, s - 2);
          }
        } else {
          input.value = v.slice(0, s) + "  " + v.slice(en);
          input.selectionStart = input.selectionEnd = s + 2;
        }
        input.dispatchEvent(new Event("input"));
      } else if (e.key === "Enter" && !e.shiftKey && !e.altKey) {
        var lineStart = v.lastIndexOf("\n", s - 1) + 1;
        var indent = /^[ \t]*/.exec(v.slice(lineStart, s))[0];
        var before = v.slice(lineStart, s).trim();
        var opensTag = /^<[A-Za-z][^>]*>$/.test(before) && !/\/>$/.test(before) && !VOID.test(before) && before.indexOf("</") === -1;
        if (/[{(\[]$/.test(before) || opensTag) indent += "  ";
        e.preventDefault();
        input.value = v.slice(0, s) + "\n" + indent + v.slice(en);
        input.selectionStart = input.selectionEnd = s + 1 + indent.length;
        input.dispatchEvent(new Event("input"));
      }
    });

    var runBtn = root.querySelector("[data-code-run]");
    if (runBtn) runBtn.addEventListener("click", function () { render(true); });

    var resetBtn = root.querySelector("[data-code-reset]");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      input.value = original; paint(); render(true);
      if (saveKey) store(saveKey, null);
      setStatus("Back to the original example.");
      input.focus();
    });

    var copyBtn = root.querySelector("[data-code-copy]");
    if (copyBtn) copyBtn.addEventListener("click", function () { copyText(input.value, copyBtn); });

    var expBtn = root.querySelector("[data-code-expand]");
    function toggleFull(on) {
      root.classList.toggle("ide-full", on);
      document.documentElement.classList.toggle("ide-lock", on);
      if (expBtn) {
        expBtn.setAttribute("aria-pressed", String(on));
        expBtn.querySelector("span").textContent = on ? "Exit" : "Expand";
      }
      input.focus();
    }
    if (expBtn) expBtn.addEventListener("click", function () { toggleFull(!root.classList.contains("ide-full")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("ide-full") && document.activeElement !== input) toggleFull(false);
    });

    paint();
    render(false);
  }

  /* ------------------------------------------------------------------ */
  /* Read-only examples and code blocks in the lesson body                */
  /* ------------------------------------------------------------------ */
  function initView(root) {
    var src = root.querySelector("[data-code-src]");
    var gut = root.querySelector("[data-code-gutter]");
    if (!src) return;
    var code = src.textContent.replace(/\n$/, "");
    src.innerHTML = hlCode(code, root.getAttribute("data-lang") || "");
    if (gut) gutter(gut, code);
    var copyBtn = root.querySelector("[data-code-copy]");
    if (copyBtn) copyBtn.addEventListener("click", function () { copyText(code, copyBtn); });
  }

  var COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg><span>Copy</span>';

  function initBodyBlocks() {
    var page = document.querySelector("[data-tut-page='lesson']");
    if (!page) return;
    var lang = page.getAttribute("data-lang") || "";
    page.querySelectorAll("[data-tut-body] pre").forEach(function (pre) {
      var code = pre.querySelector("code") || pre;
      var text = code.textContent;
      var l = lang;
      if (/^\s*</.test(text)) l = "html";
      else if (lang === "html" || lang === "css") l = /\{[\s\S]*:/.test(text) ? "css" : "html";
      code.innerHTML = hlCode(text, l);
      pre.classList.add("tut-pre");
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "tut-pre-copy"; btn.setAttribute("aria-label", "Copy code");
      btn.innerHTML = COPY_ICON;
      btn.addEventListener("click", function () { copyText(text, btn); });
      pre.appendChild(btn);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-code-editor]").forEach(initEditor);
    document.querySelectorAll("[data-code-view]").forEach(initView);
    initBodyBlocks();
  });
})();
