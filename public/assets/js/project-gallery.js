/* Identical image sets surround the original figures so a gesture never meets an edge. */
for (const gallery of document.querySelectorAll(".project-gallery")) {
  const rail = gallery.querySelector(".project-gallery__rail");
  const figures = [...rail.children];
  const images = figures.map((figure) => figure.querySelector("img"));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const tiltAllowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let starts = [];
  let hovered;
  let period = 0;
  let phase = 0;
  let trailingSets = 0;
  let frame = 0;
  let drag;

  const cloneSet = () => figures.map((figure) => {
    const copy = figure.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelector("img").loading = "lazy";
    return copy;
  });

  const move = (position) => {
    if (!period) return;
    phase = ((position % period) + period) % period;
    rail.style.transform = `translate3d(${-(period + phase)}px, 0, 0)`;
  };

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

    const progress = period ? phase / period : 0;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    period = 0;
    starts = figures.map((figure) => {
      const start = period;
      period += figure.getBoundingClientRect().width + gap;
      return start;
    });
    const required = Math.ceil(gallery.clientWidth / period);
    if (trailingSets !== required) {
      resetTilt();
      const repeated = Array.from({ length: required }, cloneSet).flat();
      rail.replaceChildren(...cloneSet(), ...figures, ...repeated);
      trailingSets = required;
    }
    gallery.dataset.loopReady = "";
    move(progress * period);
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
    const from = phase;
    const distance = destinations[event.key] - from;
    if (calm.matches) {
      move(from + distance);
      return;
    }
    let time = 0;
    animate((elapsed) => {
      time = Math.min(1, time + elapsed / 270);
      move(from + distance * (1 - (1 - time) ** 3));
      return time < 1;
    });
  });

  gallery.addEventListener("pointerdown", (event) => {
    if (!period || !event.isPrimary || event.button !== 0) return;
    if (event.pointerType === "mouse" && !event.target.closest(".project-figure__frame")) return;
    stop();
    resetTilt();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0, active: false };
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
      gallery.setPointerCapture(event.pointerId);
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
    if (event.type !== "pointerup" || !gesture.active || calm.matches || event.timeStamp - gesture.time > 80) return;
    let speed = Math.max(-1.15, Math.min(1.15, gesture.speed));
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
