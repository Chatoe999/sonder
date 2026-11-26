/* Sonder — interactions. No dependencies, no build step. */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- header: solid on scroll + reading progress ---------- */
  const header = $("[data-header]");
  const progress = $("[data-progress]");
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;

      updateChapter();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $("[data-burger]");
  const menu = $("[data-menu]");
  const focusablesInMenu = () =>
    $$('a[href], button:not([disabled])', menu).filter((el) => el.offsetParent !== null);

  const openMenu = () => {
    menu.inert = false;
    menu.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    document.body.classList.add("is-locked");
    window.setTimeout(() => {
      if (!menu.classList.contains("is-open")) return;
      const first = focusablesInMenu()[0];
      if (first) first.focus({ preventScroll: true });
    }, 60);
  };

  const closeMenu = ({ restore = true } = {}) => {
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("is-locked");
    if (restore) burger.focus({ preventScroll: true });
    window.setTimeout(() => {
      if (!menu.classList.contains("is-open")) menu.inert = true;
    }, 350);
  };

  burger.addEventListener("click", () => {
    if (menu.classList.contains("is-open")) closeMenu();
    else openMenu();
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu({ restore: false });
  });

  document.addEventListener("keydown", (event) => {
    if (!menu.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;
    const items = focusablesInMenu();
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.matchMedia("(min-width: 860px)").addEventListener("change", (event) => {
    if (event.matches && menu.classList.contains("is-open")) closeMenu({ restore: false });
  });

  /* ---------- reveal on scroll ---------- */
  const revealItems = $$("[data-reveal]");

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- chapters: active index ---------- */
  const chapters = $$("[data-chapter]");
  const chapterNum = $("[data-chapter-num]");
  const chapterLinks = $$("[data-chapter-link]");
  let activeChapter = -1;

  function updateChapter() {
    if (!chapters.length) return;

    const line = window.innerHeight * 0.42;
    let current = 0;

    chapters.forEach((chapter, index) => {
      if (chapter.getBoundingClientRect().top <= line) current = index;
    });

    if (current === activeChapter) return;
    activeChapter = current;

    chapterNum.textContent = String(current + 1).padStart(2, "0");
    chapterLinks.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  /* ---------- quiet mode toggle ---------- */
  const quiet = $("[data-quiet]");
  if (quiet) {
    const modeButtons = $$("[data-quiet-mode]", quiet);

    modeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const focus = button.dataset.quietMode === "focus";
        quiet.classList.toggle("is-focus", focus);
        modeButtons.forEach((item) => {
          item.setAttribute("aria-pressed", String(item === button));
        });
      });
    });
  }

  /* ---------- newsletter ---------- */
  const form = $("[data-subscribe]");
  if (form) {
    const input = $("input", form);
    const status = $("[data-subscribe-status]", form);

    const setStatus = (message, state) => {
      status.textContent = message;
      if (state) status.dataset.state = state;
      else delete status.dataset.state;
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = input.value.trim();

      if (!value) {
        setStatus("An email address, please — that is the whole form.", "error");
        input.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        setStatus("That address looks incomplete. Mind checking it?", "error");
        input.focus();
        return;
      }

      setStatus("You’re on the list. The first letter arrives on the 1st.");
      form.reset();
    });

    input.addEventListener("input", () => {
      if (status.textContent) setStatus("");
    });
  }

  /* ---------- footer year ---------- */
  const year = $("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  onScroll();
})();
