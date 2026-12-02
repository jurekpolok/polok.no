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
        0 the landing, 1 about, 2 projects, 3 collaborate, 4 contact.
        Every part says which steps it is on show for (data-from, data-to). The step also sets the stop in the sidebar.
        While the landing sentence is on show, its ending rolls through what Jurek builds. */
  const story = document.querySelector(".story");
  const main = document.querySelector(".story__main");
  const marks = [...document.querySelectorAll(".story__mark")];
  const parts = [...document.querySelectorAll("[data-from]")];
  const sidebar = document.querySelector(".sidebar");
  const wrap = document.querySelector(".story__wrap");
  const title = document.querySelector(".story__title");
  const intro = document.querySelector(".panel__item--intro");
  const services = [...document.querySelectorAll(".panel__item:not(.panel__item--intro)")];
  const picture = document.querySelector(".panel__item[data-sorted]");
  const endings = [...document.querySelectorAll(".phrase__item")];
  const phone = matchMedia("(max-width: 899px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const leaning = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const tilted = new Set(); // cards leaning right now
  let current = 0;
  let sorting = 0; // the timer that sorts the mock-up
  let ending = 0; // the ending of the sentence on show
  let rolling = 0; // the timer that rolls the endings on the landing
  let rolled = 0; // the timer that puts the last ending back below, out of sight

  // The screen is pinned only when the steps are laid out (JavaScript on, and the screen tall enough).
  const pinned = () => marks.length > 1 && marks[1].offsetParent !== null;
  const from = (el) => Number(el.dataset.from);
  const to = (el) => Number(el.dataset.to);
  const posOf = (el, step) => (step < from(el) ? "below" : step > to(el) ? "above" : "current");

  // The part a link points to (#kontakt, say), if it is one of the parts.
  const partOf = (hash) => {
    const part = hash && hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    return part && part.hasAttribute("data-from") ? part : null;
  };
  const stops = [...document.querySelectorAll(".sidebar__stop")].map((el) => ({ el, part: partOf(el.getAttribute("href")) }));

  const measure = () => {
    // Phones: the parts keep clear of the bar along the foot of the screen.
    const bar = sidebar && phone.matches ? sidebar.offsetHeight : 0;
    if (story) story.style.setProperty("--bar-h", `${bar}px`);
    // The landing title and its lead sit just above the middle of the screen. Only the landing has a larger title.
    if (main && wrap && title && intro) {
      const top = title.offsetTop;
      const now = title.offsetHeight;
      const big = current === 0 ? now : now / 0.64;
      const under = (bottom) => bottom - top - now; // what stands under the sentence
      const dropFor = (height) => `${Math.max(0, Math.round((main.clientHeight - bar - height) * 0.44 - top))}px`;
      wrap.style.setProperty("--drop", dropFor(big + under(intro.offsetTop + intro.offsetHeight)));
    }
  };

  // The sentence's endings all sit in one place. The one on show gives way upwards and the next rises from below;
  // the rest wait below, out of sight.
  const roll = (to) => {
    if (to === ending) return;
    const from = ending;
    clearTimeout(rolled);
    endings.forEach((el, i) => {
      el.classList.toggle("is-instant", i !== from && i !== to);
      el.dataset.pos = i === to ? "current" : i === from ? "above" : "below";
    });
    ending = to;
    rolled = setTimeout(() => {
      endings[from].classList.add("is-instant");
      endings[from].dataset.pos = "below";
    }, 750);
  };

  // While the landing sentence is on show, its ending rolls on every couple of seconds (not with reduced motion).
  const cycle = (on) => {
    clearInterval(rolling);
    rolling = 0;
    if (on && endings.length > 1 && !calm.matches) {
      rolling = setInterval(() => {
        if (!document.hidden) roll((ending + 1) % endings.length);
      }, 2100);
    }
  };

  // The mock-up beside the services. Scrolling down to them, it lies in a mess and starts sorting itself out as soon
  // as it shows (the parts take their time); coming back from further on, it is already sorted. Scrolling back up past
  // it sets the mess up again.
  const arrange = (next, prev) => {
    clearTimeout(sorting);
    const pos = posOf(picture, next);
    if (pos === "below") {
      picture.dataset.sorted = "false";
      return;
    }
    if (pos !== "current") return;
    if (prev < next && !calm.matches) {
      picture.dataset.sorted = "false";
      sorting = setTimeout(() => {
        picture.dataset.sorted = "true";
      }, 150);
    } else if (picture.dataset.sorted !== "true") {
      // Set tidy without a show: the class stops the transitions for a frame.
      picture.classList.add("is-jump");
      picture.dataset.sorted = "true";
      requestAnimationFrame(() => requestAnimationFrame(() => picture.classList.remove("is-jump")));
    }
  };

  const show = (next) => {
    if (next === current) return;
    const prev = current;
    settle();
    parts.forEach((el) => {
      const pos = posOf(el, next);
      el.classList.toggle("is-instant", pos !== "current" && posOf(el, prev) !== "current");
      el.dataset.pos = pos;
    });
    if (picture) arrange(next, prev);
    if (wrap && posOf(wrap, next) === "current") cycle(true);
    else {
      cycle(false);
      roll(0);
    }
    stops.forEach(({ el, part }) => {
      if (part && posOf(part, next) === "current") el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
    if (story) {
      story.dataset.step = next;
      story.dataset.prev = prev; // leaving the card, the next part waits until the card has emptied
    }
    current = next;
  };

  // The screen is pinned, so a jump is instant: the parts themselves animate the change, and the steps in between
  // never flash past.
  const goTo = (step) => {
    const mark = marks[step];
    if (!mark) return;
    window.scrollTo({ top: mark.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    show(step);
  };

  // The wheel moves one step at a time, and only after a real push: about 400px of wheel travel (four notches of a
  // mouse wheel, a short swipe on a trackpad). One notch or a brush of the trackpad does not flip the page, and a
  // trackpad's momentum, which tails off, does not count as a second push. Touch and the keys scroll as before.
  const PUSH = 400;
  let travel = 0; // the wheel travel of this push
  let lastWheel = 0;
  let lastStep = 0;
  const recent = []; // the last few deltas: a push holds or grows, momentum tails off
  window.addEventListener(
    "wheel",
    (event) => {
      if (!pinned() || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const now = performance.now();
      const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaMode === 2 ? event.deltaY * window.innerHeight : event.deltaY;
      if (now - lastWheel > 600) {
        travel = 0;
        recent.length = 0;
      }
      lastWheel = now;
      recent.push(Math.abs(delta));
      if (recent.length > 8) recent.shift();
      if (now - lastStep < 700) return; // the page is on its way
      travel += delta;
      if (Math.abs(travel) < PUSH) return;
      const mean = (list) => list.reduce((sum, v) => sum + v, 0) / (list.length || 1);
      const half = Math.floor(recent.length / 2);
      if (recent.length >= 6 && mean(recent.slice(half)) < mean(recent.slice(0, half)) * 0.7) {
        travel = 0; // tailing off: momentum, not a push
        return;
      }
      const step = Math.min(marks.length - 1, Math.max(0, current + Math.sign(travel)));
      travel = 0;
      if (step === current) return;
      lastStep = now;
      window.scrollTo({ top: marks[step].getBoundingClientRect().top + window.scrollY, behavior: calm.matches ? "instant" : "smooth" });
    },
    { passive: false }
  );

  if (marks.length && parts.length) {
    // The reading line runs across the middle of the screen, and one step always covers it.
    const watcher = new IntersectionObserver(
      () => {
        if (!pinned()) return;
        // Read the current viewport because queued intersections can predate a fragment jump.
        const firstMark = marks[0].getBoundingClientRect();
        const step = Math.floor((window.innerHeight / 2 - firstMark.top) / firstMark.height);
        if (step >= 0 && step < marks.length) show(step);
      },
      { rootMargin: "-50% 0px -49% 0px" }
    );
    marks.forEach((mark) => watcher.observe(mark));
  }

  // Links to a part (the button, the sidebar, the menu) move to that part's first step; Kontakt goes straight to the card.
  const stepOf = (hash) => {
    const part = partOf(hash);
    return part ? from(part) : -1;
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
      goTo(from(part));
    });
  }

  // Follow a section in the address on arrival or when the fragment changes on the same page.
  if (story) {
    const followHash = () => {
      const step = stepOf(window.location.hash);
      if (step < 0 || !pinned()) return false;
      goTo(step);
      return true;
    };
    window.addEventListener("hashchange", followHash);
    // The browser can perform its initial fragment jump after fonts and the first layout are ready.
    window.addEventListener("load", () => requestAnimationFrame(followHash), { once: true });
    ready.then(() => {
      measure();
      if (!followHash() && pinned()) cycle(true);
    });
  }

  if ("ResizeObserver" in window) {
    const resized = new ResizeObserver(measure);
    [main, sidebar, intro, ...services].forEach((el) => el && resized.observe(el));
  }

  /* 3. Things that lean towards the pointer, with a soft shine where it is: the cells in How I work, the portrait and
        the card. Only with a mouse or trackpad, and only when the visitor has not asked for less motion. */
  function settle() {
    tilted.forEach((card) => {
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  }

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const max = Number(card.dataset.tilt) || 8; // degrees at the edge; data-tilt="5" for the big card, say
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
      // The circle is measured in percentages of the snapshot, not pixels: on a high-density screen some browsers
      // size the snapshot in device pixels, and pixels would start the circle in the wrong place and end it too small.
      const at = `${(x / innerWidth) * 100}% ${(y / innerHeight) * 100}%`;
      const radius = (reach / (Math.hypot(innerWidth, innerHeight) / Math.SQRT2)) * 100;
      const change = document.startViewTransition(() => apply(pick));
      change.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0% at ${at})`, `circle(${radius}% at ${at})`] },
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

  /* 6. The homepage drifts continuously. The project index keeps its swipeable, snapping cards. */
  // Phones list the projects one under another instead, so there is no sideways gesture to fight the page's scroll.
  const loop = phone.matches ? null : document.querySelector("[data-project-loop]");
  if (loop) {
    const scene = loop.closest(".scene--projects");
    const rotation = scene.querySelector("[data-project-rotation]");
    const cards = [...loop.children];
    const count = cards.length;
    const duplicate = (card) => {
      const copy = card.cloneNode(true);
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      copy.removeAttribute("aria-labelledby");
      copy.removeAttribute("data-tilt");
      copy.querySelectorAll("[id], [aria-labelledby]").forEach((node) => {
        node.removeAttribute("id");
        node.removeAttribute("aria-labelledby");
      });
      return copy;
    };
    const rail = document.createElement("div");
    rail.className = "project-loop__rail";
    rail.append(...cards.map(duplicate), ...cards, ...cards.map(duplicate));
    loop.append(rail);
    loop.setAttribute("data-loop-ready", "");

    let stride = 0;
    let cycle = 0;
    let firstCenter = 0;
    let inset = 0;
    let position = 0;
    let velocity = 0;
    let frame = 0;
    let lastTime;
    let gesture;
    let suppressClick = false;
    let inView = false;
    let paused = false;
    let pointerOver = false;

    // The matching sets either side of the originals allow the rail to wrap without reaching a scroll edge.
    const wrapPosition = (left) => cycle + ((left - cycle) % cycle + cycle) % cycle;

    const alignOriginals = () => {
      const center = (position + loop.clientWidth / 2 - firstCenter) / stride;
      cards.forEach((card, i) => {
        const slot = rail.children[i + count * Math.max(0, Math.min(2, Math.round((center - i) / count)))];
        if (slot === card || card.contains(document.activeElement)) return;
        const placeholder = document.createComment("");
        card.before(placeholder);
        slot.replaceWith(card);
        placeholder.replaceWith(slot);
      });
    };

    function render(left) {
      if (!cycle) return;
      position = wrapPosition(left);
      alignOriginals();
      rail.style.transform = `translate3d(${-position}px, 0, 0)`;
    }

    const canDrift = () => !calm.matches && !paused && !pointerOver && !gesture &&
      !scene.contains(document.activeElement);

    function drift(now) {
      if (lastTime !== undefined) {
        const seconds = Math.min(now - lastTime, 50) / 1000;
        const speed = velocity || (canDrift() ? (phone.matches ? 9 : 12) : 0);
        render(position + seconds * speed);
        velocity *= Math.exp(-6 * seconds);
        if (Math.abs(velocity) < 12) velocity = 0;
      }
      lastTime = now;
      frame = 0;
      refresh();
    }

    function refresh() {
      const run = cycle > 0 && inView && !document.hidden && !gesture &&
        (!pinned() || scene.dataset.pos === "current") && (velocity || canDrift());
      if (run && !frame) frame = requestAnimationFrame(drift);
      if (!run) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = undefined;
      }
    }

    const measureLoop = () => {
      const before = cycle ? (position - cycle) / cycle : 0;
      const style = getComputedStyle(rail);
      const width = parseFloat(style.gridAutoColumns);
      stride = width + parseFloat(style.columnGap);
      cycle = count * stride;
      inset = parseFloat(style.paddingLeft);
      firstCenter = inset + width / 2;
      render(cycle + before * cycle);
      refresh();
    };

    loop.addEventListener("wheel", (event) => {
      const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (event.ctrlKey || !delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      event.stopPropagation();
      velocity = 0;
      refresh();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? loop.clientWidth : 1;
      render(position + delta * scale);
    }, { passive: false });

    loop.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      if (event.pointerType === "mouse" && event.target.closest(".project-card__text, .project-meta, .project-tags")) return;
      suppressClick = false;
      velocity = 0;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0, dragging: false };
      refresh();
    });
    loop.addEventListener("pointermove", (event) => {
      if (gesture?.id !== event.pointerId) return;
      const delta = gesture.x - event.clientX;
      if (!gesture.dragging) {
        if (Math.abs(delta) < 6 || Math.abs(delta) <= Math.abs(gesture.y - event.clientY)) return;
        gesture.dragging = true;
        loop.setPointerCapture(event.pointerId);
        loop.classList.add("is-dragging");
        settle();
      }
      event.preventDefault();
      render(position + delta);
      const elapsed = Math.max(8, event.timeStamp - gesture.time);
      gesture.speed = gesture.speed * 0.65 + delta * 350 / elapsed;
      gesture.x = event.clientX;
      gesture.time = event.timeStamp;
    });
    const endDrag = (event) => {
      if (gesture?.id !== event.pointerId) return;
      suppressClick = gesture.dragging;
      if (event.type === "pointerup" && gesture.dragging && !calm.matches && event.timeStamp - gesture.time < 80) {
        velocity = Math.max(-1200, Math.min(1200, gesture.speed));
      }
      gesture = null;
      loop.classList.remove("is-dragging");
      refresh();
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    loop.addEventListener("dragstart", (event) => event.preventDefault());
    loop.addEventListener("click", (event) => {
      if (suppressClick && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
      suppressClick = false;
    }, true);

    loop.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerOver = true;
      refresh();
    });
    loop.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerOver = false;
      refresh();
    });
    scene.addEventListener("focusin", (event) => {
      velocity = 0;
      refresh();
      const card = event.target.closest(".project-card");
      if (!card || !loop.contains(card) || gesture) return;
      const bounds = card.getBoundingClientRect();
      const viewport = loop.getBoundingClientRect();
      if (bounds.left < viewport.left + inset || bounds.right > viewport.right - inset) {
        // Keep a keyboard-focused card in its own set, even if it sits across the wrap.
        position = Math.max(0, Math.min(rail.scrollWidth - loop.clientWidth,
          position + (bounds.left + bounds.right - viewport.left - viewport.right) / 2));
        rail.style.transform = `translate3d(${-position}px, 0, 0)`;
      }
    });
    scene.addEventListener("focusout", () => requestAnimationFrame(refresh));
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("resize", measureLoop, { passive: true });
    new MutationObserver(refresh).observe(scene, { attributes: true, attributeFilter: ["data-pos"] });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }, { threshold: 0.15 }).observe(loop);

    const updateRotation = () => {
      rotation.hidden = calm.matches;
      if (calm.matches) velocity = 0;
      rotation.textContent = paused ? rotation.dataset.play : rotation.dataset.pause;
      refresh();
    };
    rotation.addEventListener("click", () => {
      paused = !paused;
      updateRotation();
    });
    calm.addEventListener("change", updateRotation);
    updateRotation();
    measureLoop();
  }

  const track = document.querySelector(".projects-page .projects-grid--carousel");
  if (track) {
    const cards = [...track.children];
    const controls = document.querySelector(".projects-controls");
    const buttons = [...controls.querySelectorAll("[data-project-step]")];
    const index = controls.querySelector("[data-project-index]");
    const status = controls.querySelector("[data-project-status]");
    const last = cards.length - 1;
    let active = 0;
    let stops = [];

    const update = () => {
      const closest = stops.reduce((nearest, stop, i) =>
        Math.abs(track.scrollLeft - stop) < Math.abs(track.scrollLeft - stops[nearest]) ? i : nearest, 0);
      if (closest === active) return;
      active = closest;
      index.textContent = active + 1;
      status.textContent = `${status.dataset.prefix} ${active + 1} ${status.dataset.of} ${cards.length}`;
      buttons[0].setAttribute("aria-disabled", String(active === 0));
      buttons[1].setAttribute("aria-disabled", String(active === last));
    };

    const measureStops = () => {
      if (!phone.matches) return;
      const end = track.scrollWidth - track.clientWidth;
      stops = cards.map((card, i) => i === last ? end : card.offsetLeft - cards[0].offsetLeft);
      update();
    };

    track.addEventListener("scroll", update, { passive: true });
    buttons.forEach((button) => button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      const next = active + Number(button.dataset.projectStep);
      track.scrollTo({ left: stops[next], behavior: calm.matches ? "instant" : "smooth" });
    }));
    window.addEventListener("resize", measureStops, { passive: true });
    controls.hidden = false;
    measureStops();
  }
})();
