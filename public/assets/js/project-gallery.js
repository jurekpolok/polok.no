const english = document.documentElement.lang.startsWith("en");
const label = english
  ? { open: "Show larger", close: "Close", prev: "Previous image", next: "Next image", count: (i, n) => `${i} of ${n}` }
  : { open: "Vis større", close: "Lukk", prev: "Forrige bilde", next: "Neste bilde", count: (i, n) => `${i} av ${n}` };
const icon = (path) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

/* One shared full-screen viewer opens any screenshot at its largest size. */
let viewer;
const createViewer = () => {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = `
    <figure class="lightbox__figure"><img class="lightbox__image" alt=""><figcaption class="lightbox__caption"></figcaption></figure>
    <p class="lightbox__count" aria-live="polite"></p>
    <button class="lightbox__button lightbox__close" type="button" aria-label="${label.close}">${icon("M6 6l12 12M18 6L6 18")}</button>
    <button class="lightbox__button lightbox__prev" type="button" aria-label="${label.prev}">${icon("M15 5l-7 7 7 7")}</button>
    <button class="lightbox__button lightbox__next" type="button" aria-label="${label.next}">${icon("M9 5l7 7-7 7")}</button>`;
  document.body.append(dialog);
  const image = dialog.querySelector(".lightbox__image");
  const caption = dialog.querySelector(".lightbox__caption");
  const count = dialog.querySelector(".lightbox__count");
  let items = [];
  let index = 0;
  let opener;
  let swipe;

  const render = () => {
    const source = items[index].image;
    image.removeAttribute("srcset");
    image.src = source.currentSrc || source.src;
    if (source.srcset) {
      image.srcset = source.srcset;
      image.sizes = "100vw";
    }
    image.width = Number(source.getAttribute("width")) || source.naturalWidth;
    image.height = Number(source.getAttribute("height")) || source.naturalHeight;
    image.alt = source.alt;
    caption.textContent = items[index].caption;
    caption.hidden = !items[index].caption;
    count.textContent = items.length > 1 ? label.count(index + 1, items.length) : "";
    dialog.classList.toggle("is-single", items.length < 2);
  };
  const go = (step) => {
    if (items.length < 2) return;
    index = (index + step + items.length) % items.length;
    render();
  };

  dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".lightbox__prev").addEventListener("click", () => go(-1));
  dialog.querySelector(".lightbox__next").addEventListener("click", () => go(1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.classList.contains("lightbox__figure")) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") go(-1);
    else if (event.key === "ArrowRight") go(1);
    else return;
    event.preventDefault();
  });
  dialog.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" && event.isPrimary) swipe = { x: event.clientX, y: event.clientY };
  });
  dialog.addEventListener("pointerup", (event) => {
    if (!swipe || !event.isPrimary) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && dy > Math.abs(dx) * 1.5) dialog.close();
  });
  dialog.addEventListener("pointercancel", () => { swipe = undefined; });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("has-lightbox");
    opener?.focus({ preventScroll: true });
  });

  return {
    show(list, start, from) {
      items = list;
      index = start;
      opener = from;
      render();
      document.documentElement.classList.add("has-lightbox");
      dialog.showModal();
      dialog.querySelector(".lightbox__close").focus({ preventScroll: true });
    },
  };
};

/* Identical image sets surround the original figures so a gesture never meets an edge. */
for (const gallery of document.querySelectorAll(".project-gallery")) {
  const rail = gallery.querySelector(".project-gallery__rail");
  const figures = [...rail.children];
  const images = figures.map((figure) => figure.querySelector("img"));
  const items = figures.map((figure, i) => ({ image: images[i], caption: figure.querySelector("figcaption")?.textContent.trim() || "" }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 700px)");
  const tiltAllowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let starts = [];
  let widths = [];
  let hovered;
  let period = 0;
  let phase = 0;
  let trailingSets = 0;
  let frame = 0;
  let drag;
  let dragged = false;

  figures.forEach((figure, i) => {
    const frameElement = figure.querySelector(".project-figure__frame");
    frameElement.tabIndex = 0;
    frameElement.setAttribute("role", "button");
    frameElement.setAttribute("aria-label", `${label.open}: ${images[i].alt}`);
  });

  // The last picture of each round is followed by a wider gap with a small marker, so the loop shows where it starts again.
  figures.at(-1).classList.add("project-figure--seam");

  // Dots under the strip: one per picture, the one in the middle marked.
  let dots = [];
  if (figures.length > 1) {
    const bar = document.createElement("div");
    bar.className = "project-gallery__dots";
    bar.setAttribute("aria-hidden", "true");
    dots = figures.map(() => bar.appendChild(document.createElement("span")));
    gallery.after(bar);
  }
  let current = -1;
  const markCurrent = () => {
    if (!dots.length || !period) return;
    const index = starts.reduce((best, _, i) =>
      Math.abs(centerOf(i, phase) - phase) < Math.abs(centerOf(best, phase) - phase) ? i : best, 0);
    if (index === current) return;
    current = index;
    dots.forEach((dot, i) => dot.classList.toggle("is-current", i === index));
  };

  const cloneSet = () => figures.map((figure) => {
    const copy = figure.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    const frameElement = copy.querySelector(".project-figure__frame");
    frameElement.removeAttribute("tabindex");
    frameElement.removeAttribute("role");
    frameElement.removeAttribute("aria-label");
    copy.querySelector("img").loading = "lazy";
    return copy;
  });

  const move = (position) => {
    if (!period) return;
    phase = ((position % period) + period) % period;
    rail.style.transform = `translate3d(${-(period + phase)}px, 0, 0)`;
    markCurrent();
  };

  // The phase that puts figure i in the middle of the strip, using the copy nearest `near`.
  let inset = 0;
  const centerOf = (i, near) => {
    const target = inset + starts[i] + widths[i] / 2 - gallery.clientWidth / 2;
    return target + period * Math.round((near - target) / period);
  };
  const centered = (near) => starts
    .map((_, i) => centerOf(i, near))
    .reduce((best, target) => (Math.abs(target - near) < Math.abs(best - near) ? target : best), Infinity);

  const measure = () => {
    if (!gallery.clientWidth) return;
    const ratios = images.map((image) => {
      const width = image.naturalWidth || Number(image.getAttribute("width"));
      const height = image.naturalHeight || Number(image.getAttribute("height"));
      return width > 0 && height > 0 ? width / height : 1.78;
    });
    gallery.style.setProperty("--widest-shot", Math.max(...ratios));
    [...rail.children].forEach((figure, i) => figure.style.setProperty("--shot-ratio", ratios[i % figures.length]));
    if (figures.length < 2) return;

    const first = !period;
    const progress = period ? phase / period : 0;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    inset = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
    const seam = parseFloat(getComputedStyle(figures.at(-1)).marginInlineEnd) || 0;
    period = 0;
    widths = figures.map((figure) => figure.getBoundingClientRect().width);
    starts = widths.map((width) => {
      const start = period;
      period += width + gap;
      return start;
    });
    period += seam;
    current = -1;
    const required = Math.ceil(gallery.clientWidth / period);
    if (trailingSets !== required) {
      resetTilt();
      const repeated = Array.from({ length: required }, cloneSet).flat();
      rail.replaceChildren(...cloneSet(), ...figures, ...repeated);
      trailingSets = required;
    }
    gallery.dataset.loopReady = "";
    move(first && narrow.matches ? centerOf(0, 0) : progress * period);
  };

  const resetTilt = () => {
    if (!hovered) return;
    hovered.classList.remove("is-tilting");
    hovered.style.removeProperty("--shot-rx");
    hovered.style.removeProperty("--shot-ry");
    hovered = undefined;
  };

  const tilt = (event) => {
    const figure = event.target.closest(".project-figure__frame")?.parentElement;
    if (!tiltAllowed.matches || event.pointerType !== "mouse" || !figure) {
      resetTilt();
      return;
    }
    if (hovered !== figure) resetTilt();
    hovered = figure;
    const image = figure.querySelector("img");
    const frame = image.parentElement.getBoundingClientRect();
    const x = Math.max(-0.5, Math.min(0.5, (event.clientX - frame.left - frame.width / 2) / Math.max(image.offsetWidth, 1)));
    const y = (event.clientY - frame.top) / frame.height - 0.5;
    figure.style.setProperty("--shot-rx", `${(-y * 10).toFixed(2)}deg`);
    figure.style.setProperty("--shot-ry", `${(x * 10).toFixed(2)}deg`);
    figure.classList.add("is-tilting");
  };

  const stop = () => cancelAnimationFrame(frame);
  const animate = (advance) => {
    stop();
    let previous = performance.now();
    const tick = (now) => {
      const elapsed = Math.max(0, Math.min(40, now - previous));
      previous = now;
      if (advance(elapsed)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const glide = (to, duration) => {
    const from = phase;
    const distance = to - from;
    if (calm.matches || Math.abs(distance) < 0.5) {
      move(to);
      return;
    }
    let time = 0;
    animate((elapsed) => {
      time = Math.min(1, time + elapsed / duration);
      move(from + distance * (1 - (1 - time) ** 3));
      return time < 1;
    });
  };

  const open = (frameElement) => {
    const figure = frameElement.parentElement;
    const index = [...rail.children].indexOf(figure) % figures.length;
    viewer ??= createViewer();
    viewer.show(items, index, figures[index].querySelector(".project-figure__frame"));
  };

  gallery.addEventListener("click", (event) => {
    const frameElement = event.target.closest(".project-figure__frame");
    if (!frameElement || dragged) return;
    open(frameElement);
  });

  gallery.addEventListener("focusin", (event) => {
    const figure = event.target.closest(".project-figure");
    if (!period || !figure || !event.target.matches(":focus-visible")) return;
    gallery.scrollLeft = 0;
    const index = [...rail.children].indexOf(figure) % figures.length;
    glide(centerOf(index, phase), 270);
  });

  gallery.addEventListener("wheel", (event) => {
    const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (!period || event.ctrlKey || !delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) return;
    event.preventDefault();
    stop();
    resetTilt();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
    move(phase + delta * scale);
  }, { passive: false });

  gallery.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".project-figure__frame")) {
      event.preventDefault();
      open(event.target);
      return;
    }
    if (!period || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const destinations = {
      ArrowLeft: starts.findLast((start) => start < phase - 1) ?? starts.at(-1) - period,
      ArrowRight: starts.find((start) => start > phase + 1) ?? period,
      Home: 0,
      End: starts.at(-1),
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    stop();
    resetTilt();
    glide(destinations[event.key], 270);
  });

  gallery.addEventListener("pointerdown", (event) => {
    dragged = false;
    if (!period || !event.isPrimary || event.button !== 0) return;
    if (event.pointerType === "mouse" && !event.target.closest(".project-figure__frame")) return;
    stop();
    resetTilt();
    drag = { id: event.pointerId, type: event.pointerType, x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0, active: false };
  });

  gallery.addEventListener("pointermove", (event) => {
    if (!drag) {
      tilt(event);
      return;
    }
    if (drag.id !== event.pointerId) return;
    const delta = drag.x - event.clientX;
    if (!drag.active) {
      if (Math.abs(delta) < 6 || Math.abs(delta) <= Math.abs(drag.y - event.clientY)) return;
      drag.active = true;
      dragged = true;
      try {
        gallery.setPointerCapture(event.pointerId);
      } catch {
        // A pointer that has already ended cannot be captured; the drag still works without it.
      }
      gallery.classList.add("is-dragging");
    }
    event.preventDefault();
    move(phase + delta);
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    drag.speed = drag.speed * 0.55 + (delta / elapsed) * 0.45;
    drag.x = event.clientX;
    drag.time = event.timeStamp;
  });

  const release = (event) => {
    if (drag?.id !== event.pointerId) return;
    const gesture = drag;
    drag = undefined;
    gallery.classList.remove("is-dragging");
    if (!gesture.active) return;
    const fresh = event.type === "pointerup" && !calm.matches && event.timeStamp - gesture.time <= 80;
    let speed = fresh ? Math.max(-1.15, Math.min(1.15, gesture.speed)) : 0;
    // Touch swipes settle with one screenshot in the middle; a mouse coasts freely.
    if (gesture.type !== "mouse") {
      glide(centered(phase + speed * 165), 420);
      return;
    }
    if (!speed) return;
    animate((elapsed) => {
      const decay = Math.exp(-elapsed / 165);
      move(phase + speed * 165 * (1 - decay));
      speed *= decay;
      return Math.abs(speed) > 0.02;
    });
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  gallery.addEventListener("lostpointercapture", (event) => {
    if (event.target === gallery) release(event);
  });
  gallery.addEventListener("dragstart", (event) => event.preventDefault());
  calm.addEventListener("change", stop);
  tiltAllowed.addEventListener("change", resetTilt);
  gallery.addEventListener("pointerleave", resetTilt);
  gallery.addEventListener("load", (event) => {
    if (images.includes(event.target)) measure();
  }, true);

  measure();
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(gallery);
}

/* The pictures beside the story open in the same viewer, one after another, each titled by its part of the story. */
const storyFigures = [...document.querySelectorAll(".project-story__figure")];
if (storyFigures.length) {
  const items = storyFigures.map((figure) => ({
    image: figure.querySelector("img"),
    caption: figure.closest("section")?.querySelector("h2")?.textContent.trim() || "",
  }));
  storyFigures.forEach((figure, index) => {
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", `${label.open}: ${items[index].image.alt}`);
    const open = () => {
      viewer ??= createViewer();
      viewer.show(items, index, figure);
    };
    figure.addEventListener("click", open);
    figure.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    });
  });
}
