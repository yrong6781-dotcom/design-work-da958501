"use strict";

const casePage = document.body;
const caseHeader = document.querySelector(".case-header");
const caseMain = document.querySelector(".case-main");
const menu = document.querySelector(".case-menu");
const chapters = document.querySelector(".case-chapters");
const layoutSwitch = document.querySelector(".case-layout");
const chapterLinks = Array.from(chapters.querySelectorAll("[data-chapter]"));
const sections = chapterLinks.map((link) => document.getElementById(link.hash.slice(1)));
casePage.classList.add("case-ready");
layoutSwitch.hidden = false;
menu.hidden = false;

function setMenuOpen(open) {
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenuOpen(menu.getAttribute("aria-expanded") === "false"));

chapters.addEventListener("click", (event) => {
  const link = event.target.closest("[data-chapter]");
  if (!link) return;
  setMenuOpen(false);
  menu.focus({ preventScroll: true });
});

document.addEventListener("click", (event) => {
  if (!caseHeader.contains(event.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menu.focus();
  }
});

let scrollFrame = 0;
let activeChapter = -1;

function updateReadingPosition() {
  scrollFrame = 0;
  const headerHeight = caseHeader.offsetHeight;
  const marker = Math.max(headerHeight + 36, window.innerHeight * 0.24);
  let nextChapter = 0;
  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top > marker) break;
    nextChapter = index;
  }
  if (activeChapter !== nextChapter) {
    if (activeChapter >= 0) chapterLinks[activeChapter].removeAttribute("aria-current");
    chapterLinks[nextChapter].setAttribute("aria-current", "location");
    activeChapter = nextChapter;
  }
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  caseHeader.style.setProperty("--case-progress", Math.min(1, Math.max(0, window.scrollY / maxScroll)));
}

function queueReadingPosition() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateReadingPosition);
}

window.addEventListener("scroll", queueReadingPosition, { passive: true });
window.addEventListener("resize", queueReadingPosition);
if ("ResizeObserver" in window) new ResizeObserver(queueReadingPosition).observe(caseMain);
updateReadingPosition();

layoutSwitch.addEventListener("click", () => {
  const currentSection = sections[activeChapter];
  const artMode = casePage.classList.toggle("case-show-art");
  layoutSwitch.setAttribute("aria-pressed", String(artMode));
  layoutSwitch.textContent = artMode ? "切换易读版" : "查看原版排版";
  currentSection.scrollIntoView({ behavior: "instant", block: "start" });
  queueReadingPosition();
});

// Match the other cases' cover zoom on browsers without a shared transition.
if ("onpagereveal" in window) {
  window.addEventListener("pagereveal", (event) => {
    if (!event.viewTransition) {
      document.documentElement.classList.add("enter-zoom");
      return;
    }
    event.viewTransition.ready.catch(() => {});
    event.viewTransition.finished.catch(() => {});
  }, { once: true });
} else {
  document.documentElement.classList.add("enter-zoom");
}

const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
if (motionPreference.matches && "IntersectionObserver" in window) {
  casePage.classList.add("br-motion-ready");
  const motionObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("br-motion-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });

  for (const layer of caseMain.querySelectorAll("[data-br-motion]")) {
    motionObserver.observe(layer);
  }
}

const layoutPreference = window.matchMedia("(max-width: 767px)");
layoutPreference.addEventListener("change", () => {
  if (layoutPreference.matches) return;
  casePage.classList.remove("case-show-art");
  layoutSwitch.setAttribute("aria-pressed", "false");
  layoutSwitch.textContent = "查看原版排版";
});
