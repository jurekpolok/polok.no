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

  /* 2. The steps. The site is one pinned screen, and each screen of scrolling is one step:
        0 the landing, 1-4 the services, 5 how I work, 6 about, 7 Kontakt, the card.
        Every part says which steps it is on show for (data-from, data-to); the step sets the ending of the sentence,
        the part on show and the knob in the sidebar. */
  const story = document.querySelector(".story");
  const main = document.querySelector(".story__main");
  const marks = [...document.querySelectorAll(".story__mark")];
  const endings = [...document.querySelectorAll(".phrase__item")];
  const parts = [...document.querySelectorAll("[data-from]")];
  const stops = [...document.querySelectorAll(".sidebar__stop")];
  const sidebar = document.querySelector(".sidebar");
  const rail = document.querySelector(".sidebar__rail");
  const wrap = document.querySelector(".story__wrap");
  const title = document.querySelector(".story__title");
  const intro = document.querySelector(".panel__item--intro");
  const services = [...document.querySelectorAll(".panel__item:not(.panel__item--intro)")];
  const phone = matchMedia("(max-width: 899px)");
  const leaning = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const tilted = new Set(); // cards leaning right now
  let current = 0;
  let stopY = []; // where the knob rests beside each name in the sidebar

  // The screen is pinned only when the steps are laid out (JavaScript on, and the screen tall enough).
  const pinned = () => marks.length > 1 && marks[1].offsetParent !== null;
  const clampTo = (list, step) => Math.min(step, list.length - 1);
  const posOf = (el, step) => (step < Number(el.dataset.from) ? "below" : step > Number(el.dataset.to) ? "above" : "current");

  // Only the outgoing and incoming endings animate; the others jump out of sight.
  const roll = (next, prev) => {
    endings.forEach((el, i) => {
      el.classList.toggle("is-instant", i !== prev && i !== next);
      el.dataset.pos = i < next ? "above" : i > next ? "below" : "current";
    });
  };

  // The sidebar starts at the first service, so step 1 is its first name.
  const placeKnob = () => {
    if (!rail || !stopY.length) return;
    const y = stopY[Math.min(Math.max(current - 1, 0), stopY.length - 1)];
    const len = stopY[stopY.length - 1] - stopY[0];
    rail.style.setProperty("--y", `${y}px`);
    rail.style.setProperty("--f", len ? (y - stopY[0]) / len : 0);
  };

  const measure = () => {
    if (rail && stops.length) {
      const base = rail.getBoundingClientRect().top;
      stopY = stops.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + box.height / 2 - base;
      });
      rail.style.setProperty("--top", `${stopY[0]}px`);
      rail.style.setProperty("--len", `${stopY[stopY.length - 1] - stopY[0]}px`);
      placeKnob();
    }
    // Phones: the parts keep clear of the bar along the foot of the screen.
    const bar = sidebar && phone.matches ? sidebar.offsetHeight : 0;
    if (story) story.style.setProperty("--bar-h", `${bar}px`);
    // The sentence and what stands under it sit a little above the middle of the screen: the lead and the button
    // on the landing, then the tallest service, so the sentence holds still from one service to the next.
    if (main && wrap && title && intro) {
      const top = title.offsetTop;
      const dropFor = (bottom) => `${Math.max(0, Math.round((main.clientHeight - bar - (bottom - top)) * 0.44 - top))}px`;
      wrap.style.setProperty("--drop", dropFor(intro.offsetTop + intro.offsetHeight));
      wrap.style.setProperty("--drop-services", dropFor(Math.max(...services.map((el) => el.offsetTop + el.offsetHeight))));
    }
  };

  const show = (next) => {
    if (next === current) return;
    const prev = current;
    settle();
    roll(clampTo(endings, next), clampTo(endings, prev));
    parts.forEach((el) => {
      const pos = posOf(el, next);
      el.classList.toggle("is-instant", pos !== "current" && posOf(el, prev) !== "current");
      el.dataset.pos = pos;
    });
    stops.forEach((stop, i) => {
      if (i === next - 1) stop.setAttribute("aria-current", "true");
      else stop.removeAttribute("aria-current");
    });
    if (story) {
      story.dataset.step = next;
      story.dataset.prev = prev; // leaving the card, the next part waits until the card has emptied
    }
    current = next;
    placeKnob();
  };

  // The screen is pinned, so a jump is instant: the parts themselves animate the change, and the steps in between
  // never flash past.
  const goTo = (step) => {
    const mark = marks[step];
    if (!mark) return;
    window.scrollTo({ top: mark.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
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

  // Links to a part (the button, the sidebar, the menu) move to that part's step; Kontakt goes straight to the card.
  const stepOf = (hash) => {
    const part = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    return part && part.hasAttribute("data-from") ? Number(part.dataset.from) : -1;
  };
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const step = stepOf(link.getAttribute("href"));
      if (step < 0 || !pinned()) return;
      event.preventDefault();
      goTo(step);
    });
  });

  // Tabbing into a part that is not on show (the email link in the card, say) moves to it.
  if (main) {
    main.addEventListener("focusin", (event) => {
      const part = event.target.closest(".panel__item, .scene, .finale");
      if (!part || !pinned() || posOf(part, current) === "current") return;
      goTo(Number(part.dataset.from));
    });
  }

  // Arriving with a part in the address (#kontakt): go to its step.
  ready.then(() => {
    measure();
    const step = stepOf(window.location.hash);
    if (step > 0 && pinned()) goTo(step);
  });

  if ("ResizeObserver" in window) {
    const resized = new ResizeObserver(measure);
    [main, sidebar, intro, ...services].forEach((el) => el && resized.observe(el));
  }

  /* 3. Cards that lean towards the pointer, with a soft shine where it is: the cells in How I work and the card.
        Only with a mouse or trackpad, and only when the visitor has not asked for less motion. */
  function settle() {
    tilted.forEach((card) => {
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  }

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const max = card.classList.contains("bcard") ? 5 : 8; // degrees at the edge; the big card leans less
    let frame = 0;
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || !leaning.matches) return;
      const box = card.getBoundingClientRect();
      const x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
      const y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        tilted.add(card);
        card.classList.add("is-tilting");
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        // The side under the pointer dips away, as if pressed.
        card.style.setProperty("--rx", ((0.5 - y) * 2 * max).toFixed(2));
        card.style.setProperty("--ry", ((x - 0.5) * 2 * max).toFixed(2));
      });
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  });

  /* 4. Light or dark. The page follows the system until the visitor picks one; the pick is remembered, and the
        script in <head> applies it before the first paint. The new theme opens out from the toggle in a circle. */
  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    const darkSystem = matchMedia("(prefers-color-scheme: dark)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const paper = { light: "#f7f6f1", dark: "#1a2e2a" };
    const theme = () => root.dataset.theme || (darkSystem.matches ? "dark" : "light");
    const mark = () => toggle.setAttribute("aria-checked", String(theme() === "dark"));

    // The portrait for the other theme may not be loaded yet; wait for it a moment, so the page changes in one piece.
    const portrait = () => {
      const img = [...document.querySelectorAll(".about__photo img")].find((el) => getComputedStyle(el).display !== "none");
      if (!img || img.complete) return null;
      return Promise.race([img.decode().catch(() => {}), new Promise((done) => setTimeout(done, 400))]);
    };

    const apply = (pick) => {
      root.dataset.theme = pick;
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", paper[pick]));
      try {
        localStorage.setItem("polok-theme", pick);
      } catch {
        // Storage refused (a private window, say): the pick lasts for this visit.
      }
      mark();
      return portrait();
    };

    toggle.addEventListener("click", () => {
      const pick = theme() === "dark" ? "light" : "dark";
      if (!document.startViewTransition || calm.matches) {
        apply(pick);
        return;
      }
      const box = toggle.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const change = document.startViewTransition(() => apply(pick));
      change.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
            { duration: 800, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(() => {});
    });

    darkSystem.addEventListener("change", mark);
    toggle.hidden = false;
    mark();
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
