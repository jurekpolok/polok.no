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
    setTimeout(() => document.querySelectorAll("[data-reveal]").forEach((el) => revealer.observe(el)), 900);
  });

  /* 3. The sentence: its ending follows whichever block crosses the reading line.
        While the header is still on screen, the full promise ("trygge og online.") stays. */
  const endings = [...document.querySelectorAll(".phrase__item")];
  const blocks = [...document.querySelectorAll("[data-phrase]")];
  const header = document.querySelector(".header");
  let current = 0;
  let onLine = 0;
  let atTop = true;

  const show = (next) => {
    if (next === current || !endings[next]) return;
    endings.forEach((ending, i) => {
      // Only the outgoing and incoming endings animate; the others jump out of sight.
      ending.classList.toggle("is-instant", i !== current && i !== next);
      ending.dataset.pos = i < next ? "above" : i > next ? "below" : "current";
    });
    blocks.forEach((block) => block.classList.toggle("is-current", Number(block.dataset.phrase) === next));
    current = next;
  };
  const update = () => show(atTop ? 0 : onLine);

  const small = matchMedia("(max-width: 899px)");
  let watcher;
  const watch = () => {
    if (watcher) watcher.disconnect();
    // The reading line sits under the sentence: lower on small screens, where it covers the top.
    const line = small.matches ? 58 : 40;
    watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onLine = Number(entry.target.dataset.phrase);
        }
        update();
      },
      { rootMargin: `-${line}% 0px -${99 - line}% 0px` }
    );
    blocks.forEach((block) => watcher.observe(block));
  };

  if (endings.length && blocks.length) {
    watch();
    small.addEventListener("change", watch);
    if (header) {
      new IntersectionObserver(([entry]) => {
        atTop = entry.isIntersecting;
        update();
      }).observe(header);
    }
  }

  /* 4. Copy the email address. */
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((button) => {
    if (!navigator.clipboard) return;
    const label = button.querySelector("[data-label]");
    const idle = label.textContent;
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
      label.textContent = copied ? button.dataset.done : button.dataset.fail;
      if (status) status.textContent = copied ? button.dataset.announce : button.dataset.fail;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove("is-done");
        label.textContent = idle;
        if (status) status.textContent = "";
      }, 2000);
    });
  });
})();
