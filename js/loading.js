// Run before third-party animation scripts so they can't delay the timeout.
(() => {
  const overlay = document.getElementById("preloader");
  const progress = document.getElementById("progress-text");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection?.saveData;
  const start = performance.now();
  const minimumDuration = 1500;
  if (reducedMotion) progress.textContent = "Loading…";
  document.body.style.overflow = "hidden";

  function finish() {
    clearTimeout(timeout);
    clearTimeout(hold);
    cancelAnimationFrame(frame);
    document.body.style.overflow = "";
    overlay.classList.add("preloader-finish");
    setTimeout(() => overlay.remove(), reducedMotion ? 0 : 1000);
  }
  let frame, hold;
  const timeout = setTimeout(finish, 4000);

  // The browser selects the appropriate mobile or desktop source for each picture.
  const images = new Map();
  for (const image of document.images) {
    if (saveData && image.loading === "lazy") continue;
    image.loading = "eager";
    images.set(image.currentSrc || image.src, image);
  }

  // Reuse the resolved CSS URLs so background changes need no matching JS edits.
  if (!saveData) {
    for (const card of document.querySelectorAll(".component-card")) {
      const background = getComputedStyle(card).backgroundImage;
      const url = background.match(/url\("([^"]+)"\)/)?.[1];
      if (!url || images.has(url)) continue;
      const image = new Image();
      image.src = url;
      images.set(url, image);
    }
  }

  // Count settled resources so a broken image can't block the page.
  const resources = [document.fonts.ready, ...Array.from(images.values(), image => image.decode())];
  let completed = 0;
  function advance() {
    completed++;
    if (reducedMotion && completed === resources.length) finish();
  }
  resources.forEach(resource => resource.then(advance, advance));

  // Pace cached visits without showing more progress than has actually completed.
  const pauses = [0.2, 0.47, 0.75].map(position => ({
    position: position + Math.random() * 0.1,
    duration: 70 + Math.random() * 40
  }));
  const movingTime = minimumDuration - pauses.reduce((sum, pause) => sum + pause.duration, 0);

  function render(now) {
    let elapsed = Math.max(0, now - start);
    for (const pause of pauses) {
      const sincePause = elapsed - pause.position * movingTime;
      if (sincePause <= 0) break;
      elapsed -= Math.min(sincePause, pause.duration);
    }
    const fraction = Math.min(completed / resources.length, elapsed / movingTime);
    progress.textContent = Math.floor(fraction * 100) + "%";
    if (fraction === 1) {
      hold = setTimeout(finish, 250);
    } else {
      frame = requestAnimationFrame(render);
    }
  }
  if (!reducedMotion) frame = requestAnimationFrame(render);
})();
