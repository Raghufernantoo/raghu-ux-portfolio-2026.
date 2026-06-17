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
  let galleryMaxTravel = 0;
  const galleryScrollRatio = 0.58;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  const measureGallery = () => {
    if (!gallery || !gallerySticky || !galleryStage || !galleryCards.length || window.innerWidth <= 760) {
      gallery?.style.removeProperty("height");
      galleryMaxTravel = 0;
      return;
    }

    const lastCard = galleryCards[galleryCards.length - 1];
    const endInset = Math.max(32, window.innerWidth * 0.06);
    galleryMaxTravel = Math.max(
      0,
      lastCard.offsetLeft + lastCard.offsetWidth - (window.innerWidth - endInset)
    );

    const scrollDistance = Math.ceil(galleryMaxTravel * galleryScrollRatio);
    gallery.style.height = `${gallerySticky.offsetHeight + scrollDistance}px`;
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
      galleryStage.style.setProperty("--gallery-track-x", `${-galleryCurrentProgress * galleryMaxTravel}px`);

      const activeIndex = Math.min(
        galleryCards.length - 1,
        Math.max(0, Math.round(galleryCurrentProgress * (galleryCards.length - 1)))
      );

      galleryCards.forEach((card, index) => {
        const distance = Math.abs(index - activeIndex);
        card.style.setProperty("--gallery-scale", distance === 0 ? "1.025" : "0.96");
        card.style.setProperty("--gallery-rz", `${(index % 2 === 0 ? -1 : 1) * Math.min(distance + 1, 2) * 1.2}deg`);
        card.style.opacity = distance > 2 ? "0.5" : "1";
        card.classList.toggle("is-active", index === activeIndex);
      });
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
