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
