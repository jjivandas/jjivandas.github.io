// Site-wide behavior, loaded on every page by src/_includes/layouts/base.njk.

// Dark mode toggle: the site is light by default; clicking flips light/dark and remembers the choice.
(function () {
  var button = document.querySelector(".theme-toggle");
  if (!button) return;
  var root = document.documentElement;

  button.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
  });
})();

// Tabs: any [data-tabs] block with .tab-button[data-tab] and matching .tab-panel[data-panel].
document.querySelectorAll("[data-tabs]").forEach(function (container) {
  var buttons = container.querySelectorAll(".tab-button");
  var panels = container.querySelectorAll(".tab-panel");
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var target = button.getAttribute("data-tab");
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-selected", btn === button ? "true" : "false");
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-panel") !== target;
      });
    });
  });
});

// Book shelf: clicking a spine opens that book's pop-up (<dialog>); click outside, ×, or Esc closes it.
document.querySelectorAll("[data-library]").forEach(function (library) {
  library.querySelectorAll(".spine").forEach(function (spine) {
    spine.addEventListener("click", function () {
      var dialog = document.getElementById("book-" + spine.getAttribute("data-book"));
      if (dialog) dialog.showModal();
    });
  });
  library.querySelectorAll(".book-dialog").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      // A click on the dark backdrop lands on the dialog element itself
      if (event.target === dialog || event.target.hasAttribute("data-close")) dialog.close();
    });
  });
});
