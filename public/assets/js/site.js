/* polok.no: progressive enhancement. All content works without this file. */
(() => {
  const root = document.documentElement;
  window.__polok = true;

  // The failsafe in <head> drops .js if this file was too slow; then there is nothing to enhance.
  if (!root.classList.contains("js")) return;

  /* 1. Entrance: start once the brand font is in (or after 700 ms), so lines never jump. */
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const ready = Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 700))]);
  ready.then(() => requestAnimationFrame(() => root.classList.add("is-ready")));

  /* 2. The slider. The site is one pinned screen, and each screen of scrolling is one step:
        0 the intro, 1-4 the services, 5 how I work, 6 about, 7 contact, 8 the card.
        The step on screen sets the ending of the sentence, the knob and the part beside it. */
  const story = document.querySelector(".story");
  const stage = document.querySelector(".story__stage");
  const marks = [...document.querySelectorAll(".story__mark")];
  const endings = [...document.querySelectorAll(".phrase__item")];
  const items = [...document.querySelectorAll(".panel__item")];
  const stops = [...document.querySelectorAll(".slider__stop")];
  const slider = document.querySelector(".slider");
  const rail = document.querySelector(".slider__rail");
  const label = document.querySelector(".slider__label");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const last = marks.length - 1; // the card
  let current = 0;
  let stopY = []; // where the knob rests: beside the label, then beside each name
  let dragging = false;
  let aim = 0;

  // The screen is pinned only when the steps are laid out (JavaScript on, and the screen tall enough).
  const pinned = () => marks.length > 1 && marks[1].offsetParent !== null;
  const clampTo = (list, step) => Math.min(step, list.length - 1);

  // Only the outgoing and incoming items animate; the others jump out of sight.
  const roll = (list, next, prev) => {
    list.forEach((el, i) => {
      el.classList.toggle("is-instant", i !== prev && i !== next);
      el.dataset.pos = i < next ? "above" : i > next ? "below" : "current";
    });
  };

  const placeKnob = (y = stopY[clampTo(stopY, current)]) => {
    if (!rail || y === undefined) return;
    const len = stopY[stopY.length - 1] - stopY[0];
    rail.style.setProperty("--y", `${y}px`);
    rail.style.setProperty("--f", len ? (y - stopY[0]) / len : 0);
  };

  const measure = () => {
    if (!rail || !label) return;
    const base = rail.getBoundingClientRect().top;
    stopY = [label, ...stops].map((el) => {
      const box = el.getBoundingClientRect();
      return box.top + box.height / 2 - base;
    });
    rail.style.setProperty("--top", `${stopY[0]}px`);
    rail.style.setProperty("--len", `${stopY[stopY.length - 1] - stopY[0]}px`);
    if (!dragging) placeKnob();
  };

  const show = (next) => {
    if (next === current) return;
    roll(endings, clampTo(endings, next), clampTo(endings, current));
    roll(items, clampTo(items, next), clampTo(items, current));
    stops.forEach((stop, i) => {
      if (i === next - 1) stop.setAttribute("aria-current", "true");
      else stop.removeAttribute("aria-current");
    });
    if (story) story.classList.toggle("is-card", next === last);
    current = next;
    if (!dragging) placeKnob();
  };

  const goTo = (step, instant) => {
    const mark = marks[step];
    if (!mark) return;
    window.scrollTo({ top: mark.getBoundingClientRect().top + window.scrollY, behavior: instant || calm.matches ? "instant" : "smooth" });
  };

  if (marks.length && endings.length) {
    // The reading line runs across the middle of the screen, and one step always covers it.
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) show(marks.indexOf(entry.target));
        }
      },
      { rootMargin: "-50% 0px -49% 0px" }
    );
    marks.forEach((mark) => watcher.observe(mark));
  }

  // Links to a part (the slider names, the menu) move the slider to that part.
  const stepOf = (hash) => items.findIndex((item) => item.id && `#${item.id}` === hash);
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const step = stepOf(link.getAttribute("href"));
      if (step < 0 || !pinned()) return;
      event.preventDefault();
      goTo(step);
    });
  });

  // Tabbing into a part that is not on show (the email link, say) moves the slider to it.
  const panel = document.querySelector(".panel");
  if (panel) {
    panel.addEventListener("focusin", (event) => {
      const step = items.indexOf(event.target.closest(".panel__item"));
      if (step >= 0 && step !== clampTo(items, current) && pinned()) goTo(step);
    });
  }

  // Arriving with a part in the address (#kontakt): go to its step.
  ready.then(() => {
    const step = stepOf(window.location.hash);
    if (step > 0 && pinned()) goTo(step, true);
  });

  // Hold the knob (or the rail) and drag: the knob follows, and the page steps to the nearest name.
  if (slider && rail) {
    const nearest = (y) => stopY.reduce((best, stopAt, i) => (Math.abs(stopAt - y) < Math.abs(stopY[best] - y) ? i : best), 0);
    const drag = (event) => {
      const y = Math.min(Math.max(event.clientY - rail.getBoundingClientRect().top, stopY[0]), stopY[stopY.length - 1]);
      placeKnob(y);
      const step = nearest(y);
      if (step !== aim) {
        aim = step;
        goTo(step);
      }
    };
    const release = () => {
      if (!dragging) return;
      dragging = false;
      slider.classList.remove("is-dragging");
      placeKnob(stopY[aim]);
    };
    rail.addEventListener("pointerdown", (event) => {
      if (!pinned() || !stopY.length) return;
      event.preventDefault();
      dragging = true;
      aim = clampTo(stopY, current);
      rail.setPointerCapture(event.pointerId);
      slider.classList.add("is-dragging");
      drag(event);
    });
    rail.addEventListener("pointermove", (event) => {
      if (dragging) drag(event);
    });
    rail.addEventListener("pointerup", release);
    rail.addEventListener("pointercancel", release);

    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(slider);
    ready.then(measure);
  }

  /* 3. The card. On the last step the contact part moves from beside the slider into the foot of the card.
        Layout positions ignore transforms, so both places are measured alike. */
  const contact = document.querySelector(".panel__item--contact");
  const slot = document.querySelector(".finale__slot");
  const offset = (el) => {
    let x = 0;
    let y = 0;
    for (let node = el; node && node !== stage; node = node.offsetParent) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return [x, y];
  };
  const land = () => {
    if (!contact || !slot) return;
    slot.style.height = `${contact.offsetHeight}px`;
    const [cx, cy] = offset(contact);
    const [sx, sy] = offset(slot);
    contact.style.setProperty("--to-x", `${sx - cx}px`);
    contact.style.setProperty("--to-y", `${sy - cy}px`);
  };
  if (stage && contact && "ResizeObserver" in window) {
    const watchSize = new ResizeObserver(land);
    watchSize.observe(stage);
    watchSize.observe(contact);
  }
  ready.then(land);

  /* 4. Copy the email address. */
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((button) => {
    if (!navigator.clipboard) return;
    const text = button.querySelector("[data-label]");
    const idle = text.textContent;
    let timer;
    button.hidden = false;
    button.addEventListener("click", async () => {
      let copied = true;
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
      } catch {
        // Clipboard refused: select the address so it can be copied by hand.
        copied = false;
        const email = button.parentElement.querySelector(".email");
        if (email) {
          const range = document.createRange();
          range.selectNodeContents(email);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        }
      }
      button.classList.toggle("is-done", copied);
      text.textContent = copied ? button.dataset.done : button.dataset.fail;
      if (status) status.textContent = copied ? button.dataset.announce : button.dataset.fail;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove("is-done");
        text.textContent = idle;
        if (status) status.textContent = "";
      }, 2000);
    });
  });
})();
