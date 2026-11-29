// preloader 100% screen //
document.addEventListener("DOMContentLoaded", () => {
  let progress = 0;
  const progressText = document.getElementById("progress-text");
  const preloader = document.getElementById("preloader");

  document.body.style.overflow = "hidden";

  function updateProgress() {
    if (progress < 100) {
      progress += Math.floor(Math.random() * 11) + 8;
      if (progress > 100) progress = 100;

      progressText.textContent = progress + "%";

      const delay = Math.floor(Math.random() * 200) + 20;
      setTimeout(updateProgress, delay);
    } else {
      // Pause at 100% before sliding
      setTimeout(() => {
        preloader.classList.add("preloader-finish");

        // Re-enable scrolling when preloader slides away
        document.body.style.overflow = "auto";

        setTimeout(() => {
          preloader.style.display = "none";
        }, 1000); // match CSS transition
      }, 500); // pause time
    }
  }

  updateProgress();
});

  
   document.addEventListener("DOMContentLoaded", () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.about-content-text').forEach(el => {
    observer.observe(el);
  });
});

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  window.addEventListener('load', () => {
    const debugMarkers = false;

    const tags = document.querySelectorAll('.skills .tag');
    if (!tags.length) {
      console.warn('GSAP: no elements found with selector ".skills .tag"');
      return;
    }

    gsap.from(tags, {
      scrollTrigger: {
        trigger: ".skills",
        start: "top 80%",
        end: () => "+=" + steps * snaps.firstElementChild.offsetHeight,
        toggleActions: "play none none none",
        markers: debugMarkers
      },
      y: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.12,
      ease: "power3.out"
    });

    gsap.from(".projects .projects-content", {
      scrollTrigger: {
        trigger: ".projects",
        start: "top 75%",
        toggleActions: "play none none none"
      },
      opacity: 0,
      y: 60,
      duration: 0.8,
      stagger: 0.18,
      ease: "power3.out"
    });

    gsap.from(".projects .projects-content-images img", {
      scrollTrigger: {
        trigger: ".projects",
        start: "top 85%",
        toggleActions: "play none none none"
      },
      opacity: 0,
      scale: 0.98,
      duration: 0.9,
      stagger: 0.18,
      ease: "power3.out"
    });
  });

AOS.init({ duration: 800, once: true });

// Formspree (contact form)
// Toast-based Formspree handler
document
  .getElementById("contact-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    const form = e.target;
    const toast = document.getElementById("form-toast");
    const toastText = document.getElementById("form-toast-text");

    function showToast(message, type = "success", duration = 3000) {
      toastText.textContent = message;
      toast.classList.remove("hidden", "success", "error");
      toast.classList.add(type);
      requestAnimationFrame(() => toast.classList.add("show"));
      setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.classList.add("hidden"), 500);
      }, duration);
    }

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        showToast("Message sent successfully!", "success");
        form.reset();
      } else {
        showToast("Oops! Something went wrong.", "error");
      }
    } catch (error) {
      showToast("Network error. Please try again later.", "error");
    }
  });

// ---------- Project "Read more" toggles ----------
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  document.querySelectorAll(".project-toggle").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const blocks = panel.querySelectorAll(".detail-block");
    const arrow = btn.querySelector(".arrow");
    const label = btn.querySelector(".label");

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out" },
      onComplete: () => ScrollTrigger.refresh(),
      onReverseComplete: () => {
        gsap.set(panel, { visibility: "hidden" });
        ScrollTrigger.refresh();
      },
    });

    tl.set(panel, { visibility: "visible" })
      .fromTo(panel, { height: 0 }, { height: "auto", duration: 0.6 })
      .fromTo(
        blocks,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.12 },
        "-=0.3",
      )
      .to(arrow, { rotation: 180, duration: 0.4 }, 0);

    if (reduceMotion) tl.timeScale(100);

    let open = false;
    btn.addEventListener("click", () => {
      open = !open;
      btn.setAttribute("aria-expanded", open);
      label.textContent = open ? "Show less" : "Read more";
      open ? tl.play() : tl.reverse();
    });
  });
});

// ---------- Navbar / menu / transitions ----------
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const pageTransition = document.getElementById("page-transition");
  const allNavLinks = navLinks.querySelectorAll("a");
  const logoLink = document.querySelector(".navbar .logo-img").parentElement;

  const footerLinks = document.querySelectorAll(".footer-links a");

  // Toggle mobile menu
  menuToggle.addEventListener("click", () => {
    menuToggle.classList.toggle("active");
    navLinks.classList.toggle("open");
  });

  // Close mobile menu when clicking/tapping outside of it
  document.addEventListener("click", (e) => {
    const isOpen = navLinks.classList.contains("open");
    const clickedInsideMenu = navLinks.contains(e.target);
    const clickedToggle = menuToggle.contains(e.target);

    if (isOpen && !clickedInsideMenu && !clickedToggle) {
      menuToggle.classList.remove("active");
      navLinks.classList.remove("open");
    }
  });

  // Overlay page transition handler
  function handleTransition(href) {
    pageTransition.classList.add("active");

    setTimeout(() => {
      const targetSection = document.querySelector(href);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 300);

    setTimeout(() => {
      pageTransition.classList.add("exit");

      setTimeout(() => {
        pageTransition.classList.remove("active", "exit");
      }, 600);
    }, 600);
  }

  // Navbar link clicks
  allNavLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");

      if (href.startsWith("#")) {
        e.preventDefault();
        menuToggle.classList.remove("active");
        navLinks.classList.remove("open");
        handleTransition(href);
      }
    });
  });

  // Footer link clicks
  footerLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");

      if (href.startsWith("#")) {
        e.preventDefault();
        handleTransition(href);
      }
    });
  });

  // Logo click: scroll to top with transition
  logoLink.addEventListener("click", (e) => {
    e.preventDefault();

    menuToggle.classList.remove("active");
    navLinks.classList.remove("open");

    pageTransition.classList.add("active");

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 300);

    setTimeout(() => {
      pageTransition.classList.add("exit");

      setTimeout(() => {
        pageTransition.classList.remove("active", "exit");
      }, 600);
    }, 600);
  });
});

// ---------- Always start at the top on refresh ----------
// The browser AND ScrollTrigger both try to restore your old scroll position on reload.
// (There is also a tiny script in <head> that switches the browser's restore off as early as possible.)
// "instant" matters: with CSS scroll-behavior: smooth a plain scrollTo(0, 0) would animate
// and can lose the race against the browser's own restore.
const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (typeof ScrollTrigger !== "undefined") ScrollTrigger.clearScrollMemory("manual");
toTop();

// Some browsers (Firefox especially) restore the position AFTER load, so reset again a few times
window.addEventListener("load", () => {
  toTop();
  requestAnimationFrame(toTop);
  setTimeout(toTop, 100);
  setTimeout(() => {
    toTop();
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
  }, 400);
});

window.addEventListener("beforeunload", () => {
  if (typeof ScrollTrigger !== "undefined") ScrollTrigger.clearScrollMemory("manual");
  toTop();
});

// back/forward cache (Safari, Firefox): page restored without re-running scripts
window.addEventListener("pageshow", (e) => {
  if (e.persisted) toTop();
});

// ---------- Components: sticky horizontal scroll + native CSS scroll-snap ----------
// The panel area is held in place with CSS position: sticky (not a GSAP pin).
// Chrome moves sticky elements in sync with the scroll itself, so nothing jumps
// when the section "locks" or "unlocks". GSAP only slides the row sideways.
window.addEventListener("load", () => {
  const scrollWrap = document.querySelector(".components-scroll");
  const viewport = document.querySelector(".components-viewport");
  const track = document.querySelector(".components-grid");
  const cards = gsap.utils.toArray(".component-card");

  if (!scrollWrap || !viewport || !track || cards.length < 2) return;

  // Stops mobile address-bar show/hide from re-calculating (and jumping) the section
  ScrollTrigger.config({ ignoreMobileResize: true });

  const html = document.documentElement;
  const steps = cards.length - 1;
  scrollWrap.style.setProperty("--panels", cards.length);

  // One invisible snap target per panel. The browser snaps between these natively.
  const snaps = document.createElement("div");
  snaps.className = "components-snaps";
  snaps.setAttribute("aria-hidden", "true");
  cards.forEach(() => snaps.appendChild(document.createElement("div")));
  scrollWrap.appendChild(snaps);

  // Each card is exactly as wide as the visible area (scrollbar excluded),
  // so at every snap point a card lines up perfectly with the edges.
  const getDistance = () => steps * viewport.clientWidth;

  // 1) Slide the row sideways, tied directly to scroll
  const slide = gsap.to(track, { x: () => -getDistance(), ease: "none" });

  // !! matters: toggle(name, undefined) FLIPS the class instead of removing it
  const setSnap = (on) => html.classList.toggle("components-snap", !!on);

  // Chromium (Chrome, Edge, Opera...) snaps much faster than Firefox, and the browser doesn't let
  // pages change that speed. So there we let the panels trail the scroll by a moment, which turns
  // the quick snap into a slower, smoother glide. Firefox already feels right, so it stays 1:1.
  //   0.6 = slightly softer   1 = noticeably slower   1.5 = very floaty
  const CHROMIUM_SMOOTHING = 1;
  const isChromium = /Chrome|Chromium|Edg\//.test(navigator.userAgent);

  // start/end come from the same element as the snap targets, so they always match:
  // (wrapper height - one screen) = (panels - 1) snap steps
  const st = ScrollTrigger.create({
    trigger: scrollWrap,
    start: "top top",
    end: "bottom bottom",
    animation: slide,
    scrub: isChromium ? CHROMIUM_SMOOTHING : true,
    invalidateOnRefresh: true,
    // snapping is on while we're inside the section, off everywhere else
    onToggle: (self) => setSnap(self.isActive),
    onRefresh: (self) => setSnap(self.isActive),
  });

  // 2) Snap is ON inside the section so even a single notch snaps straight to the next panel.
  //    The only exception: at the first/last panel it must be OFF when you scroll OUT of
  //    the section (otherwise snap would pull you back in). So we decide from the scroll
  //    DIRECTION, the moment the wheel / finger / key input starts, before any scrolling happens.
  const EDGE = 2;                              // px tolerance
  const LEAD = () => window.innerHeight * 0.5; // arm snap this far BEFORE the section, so the
                                               // notch that scrolls you into it is already snapping

  function armFor(dir) {
    const y = window.scrollY;
    const s = st.start;
    const e = st.end;

    if (y < s - LEAD() || y > e + LEAD()) return setSnap(false); // far outside the section

    // first panel (and the approach to it): going down = enter, going up = leave
    if (y <= s + EDGE) return setSnap(dir > 0);
    // last panel (and the approach to it): going up = enter, going down = leave
    if (y >= e - EDGE) return setSnap(dir < 0);

    setSnap(true); // between panels: always snapping
  }

  // mouse wheel / trackpad
  window.addEventListener("wheel", (e) => armFor(Math.sign(e.deltaY)), { passive: true });

  // touch
  let touchY = 0;
  let touchArmed = false;
  window.addEventListener("touchstart", (e) => {
    touchY = e.touches[0].clientY;
    touchArmed = false;
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchArmed) return;
    const dy = touchY - e.touches[0].clientY; // >0 = swiping up = scrolling down
    if (Math.abs(dy) < 2) return;
    touchArmed = true;
    armFor(Math.sign(dy));
  }, { passive: true });

  // keyboard
  window.addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) armFor(1);
    else if (["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) armFor(-1);
  });

  window.addEventListener("resize", () => setSnap(false));

  // 3) Re-measure whenever the page's size changes WITHOUT a window resize.
  //    In Chrome on Windows the scrollbar takes up space, so when the preloader gives the
  //    scrollbar back (or a "Read more" panel opens, fonts load...), the page gets narrower,
  //    text re-wraps and everything moves, but no "resize" event fires. Without this, GSAP
  //    keeps the old positions while the snap points have moved = panels stop a bit short.
  let lastW = html.clientWidth;
  let lastH = document.body.scrollHeight;
  let refreshTimer;
  new ResizeObserver(() => {
    const w = html.clientWidth;
    const h = document.body.scrollHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
  }).observe(document.body);
});