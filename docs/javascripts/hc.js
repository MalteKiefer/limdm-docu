// The search boxes in the header band open Material's search dialog and put the
// cursor into its input, by mouse and by keyboard (Enter or Space).
(function () {
  function open() {
    var toggle = document.getElementById("__search");
    var input = document.querySelector(".md-search__input");
    if (!toggle || !input) return;
    toggle.checked = true;
    toggle.dispatchEvent(new Event("change"));
    requestAnimationFrame(function () {
      input.focus();
    });
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-hc-search]")) {
      e.preventDefault();
      open();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("[data-hc-search]") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      open();
    }
  });
})();
