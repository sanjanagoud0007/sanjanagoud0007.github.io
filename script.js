/* Pose engine: 9 pre-rendered head directions, picked from the pointer's angle.
   Grid index:  0 1 2
                3 4 5
                6 7 8   (4 = looking at the viewer) */
(() => {
  const el = document.getElementById("character");
  if (!el) return;
  const imgs = [...el.querySelectorAll("img")];
  const hint = document.querySelector(".hint");

  const DEADZONE = 0.18;      // cursor close to her face -> look at viewer (fraction of character size)
  const IDLE_MS = 1400;       // cursor still this long -> look back at viewer
  // 8 sectors starting at "right" (0 rad), going clockwise in screen coords (y down)
  // Columns are swapped on purpose: in this sheet the EYES look opposite to the head turn,
  // and the eyes are what reads as "looking at the cursor".
  const SECTOR_TO_POSE = [3, 6, 7, 8, 5, 2, 1, 0];

  let current = 4, idleTimer = null;

  // Preload so the first turn never flashes
  imgs.forEach(i => { const p = new Image(); p.src = i.src; });

  function show(pose) {
    if (pose === current) return;
    imgs[current].classList.remove("on");
    imgs[pose].classList.add("on");
    current = pose;
  }

  function poseFor(x, y) {
    const r = el.getBoundingClientRect();
    // aim at the face (upper-middle of the image), not the image centre
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
    const dx = x - cx, dy = y - cy;
    if (Math.hypot(dx, dy) < r.width * DEADZONE) return 4;
    const a = Math.atan2(dy, dx);                       // -PI..PI, 0 = right
    const sector = Math.round(((a + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 4)) % 8;
    return SECTOR_TO_POSE[sector];
  }

  function look(x, y) {
    show(poseFor(x, y));
    hint && hint.classList.add("hide");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => show(4), IDLE_MS);
  }

  window.addEventListener("pointermove", e => look(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", e => look(e.clientX, e.clientY), { passive: true });
  document.addEventListener("mouseleave", () => show(4));

  // Touch devices: no hover, so she glances around occasionally on her own
  const noHover = window.matchMedia("(hover: none)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (noHover && !reduced) {
    const tour = [3, 4, 5, 4, 1, 4, 7, 4];
    let k = 0;
    setInterval(() => { show(tour[k++ % tour.length]); }, 1600);
  }
})();

/* Fade sections in as they scroll into view */
(() => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
})();
