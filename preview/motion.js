const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const loader = document.querySelector(".motion-loader");
const cursor = document.querySelector(".motion-cursor");
const portrait = document.querySelector(".motion-portrait");
const toolImages = [...document.querySelectorAll(".tools-list img")];
const revealElements = [...document.querySelectorAll(".motion-reveal, .motion-section")];
const processSection = document.querySelector(".process-stack");
const processCards = [...document.querySelectorAll(".process-card")];
const processCurrent = document.querySelector(".process-current");
const processRail = document.querySelector(".process-rail");
const gallery = document.querySelector(".project-gallery");
const gallerySticky = document.querySelector(".project-gallery-sticky");
const galleryStage = document.querySelector(".project-gallery-stage");
const galleryCards = [...document.querySelectorAll(".gallery-card")];
const galleryCurrent = document.querySelector(".gallery-current");
const galleryDots = [...document.querySelectorAll("[data-gallery-index]")];
const galleryNavButtons = [...document.querySelectorAll("[data-gallery-nav]")];

window.addEventListener("load", () => {
  loader?.classList.add("is-hidden");

  if (reduceMotion) {
    document.documentElement.classList.add("is-loaded", "is-reveal-complete");
    return;
  }

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => document.documentElement.classList.add("is-loaded"));
  });

  window.setTimeout(() => {
    document.documentElement.classList.add("is-reveal-complete");
  }, 1700);
});

if (reduceMotion) {
  loader?.classList.add("is-hidden");
  revealElements.forEach((element) => element.classList.add("is-visible"));
  toolImages.forEach((image) => image.classList.add("is-visible"));
  processCards[0]?.classList.add("is-active");
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.13, rootMargin: "0px 0px -8% 0px" }
  );

  revealElements.forEach((element) => revealObserver.observe(element));

  const toolsObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      toolImages.forEach((image, index) => {
        image.style.transitionDelay = `${index * 70}ms`;
        image.classList.add("is-visible");
      });
      toolsObserver.disconnect();
    },
    { threshold: 0.25 }
  );

  if (toolImages[0]) toolsObserver.observe(toolImages[0].parentElement);

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let cursorX = pointerX;
  let cursorY = pointerY;
  let portraitX = 0;
  let portraitY = 0;
  let targetPortraitX = 0;
  let targetPortraitY = 0;
  let galleryTargetProgress = 0;
  let galleryCurrentProgress = 0;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  const measureGallery = () => {
    if (!gallery || !gallerySticky || !galleryStage || !galleryCards.length || window.innerWidth <= 760) {
      gallery?.style.removeProperty("height");
      return;
    }

    const scrollDistance = Math.round(window.innerHeight * Math.max(2.6, galleryCards.length * 0.54));
    gallery.style.height = `${gallerySticky.offsetHeight + scrollDistance}px`;
  };

  const scrollToGalleryIndex = (index) => {
    if (!gallery || !gallerySticky || window.innerWidth <= 760 || galleryCards.length <= 1) return;

    const stickyTop = Number.parseFloat(getComputedStyle(gallerySticky).top) || 0;
    const stickyHeight = gallerySticky.offsetHeight || window.innerHeight;
    const distance = Math.max(gallery.offsetHeight - stickyHeight, 1);
    const progress = clamp(index / (galleryCards.length - 1));
    const targetTop = gallery.offsetTop - stickyTop + progress * distance;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;

    if (!portrait || window.innerWidth <= 900) return;
    const rect = portrait.getBoundingClientRect();
    const isNearPortrait =
      event.clientX >= rect.left - 80 &&
      event.clientX <= rect.right + 80 &&
      event.clientY >= rect.top - 80 &&
      event.clientY <= rect.bottom + 80;

    if (isNearPortrait) {
      targetPortraitX = Math.max(-10, Math.min(10, ((event.clientX - rect.left) / rect.width - 0.5) * 20));
      targetPortraitY = Math.max(-10, Math.min(10, ((event.clientY - rect.top) / rect.height - 0.5) * 20));
    } else {
      targetPortraitX = 0;
      targetPortraitY = 0;
    }
  });

  document.querySelectorAll("a, button, .gallery-card, .process-card").forEach((element) => {
    element.addEventListener("pointerenter", () => cursor?.classList.add("is-active"));
    element.addEventListener("pointerleave", () => cursor?.classList.remove("is-active"));
  });

  galleryDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = Number.parseInt(dot.dataset.galleryIndex || "0", 10);
      scrollToGalleryIndex(index);
    });
  });

  galleryNavButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const currentIndex = Math.min(galleryCards.length - 1, Math.max(0, Math.round(galleryTargetProgress * (galleryCards.length - 1))));
      const direction = button.dataset.galleryNav === "next" ? 1 : -1;
      scrollToGalleryIndex(Math.min(galleryCards.length - 1, Math.max(0, currentIndex + direction)));
    });
  });

  const updateScrollStory = () => {
    if (processSection && processCards.length) {
      const rect = processSection.getBoundingClientRect();
      const distance = Math.max(processSection.offsetHeight - window.innerHeight, 1);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      const activeIndex = Math.min(processCards.length - 1, Math.max(0, Math.round(progress * (processCards.length - 1))));

      processCards.forEach((card, index) => card.classList.toggle("is-active", index === activeIndex));
      if (processCurrent) processCurrent.textContent = `${String(activeIndex + 1).padStart(2, "0")} / 05`;
      processRail?.style.setProperty("--process-progress", Math.max(0.02, progress));
    }

    if (gallery && galleryCards.length && window.innerWidth > 760) {
      const rect = gallery.getBoundingClientRect();
      const stickyTop = gallerySticky ? Number.parseFloat(getComputedStyle(gallerySticky).top) || 0 : 0;
      const stickyHeight = gallerySticky?.offsetHeight || window.innerHeight;
      const distance = Math.max(gallery.offsetHeight - stickyHeight, 1);
      galleryTargetProgress = clamp((stickyTop - rect.top) / distance);
    } else if (window.innerWidth <= 760) {
      galleryTargetProgress = 0;
      galleryCurrentProgress = 0;
      galleryCards.forEach((card) => {
        card.style.opacity = "";
        card.classList.remove("is-active");
      });
    }
  };

  const animate = () => {
    cursorX += (pointerX - cursorX) * 0.14;
    cursorY += (pointerY - cursorY) * 0.14;
    portraitX += (targetPortraitX - portraitX) * 0.08;
    portraitY += (targetPortraitY - portraitY) * 0.08;
    galleryCurrentProgress += (galleryTargetProgress - galleryCurrentProgress) * 0.18;

    if (galleryTargetProgress > 0.985) {
      galleryCurrentProgress = 1;
    } else if (galleryTargetProgress < 0.002) {
      galleryCurrentProgress = 0;
    }

    if (cursor) cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    if (portrait) {
      portrait.style.setProperty("--portrait-x", `${portraitX}px`);
      portrait.style.setProperty("--portrait-y", `${portraitY}px`);
    }

    if (gallery && galleryStage && galleryCards.length && window.innerWidth > 760) {
      const cardProgress = galleryCurrentProgress * (galleryCards.length - 1);
      const activeIndex = Math.min(galleryCards.length - 1, Math.max(0, Math.round(cardProgress)));

      galleryCards.forEach((card, index) => {
        const offset = index - cardProgress;
        const absOffset = Math.abs(offset);
        const isPast = offset < 0;
        const stackDepth = Math.max(0, offset);
        const pastProgress = Math.min(absOffset, 1.25);
        const x = isPast ? Math.sin(index * 1.7) * 18 : 0;
        const y = isPast ? -pastProgress * window.innerHeight * 0.72 : Math.min(stackDepth, 7) * 34;
        const scale = isPast ? 1 + pastProgress * 0.06 : Math.max(0.8, 1 - stackDepth * 0.018);
        const rotate = isPast ? Math.sin(index + 1) * pastProgress * 2 : Math.sin(index) * Math.min(stackDepth, 5) * 0.42;
        const opacity = isPast ? Math.max(0, 1 - Math.max(0, absOffset - 0.2) * 1.18) : Math.max(0.24, 1 - Math.max(0, stackDepth - 6) * 0.18);
        const zIndex = isPast ? Math.round(140 - pastProgress * 60) : Math.round(120 - stackDepth * 6);

        card.style.setProperty("--gallery-x", `${x}px`);
        card.style.setProperty("--gallery-y", `${y}px`);
        card.style.setProperty("--gallery-scale", scale.toFixed(3));
        card.style.setProperty("--gallery-rz", `${rotate.toFixed(2)}deg`);
        card.style.setProperty("--gallery-blur", `${Math.min(Math.max(0, absOffset - 0.1) * 0.55, 2.2).toFixed(2)}px`);
        card.style.setProperty("--gallery-z", String(zIndex));
        card.style.opacity = String(opacity);
        card.classList.toggle("is-active", index === activeIndex);
      });

      if (galleryCurrent) galleryCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
      galleryDots.forEach((dot, index) => dot.classList.toggle("is-active", index === activeIndex));
    }

    requestAnimationFrame(animate);
  };

  window.addEventListener("scroll", updateScrollStory, { passive: true });
  window.addEventListener("resize", () => {
    measureGallery();
    updateScrollStory();
  });
  measureGallery();
  window.requestAnimationFrame(measureGallery);
  updateScrollStory();
  animate();
}
