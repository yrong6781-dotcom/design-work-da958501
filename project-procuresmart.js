"use strict";

if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    "IntersectionObserver" in window) {
  const scenes = document.querySelector(".nhs-pages");
  const readyImages = new WeakMap();

  function preloadScene(scene) {
    if (!readyImages.has(scene)) {
      const images = Array.from(scene.querySelectorAll("img"), (image) => {
        image.loading = "eager";
        return image.decode();
      });
      readyImages.set(scene, Promise.allSettled(images));
    }
    return readyImages.get(scene);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const trigger = entry.target;
      const scene = trigger.closest(".nhs-scene");
      const showSummary = trigger.dataset.nhsReveal === "summary";

      observer.unobserve(trigger);
      preloadScene(scene).then(() => {
        scene.classList.add("nhs-scene-in");
        if (showSummary) scene.classList.add("nhs-summary-in");
      });
    }
  }, { rootMargin: "0px 0px -10% 0px" });

  scenes.classList.add("nhs-motion-ready");
  for (const trigger of scenes.querySelectorAll("[data-nhs-reveal]")) {
    observer.observe(trigger);
  }
}
