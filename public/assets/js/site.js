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

  /* 3. Every service screen keeps its text clear of the sticky head, however tall the head gets. */
  const story = document.querySelector(".story");
  const head = document.querySelector(".story__head");
  if (story && head && "ResizeObserver" in window) {
    new ResizeObserver(() => story.style.setProperty("--head-h", `${head.offsetHeight}px`)).observe(head);
  }

  /* 4. The sentence: its ending and the brass bar follow the screen in view.
        While the header is still on screen, the first ending stays. */
  const endings = [...document.querySelectorAll(".phrase__item")];
  const blocks = [...document.querySelectorAll("[data-phrase]")];
  const tabs = [...document.querySelectorAll(".tabs__tab")];
  const bar = document.querySelector(".tabs__bar");
  const header = document.querySelector(".header");
  let current = 0;
  let onLine = 0;
  let atTop = true;

  const moveBar = () => {
    if (!bar) return;
    const tab = tabs[current - 1];
    bar.style.setProperty("--x", tab ? `${tab.offsetLeft}px` : "0px");
    bar.style.setProperty("--s", tab ? tab.offsetWidth / 100 : 0);
  };

  const show = (next) => {
    if (next === current || !endings[next]) return;
    endings.forEach((ending, i) => {
      // Only the outgoing and incoming endings animate; the others jump out of sight.
      ending.classList.toggle("is-instant", i !== current && i !== next);
      ending.dataset.pos = i < next ? "above" : i > next ? "below" : "current";
    });
    tabs.forEach((tab, i) => {
      if (i === next - 1) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    current = next;
    moveBar();
  };
  const update = () => show(atTop ? 0 : onLine);

  if (endings.length && blocks.length) {
    // The reading line runs across the middle of the screen, and one screen always covers it.
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onLine = Number(entry.target.dataset.phrase);
        }
        update();
      },
      { rootMargin: "-50% 0px -49% 0px" }
    );
    blocks.forEach((block) => watcher.observe(block));
    if (header) {
      new IntersectionObserver(([entry]) => {
        atTop = entry.isIntersecting;
        update();
      }).observe(header);
    }
  }

  // Keep the bar under the current service when the row reflows.
  if (bar && "ResizeObserver" in window) new ResizeObserver(moveBar).observe(bar.parentElement);

  /* 5. The finale: one more step at the bottom and everything falls into one card. Scrolling up takes it apart. */
  const finale = document.querySelector(".finale");
  const cardMark = document.querySelector("[data-card-mark]");
  if (finale && cardMark) {
    new IntersectionObserver(([entry]) => finale.classList.toggle("is-card", entry.isIntersecting), {
      rootMargin: "-50% 0px -49% 0px",
    }).observe(cardMark);
  }

  /* 6. Copy the email address. */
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
