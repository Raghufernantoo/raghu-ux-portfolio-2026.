const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const cursor = document.querySelector(".motion-cursor");
const loader = document.querySelector(".motion-loader");
const portrait = document.querySelector(".motion-portrait");
const revealElements = [...document.querySelectorAll(".motion-reveal, .motion-section")];
const heroSection = document.querySelector(".hero-section");

window.addEventListener("load", () => {
  loader?.classList.add("is-hidden");
  document.documentElement.classList.add("is-loaded");
});

if (reduceMotion) {
  loader?.classList.add("is-hidden");
  revealElements.forEach((element) => element.classList.add("is-visible"));
  document.documentElement.classList.add("is-loaded");
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -10% 0px" }
  );

  revealElements.forEach((element) => revealObserver.observe(element));

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let cursorX = pointerX;
  let cursorY = pointerY;
  let heroProgress = 0;

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  });

  document.querySelectorAll("a, button, .featured-project, .digital-card").forEach((element) => {
    element.addEventListener("pointerenter", () => cursor?.classList.add("is-active"));
    element.addEventListener("pointerleave", () => cursor?.classList.remove("is-active"));
  });

  const updateScroll = () => {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    heroProgress = Math.max(0, Math.min(1, -rect.top / Math.max(window.innerHeight, 1)));
  };

  const animate = () => {
    cursorX += (pointerX - cursorX) * 0.14;
    cursorY += (pointerY - cursorY) * 0.14;

    if (cursor) cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    if (portrait) {
      const lift = heroProgress * -120;
      const scale = 1 - heroProgress * 0.08;
      portrait.style.transform = `translate3d(0, ${lift}px, 0) scale(${scale})`;
      portrait.style.opacity = `${1 - heroProgress * 0.2}`;
    }

    requestAnimationFrame(animate);
  };

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  animate();
}
