// Sign-in / sign-up niceties: show/hide password and marking fields that
// already have a value (for autofill styling). No form behaviour changes.
(function () {
  "use strict";
  document.querySelectorAll("[data-pw-toggle]").forEach(function (btn) {
    var input = btn.parentNode.querySelector("input");
    if (!input) return;
    btn.addEventListener("click", function () {
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.classList.toggle("is-on", show);
      input.focus();
    });
  });
  var first = document.querySelector(".auth2-form .has-error input, .auth2-form input:not([type=hidden]):not([type=checkbox])");
  if (first && window.matchMedia("(min-width: 900px)").matches) first.focus({ preventScroll: true });
})();
