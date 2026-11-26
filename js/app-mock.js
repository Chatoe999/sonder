/* A tiny typewriter for the hero app mock. Purely decorative. */
(() => {
  "use strict";

  const el = document.querySelector("[data-typewriter]");
  if (!el) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phrases = [
    "what did I decide about pricing?",
    "find the quote about attention",
    "summarise this week in 3 lines",
    "who mentioned the Lisbon studio?",
  ];

  if (reduceMotion.matches) {
    el.textContent = phrases[0];
    return;
  }

  const caret = document.createElement("span");
  caret.className = "app__type-caret";
  caret.setAttribute("aria-hidden", "true");
  el.after(caret);

  let phrase = 0;
  let chars = 0;
  let deleting = false;
  let timer = null;
  let started = false;

  const schedule = (delay) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(tick, delay);
  };

  const tick = () => {
    if (document.hidden) return;

    const text = phrases[phrase];

    if (!deleting) {
      chars += 1;
      el.textContent = text.slice(0, chars);

      if (chars === text.length) {
        deleting = true;
        schedule(2100);
        return;
      }

      schedule(46 + Math.random() * 40);
      return;
    }

    chars -= 1;
    el.textContent = text.slice(0, chars);

    if (chars === 0) {
      deleting = false;
      phrase = (phrase + 1) % phrases.length;
      schedule(520);
      return;
    }

    schedule(26);
  };

  const start = () => {
    if (started) return;
    started = true;
    el.textContent = "";
    schedule(700);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
  } else {
    start();
  }

  document.addEventListener("visibilitychange", () => {
    if (!started) return;
    if (document.hidden) window.clearTimeout(timer);
    else schedule(400);
  });
})();
