const toggle = document.querySelector(".nav-menu-toggle");
const nav = document.getElementById(toggle.getAttribute("aria-controls"));
const header = toggle.closest("header");

const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
const closeMenu = () => toggle.setAttribute("aria-expanded", "false");

toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(!isOpen())));

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isOpen()) {
    event.preventDefault();
    closeMenu();
    toggle.focus();
  }
});

header.addEventListener("focusout", ({ relatedTarget }) => {
  if (relatedTarget && !header.contains(relatedTarget)) closeMenu();
});

nav.addEventListener("click", ({ target }) => {
  const link = target.closest("a");
  if (isOpen() && link) {
    // Let the browser move focus to the destination when the menu closes.
    document.getElementById(link.hash.slice(1))?.setAttribute("tabindex", "-1");
    closeMenu();
  }
});

toggle.hidden = false;
