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

  /* 2. Scroll reveals. They start after the entrance, so the headline always comes first. */
  const revealer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        revealer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" }
  );
  ready.then(() => {
    setTimeout(() => document.querySelectorAll("[data-reveal], [data-mask]").forEach((el) => revealer.observe(el)), 900);
  });

  /* 3. The service slider. Each screen of scrolling is one step: the intro, then one service per step.
        The step on screen sets the ending of the sentence, the knob and the text beside it. */
  const marks = [...document.querySelectorAll(".story__mark")];
  const endings = [...document.querySelectorAll(".phrase__item")];
  const items = [...document.querySelectorAll(".panel__item")];
  const stops = [...document.querySelectorAll(".slider__stop")];
  const slider = document.querySelector(".slider");
  const rail = document.querySelector(".slider__rail");
  const label = document.querySelector(".slider__label");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let stopY = []; // where the knob rests: beside the label, then beside each service
  let dragging = false;
  let aim = 0;

  // The screen is pinned only when the steps are laid out (JavaScript on, and the screen tall enough).
  const pinned = () => marks.length > 1 && marks[1].offsetParent !== null;

  // Only the outgoing and incoming items animate; the others jump out of sight.
  const roll = (list, next, prev) => {
    list.forEach((el, i) => {
      el.classList.toggle("is-instant", i !== prev && i !== next);
      el.dataset.pos = i < next ? "above" : i > next ? "below" : "current";
    });
  };

  const placeKnob = (y = stopY[current]) => {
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
    if (next === current || !endings[next]) return;
    roll(endings, next, current);
    roll(items, next - 1, current - 1);
    stops.forEach((stop, i) => {
      if (i === next - 1) stop.setAttribute("aria-current", "true");
      else stop.removeAttribute("aria-current");
    });
    current = next;
    if (!dragging) placeKnob();
  };

  const goTo = (step) => {
    const mark = marks[step];
    if (!mark) return;
    window.scrollTo({ top: mark.getBoundingClientRect().top + window.scrollY, behavior: calm.matches ? "instant" : "smooth" });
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

  // A service name moves the slider to that service.
  stops.forEach((stop, i) => {
    stop.addEventListener("click", (event) => {
      if (!pinned()) return;
      event.preventDefault();
      goTo(i + 1);
    });
  });

  // Hold the knob (or the rail) and drag: the knob follows, and the page steps to the nearest service.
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
      aim = current;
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

  // Arriving with a service in the address (#sikkerhet): go to its step.
  ready.then(() => {
    const i = items.findIndex((item) => `#${item.id}` === window.location.hash);
    if (i >= 0 && pinned()) window.scrollTo({ top: marks[i + 1].getBoundingClientRect().top + window.scrollY, behavior: "instant" });
  });

  /* 4. The finale: one more step at the bottom and everything falls into one card. Scrolling up takes it apart.
        Before that step the contact part stands where every headline stands, at headline size. */
  const finale = document.querySelector(".finale");
  const cardMark = document.querySelector("[data-card-mark]");
  const stage = document.querySelector(".finale__stage");
  const contact = document.querySelector(".finale__contact");
  const anchor = document.querySelector(".finale__anchor");
  const cardTitle = document.querySelector(".finale__title");
  const pageTitle = document.querySelector(".section__title");

  // Layout positions ignore transforms, so the card position and the headline position are measured alike.
  const offset = (el) => {
    let x = 0;
    let y = 0;
    for (let node = el; node && node !== stage; node = node.offsetParent) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return [x, y];
  };
  const lift = () => {
    if (!contact || !anchor) return;
    const [cx, cy] = offset(contact);
    const [ax, ay] = offset(anchor);
    const scale = pageTitle && cardTitle ? parseFloat(getComputedStyle(pageTitle).fontSize) / parseFloat(getComputedStyle(cardTitle).fontSize) : 1;
    contact.style.setProperty("--lift-x", `${ax - cx}px`);
    contact.style.setProperty("--lift-y", `${ay - cy}px`);
    contact.style.setProperty("--lift-s", scale.toFixed(4));
  };
  if (stage && contact && "ResizeObserver" in window) {
    const watchSize = new ResizeObserver(lift);
    watchSize.observe(stage);
    watchSize.observe(contact);
  }
  ready.then(lift);

  if (finale && cardMark) {
    new IntersectionObserver(([entry]) => finale.classList.toggle("is-card", entry.isIntersecting), {
      rootMargin: "-50% 0px -49% 0px",
    }).observe(cardMark);
  }

  /* 5. Copy the email address. */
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
