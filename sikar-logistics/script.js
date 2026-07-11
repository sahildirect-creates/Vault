/* ============================================================
   Sachin Transport, Sikar — interactivity
   Reads CONFIG (defined in index.html) and wires up all the
   call / WhatsApp / contact elements from a single source.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.CONFIG || {};
  var tel = "tel:+" + (cfg.phone || "");
  var waHref =
    "https://wa.me/" + (cfg.whatsapp || "") +
    "?text=" + encodeURIComponent(cfg.waMessage || "Hi, I need a truck.");

  // Wire up every element flagged with data-tel / data-wa
  function setAll(selector, attr, value) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute(attr, value);
  }
  setAll("[data-tel]", "href", tel);
  setAll("[data-wa]", "href", waHref);

  // Display phone number text where requested
  var telText = document.querySelectorAll("[data-tel-text]");
  for (var i = 0; i < telText.length; i++) {
    telText[i].textContent = "Call: " + (cfg.phoneDisplay || "");
  }

  // Address text
  var addr = document.querySelectorAll("[data-address]");
  for (var j = 0; j < addr.length; j++) {
    if (cfg.address) addr[j].textContent = cfg.address;
  }

  // Current year in footer
  var yearEls = document.querySelectorAll("[data-year]");
  var year = new Date().getFullYear();
  for (var k = 0; k < yearEls.length; k++) yearEls[k].textContent = year;

  // Quote form → open WhatsApp with a pre-filled, structured message
  var form = document.querySelector("[data-quote-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var msg =
        "Hi Sachin Transport, I need a truck quote.\n" +
        "From: " + (data.get("from") || "-") + "\n" +
        "To: " + (data.get("to") || "-") + "\n" +
        "Goods/Load: " + (data.get("goods") || "-") + "\n" +
        "My mobile: " + (data.get("phone") || "-");
      var url =
        "https://wa.me/" + (cfg.whatsapp || "") +
        "?text=" + encodeURIComponent(msg);
      window.open(url, "_blank", "noopener");
    });
  }
})();
