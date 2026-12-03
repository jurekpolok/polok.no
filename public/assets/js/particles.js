/* Decorative background. Draw only when the viewport, theme, or pointer changes. */
(() => {
  const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let stop;

  // The pixel ratio at 100% zoom, remembered per screen. Browsers keep zoom per site, so the page
  // may open zoomed; the first whole-number ratio seen on a screen is taken as its unzoomed value.
  function baseRatio() {
    const key = `particles-base-ratio:${screen.width}x${screen.height}`;
    let saved;
    try { saved = Number(localStorage.getItem(key)); } catch {}
    if (saved) return saved;
    if (!Number.isInteger(devicePixelRatio)) return Math.max(1, Math.round(devicePixelRatio));
    try { localStorage.setItem(key, devicePixelRatio); } catch {}
    return devicePixelRatio;
  }

  function start() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.className = "site-particles";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const events = new AbortController();
    const { signal } = events;
    let width, height, points, pointer, color, radius, radiusSquared;
    let frame = 0;

    function draw() {
      frame = 0;
      let moving = false;
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      for (const point of points) {
        const dx = pointer ? point.x - pointer.x : radius;
        const dy = pointer ? point.y - pointer.y : 0;
        const distanceSquared = dx * dx + dy * dy;
        const force = distanceSquared < radiusSquared ? 1 - Math.sqrt(distanceSquared) / radius : 0;
        const offsetX = dx * force * 0.82;
        const offsetY = dy * force * 0.82;
        point.dx += (offsetX - point.dx) * 0.2;
        point.dy += (offsetY - point.dy) * 0.2;
        if (Math.abs(offsetX - point.dx) + Math.abs(offsetY - point.dy) > 0.1) moving = true;
        context.globalAlpha = Math.min(1, point.brightness + force * 0.58);
        context.beginPath();
        context.arc(point.x + point.dx, point.y + point.dy, point.size, 0, 2 * Math.PI);
        context.fill();
      }
      if (moving) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      // Browser zoom changes the CSS pixel, so divide by it to keep the stars the same size on screen.
      const zoom = devicePixelRatio / baseRatio();
      radius = 190 / zoom;
      radiusSquared = radius * radius;
      // Scatter the stars within cells so the density stays even and bounded on large displays.
      const spacing = Math.max(26, Math.sqrt(width * height * zoom * zoom / 2200)) / zoom;
      const columns = Math.max(1, Math.floor(width / spacing));
      const rows = Math.max(1, Math.floor(height / spacing));
      let seed = 137;
      const random = () => {
        seed = (1664525 * seed + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      points = Array.from({ length: columns * rows }, (_, index) => {
        const intensity = random();
        return {
          x: (index % columns + random()) * width / columns,
          y: (Math.floor(index / columns) + random()) * height / rows,
          dx: 0,
          dy: 0,
          size: (0.7 + intensity ** 3 * 1.35) / zoom,
          brightness: 0.3 + intensity * 0.42,
        };
      });
      schedule();
    }

    function updateColor() {
      color = getComputedStyle(root).getPropertyValue("--accent-text").trim();
      schedule();
    }

    function clearPointer() {
      pointer = undefined;
      schedule();
    }

    addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }, { passive: true, signal });
    addEventListener("pointerout", event => {
      if (!event.relatedTarget) clearPointer();
    }, { passive: true, signal });
    addEventListener("blur", clearPointer, { signal });
    addEventListener("resize", resize, { passive: true, signal });
    dark.addEventListener("change", updateColor, { signal });
    const theme = new MutationObserver(updateColor);
    theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    updateColor();
    resize();

    return () => {
      cancelAnimationFrame(frame);
      events.abort();
      theme.disconnect();
      canvas.remove();
    };
  }

  function sync() {
    if (enabled.matches) stop ??= start();
    else if (stop) {
      stop();
      stop = undefined;
    }
  }

  enabled.addEventListener("change", sync);
  sync();
})();
