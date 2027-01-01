const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Carousels: a native scrolling row, looped by keeping a copy of the slides on
// each side and quietly stepping back to the middle set whenever it settles.
for (const root of document.querySelectorAll(".carousel")) {
  const track = root.querySelector(".track");
  const originals = [...track.children];
  const n = originals.length;
  const name = root.getAttribute("aria-label");

  originals.forEach((s, i) => {
    s.setAttribute("role", "group");
    s.setAttribute("aria-label", `${i + 1} of ${n}`);
  });
  track.setAttribute("role", "presentation");
  const copies = () => originals.map((s) => {
    const c = s.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    c.querySelectorAll("a").forEach((a) => { a.tabIndex = -1; });
    return c;
  });
  track.prepend(...copies());
  track.append(...copies());
  const slides = [...track.children];

  const dots = originals.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Show ${name.toLowerCase()} slide ${i + 1}`);
    b.append(document.createElement("span"));
    b.addEventListener("click", () => go(n + i));
    return b;
  });
  root.querySelector(".dots").append(...dots);

  const left = (i) => slides[i].offsetLeft + slides[i].offsetWidth / 2 - track.clientWidth / 2;
  const nearest = () => {
    let best = 0;
    slides.forEach((_, i) => {
      if (Math.abs(left(i) - track.scrollLeft) < Math.abs(left(best) - track.scrollLeft)) best = i;
    });
    return best;
  };
  // Our own eased glide, so that quick clicks add up and every browser moves alike.
  let target = n, frame = 0;
  const halt = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    track.style.scrollSnapType = "";
  };
  const jump = (i) => {
    halt();
    target = i;
    track.scrollLeft = left(i);
  };
  const go = (i) => {
    if (calm.matches) return jump(i);
    halt();
    target = i;
    track.style.scrollSnapType = "none";
    const from = track.scrollLeft, to = left(i), start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / 750));
      track.scrollLeft = from + (to - from) * (1 - (1 - p) ** 4);
      if (p < 1) frame = requestAnimationFrame(tick);
      else jump(n + (i % n));
    };
    frame = requestAnimationFrame(tick);
  };
  const step = (d) => {
    // Shift one full set toward the middle first if the next slide is past the end.
    if (!slides[target + d]) {
      const shift = d > 0 ? -n : n;
      track.style.scrollSnapType = "none";
      track.scrollLeft += left(n + shift) - left(n);
      target += shift;
    }
    go(target + d);
  };
  // A hand on the row always wins.
  for (const type of ["wheel", "touchstart", "pointerdown"]) {
    track.addEventListener(type, () => { if (frame) halt(); }, { passive: true });
  }

  let at = -1;
  const mark = (i) => {
    at = i;
    slides.forEach((s, k) => s.classList.toggle("active", k % n === i % n));
    dots.forEach((d, k) => (k === i % n ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
  };

  let timer, touching = false;
  const settle = () => {
    if (!frame && !touching) jump(n + (nearest() % n));
  };
  track.addEventListener("touchstart", () => { touching = true; }, { passive: true });
  for (const type of ["touchend", "touchcancel"]) {
    track.addEventListener(type, () => {
      touching = false;
      clearTimeout(timer);
      timer = setTimeout(settle, 140);
    });
  }
  track.addEventListener("scroll", () => {
    const i = nearest();
    if (i !== at) mark(i);
    clearTimeout(timer);
    timer = setTimeout(settle, 140);
  }, { passive: true });
  // Re-center when the width changes, but not when a loading picture changes the height.
  let width = track.clientWidth;
  new ResizeObserver(() => {
    if (track.clientWidth === width) return;
    width = track.clientWidth;
    jump(n + ((frame ? target : at) % n));
  }).observe(track);

  root.querySelector(".prev").addEventListener("click", () => step(-1));
  root.querySelector(".next").addEventListener("click", () => step(1));
  // Clicking a slide at the edge brings it to the middle.
  track.addEventListener("click", (e) => {
    const s = e.target.closest(".slide");
    if (!s || s.classList.contains("active")) return;
    e.preventDefault();
    go(slides.indexOf(s));
  });

  // Rotation holds while someone is reading and while it is off screen.
  const holds = new Set(["offscreen"]);
  const hold = (why, on) => {
    on ? holds.add(why) : holds.delete(why);
    root.classList.toggle("held", holds.size > 0);
  };
  track.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold("hover", true); });
  track.addEventListener("pointerleave", () => hold("hover", false));
  track.addEventListener("focusin", () => hold("focus", true));
  track.addEventListener("focusout", () => hold("focus", false));
  new IntersectionObserver(([e]) => hold("offscreen", !e.isIntersecting), { threshold: 0.4 }).observe(track);
  root.querySelector(".dots").addEventListener("animationend", () => step(1));

  const pause = root.querySelector(".pause");
  const stop = (on) => {
    root.classList.toggle("stopped", on);
    pause.setAttribute("aria-label", on ? "Start rotation" : "Pause rotation");
  };
  pause.addEventListener("click", () => stop(!root.classList.contains("stopped")));

  stop(calm.matches);
  root.classList.add("ready", "held");
  root.querySelector(".controls").hidden = false;
  mark(n);
  jump(n);
}

// Bar: appears after the opening and marks the current section.
// On phones it is always there and holds the menu.
const bar = document.getElementById("bar");
const menu = bar.querySelector(".menu");
const phone = matchMedia("(max-width: 43.99rem)");
let opening = true;
const showBar = () => {
  bar.classList.toggle("on", !opening);
  bar.inert = opening && !phone.matches;
};
new IntersectionObserver(([e]) => {
  opening = e.isIntersecting;
  showBar();
}, { rootMargin: "-80px 0px 0px" }).observe(document.getElementById("top"));

const openMenu = (on) => {
  bar.classList.toggle("open", on);
  menu.setAttribute("aria-expanded", on);
};
menu.addEventListener("click", () => openMenu(!bar.classList.contains("open")));
bar.querySelector("nav").addEventListener("click", (e) => { if (e.target.closest("a")) openMenu(false); });
document.addEventListener("click", (e) => { if (!bar.contains(e.target)) openMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !bar.classList.contains("open")) return;
  openMenu(false);
  menu.focus();
});
phone.addEventListener("change", () => { openMenu(false); showBar(); });

const links = [...bar.querySelectorAll("nav a")];
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const link = links.find((a) => a.hash === `#${e.target.id}`);
    if (e.isIntersecting) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
}, { rootMargin: "-45% 0px -54%" });
links.forEach((a) => spy.observe(document.querySelector(a.hash)));
