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
        }, 1000);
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
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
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
        end: "bottom top",
        toggleActions: "play none none none",
        markers: debugMarkers
      },
      y: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.12,
      ease: "power3.out"
    });


  });

if (typeof AOS !== "undefined") AOS.init({ duration: 800, once: true });

// Keep the redesign visible until the original screenshot is available.
document.querySelectorAll(".comparison").forEach((frame) => {
  const original = frame.querySelector(".comparison-before");
  const slider = frame.querySelector("input");
  let width = frame.clientWidth;

  function updateComparison() {
    const before = slider.valueAsNumber;
    const divider = width * before / 100;
    frame.style.setProperty("--split", before + "%");
    frame.style.setProperty("--before-space", divider + "px");
    frame.style.setProperty("--after-space", (width - divider) + "px");
    // Allow for each label's width, its edge inset and a small gap.
    frame.classList.toggle("show-before", divider >= 82);
    frame.classList.toggle("show-after", width - divider >= 72);
    slider.setAttribute("aria-valuetext", `${before}% original, ${100 - before}% redesign`);
  }

  function enableComparison() {
    new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      updateComparison();
    }).observe(frame);
    updateComparison();
    slider.hidden = false;
    frame.classList.add("ready");
  }

  slider.addEventListener("input", updateComparison);
  if (original.naturalWidth) enableComparison();
  else original.addEventListener("load", enableComparison, { once: true });
});

// Formspree
const contactReadyAt = performance.now() + 2000;
let toastDismissTimer;
let toastHideTimer;
document
  .getElementById("contact-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    const form = e.target;
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton.disabled) return;
    const toast = document.getElementById("form-toast");
    const toastText = document.getElementById("form-toast-text");

    function showToast(message, type = "success", duration = 3000) {
      clearTimeout(toastDismissTimer);
      clearTimeout(toastHideTimer);
      toastText.textContent = message;
      toast.classList.remove("hidden", "success", "error");
      toast.classList.add(type);
      requestAnimationFrame(() => toast.classList.add("show"));
      toastDismissTimer = setTimeout(() => {
        toast.classList.remove("show");
        toastHideTimer = setTimeout(() => toast.classList.add("hidden"), 500);
      }, duration);
    }

    if (performance.now() < contactReadyAt) {
      showToast("Please wait a moment and try again.", "error");
      return;
    }

    submitButton.disabled = true;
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
    } finally {
      submitButton.disabled = false;
    }
  });

// ---------- Projects: individual scroll reveals ----------
window.addEventListener("load", () => {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray(".projects-grid .projects-content").forEach((project) => {
        const imageFrame = project.querySelector(".projects-content-images");
        const text = project.querySelector(".project-showcase-text");

        // Each project has its own trigger, instead of animating the entire gallery.
        gsap.timeline({
          scrollTrigger: { trigger: project, start: "top 88%", once: true },
          defaults: { ease: "power3.out" }
        })
          .fromTo(imageFrame, { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 0.8, clearProps: "clipPath" })
          .fromTo(imageFrame, { scale: 0.965 }, { scale: 1, duration: 1.05 }, 0)
          .from(text.children, { y: 20, opacity: 0, duration: 0.45,
            stagger: 0.075, clearProps: "transform,opacity" }, 0.24);
      });
  });
});

// ---------- Project details: accessible, interruptible GSAP accordion ----------
document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const refresh = () => {
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
  };
  // Stack alternating cards independently, restoring their original order on mobile.
  const mobile = window.matchMedia("(max-width: 768px)");
  document.querySelectorAll(".projects-grid").forEach((grid) => {
    const cards = [...grid.querySelectorAll(":scope > .projects-content")];
    // Measure only the summaries so expanding details never resizes the other column.
    const summaries = cards.map(card => card.querySelector(".project-showcase"));
    const alignPairs = () => {
      if (mobile.matches) return;
      const heights = summaries.map(summary => summary.getBoundingClientRect().height);
      for (let i = 0; i + 1 < summaries.length; i += 2) {
        const difference = heights[i + 1] - heights[i];
        summaries[i].style.marginBottom = Math.max(0, difference) + "px";
        summaries[i + 1].style.marginBottom = Math.max(0, -difference) + "px";
      }
    };
    const observer = new ResizeObserver(alignPairs);
    const columns = [document.createElement("div"), document.createElement("div")];
    columns.forEach((column) => column.className = "projects-column");
    const layout = () => {
      if (mobile.matches) {
        observer.disconnect();
        summaries.forEach(summary => summary.style.removeProperty("margin-bottom"));
        grid.append(...cards);
        columns.forEach((column) => column.remove());
      } else {
        grid.append(...columns);
        cards.forEach((card, index) => columns[index % 2].append(card));
        summaries.forEach(summary => observer.observe(summary));
        alignPairs();
      }
    };
    if (!mobile.matches) layout();
    mobile.addEventListener("change", () => {
      layout();
      refresh();
    });
  });

  document.querySelectorAll(".projects-grid .project-toggle").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    const inner = panel.querySelector(".project-details-inner");
    const label = btn.querySelector(".label");
    let animation;

    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      if (animation) animation.kill();
      const height = panel.hidden ? 0 : panel.getBoundingClientRect().height;
      btn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? "Show less" : "Read more";
      panel.inert = !open;

      if (reducedMotion.matches || typeof gsap === "undefined") {
        panel.hidden = !open;
        panel.style.removeProperty("height");
        refresh();
        return;
      }
      panel.hidden = false;
      animation = gsap.fromTo(panel, { height }, {
        height: open ? inner.offsetHeight : 0,
        duration: 0.42, ease: "power3.inOut",
        onComplete: () => {
          panel.hidden = !open;
          panel.style.removeProperty("height");
          refresh();
        }
      });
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

  const footerLinks = document.querySelectorAll(".footer-links a, .about-cta");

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

  // logo scroll to top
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
const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (typeof ScrollTrigger !== "undefined") ScrollTrigger.clearScrollMemory("manual");
toTop();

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

window.addEventListener("pageshow", (e) => {
  if (e.persisted) toTop();
});

// ---------- components sticky horizontal scroll----------
window.addEventListener("load", () => {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  const scrollWrap = document.querySelector(".components-scroll");
  const viewport = document.querySelector(".components-viewport");
  const track = document.querySelector(".components-grid");
  const cards = gsap.utils.toArray(".component-card");

  if (!scrollWrap || !viewport || !track || cards.length < 2) return;

  ScrollTrigger.config({ ignoreMobileResize: true });

  const html = document.documentElement;
  const steps = cards.length - 1;
  scrollWrap.style.setProperty("--panels", cards.length);

  const snaps = document.createElement("div");
  snaps.className = "components-snaps";
  snaps.setAttribute("aria-hidden", "true");
  cards.forEach(() => snaps.appendChild(document.createElement("div")));
  scrollWrap.appendChild(snaps);
  
  const getDistance = () => steps * viewport.clientWidth;

  const slide = gsap.to(track, { x: () => -getDistance(), ease: "none" });

  const setSnap = (on) => html.classList.toggle("components-snap", !!on);

  const CHROMIUM_SMOOTHING = 1;
  const isChromium = /Chrome|Chromium|Edg\//.test(navigator.userAgent);
  
  const st = ScrollTrigger.create({
    trigger: scrollWrap,
    start: "top top",
    end: () => "+=" + steps * snaps.firstElementChild.offsetHeight,
    animation: slide,
    scrub: isChromium ? CHROMIUM_SMOOTHING : true,
    invalidateOnRefresh: true,
    onToggle: (self) => setSnap(self.isActive),
    onRefresh: (self) => setSnap(self.isActive),
  });
  
  const EDGE = 2;
  const LEAD = () => window.innerHeight * 0.5;

  function armFor(dir) {
    const y = window.scrollY;
    const s = st.start;
    const e = st.end;

    if (y < s - LEAD() || y > e + LEAD()) return setSnap(false);

    if (y <= s + EDGE) return setSnap(dir > 0);
    if (y >= e - EDGE) return setSnap(dir < 0);

    setSnap(true);
  }

  window.addEventListener("wheel", (e) => armFor(Math.sign(e.deltaY)), { passive: true });

  let touchY = 0;
  let touchArmed = false;
  window.addEventListener("touchstart", (e) => {
    touchY = e.touches[0].clientY;
    touchArmed = false;
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchArmed) return;
    const dy = touchY - e.touches[0].clientY;
    if (Math.abs(dy) < 2) return;
    touchArmed = true;
    armFor(Math.sign(dy));
  }, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) armFor(1);
    else if (["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) armFor(-1);
  });

  window.addEventListener("resize", () => setSnap(false));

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
