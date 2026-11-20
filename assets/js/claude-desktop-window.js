const examples = document.querySelectorAll(".claude-window[data-claude-animate]");

if (examples.length && "IntersectionObserver" in window) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle("is-animating", isIntersecting && !reducedMotion.matches);
    });
  }, { threshold: 0.35 });

  function syncMotionPreference() {
    observer.disconnect();
    examples.forEach((example) => {
      example.classList.remove("is-animating");
      if (!reducedMotion.matches) observer.observe(example);
    });
  }

  syncMotionPreference();
  reducedMotion.addEventListener("change", syncMotionPreference);
}
