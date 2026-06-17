

document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initScrollProgress();
  initNavbar();
  initScrollReveal();
  initTypingEffect();
  initCounters();
  initContactForm();
  initBackToTop();
  initFooterYear();
  initGraphCanvas();
});

/* ---------------------------------------------------------
   1. PRELOADER
   Hides the loading screen once the page has fully loaded.
--------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  window.addEventListener("load", () => {
    // Small delay so the animation doesn't feel abrupt on fast connections
    setTimeout(() => preloader.classList.add("hidden"), 350);
  });
}

/* ---------------------------------------------------------
   2. SCROLL PROGRESS BAR
   A thin bar at the top of the page that fills up as the
   visitor scrolls from top to bottom.
--------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;

  const updateBar = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = percent + "%";
  };

  window.addEventListener("scroll", updateBar, { passive: true });
  updateBar();
}

/* ---------------------------------------------------------
   3. NAVBAR
   Handles the mobile hamburger menu and highlights the link
   for whichever section is currently in view.
--------------------------------------------------------- */
function initNavbar() {
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  // --- Mobile menu toggle ---
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      hamburger.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close the menu whenever a link is tapped (mobile UX)
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        hamburger.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- Active link highlighting based on scroll position ---
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === id);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -45% 0px" } // triggers when section crosses the middle of the screen
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------------------------------------------------------
   4. SCROLL REVEAL
   Fades and slides elements into place the first time they
   enter the viewport. Uses the .reveal / .visible classes
   defined in style.css.
--------------------------------------------------------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Small stagger so groups of cards don't all pop in at once
          setTimeout(() => entry.target.classList.add("visible"), index * 60);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------
   5. HERO TYPING EFFECT
   Types out a rotating list of roles, pauses, then deletes
   and moves to the next one — all built from resume content.
--------------------------------------------------------- */
function initTypingEffect() {
  const el = document.getElementById("typedRole");
  if (!el) return;

  const roles = [
    "Frontend Developer",
    "DSA Problem Solver",
    "AI & ML Undergraduate",
    "Aspiring SDE Intern",
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const TYPING_SPEED = 70;
  const DELETING_SPEED = 40;
  const PAUSE_AFTER_TYPING = 1600;
  const PAUSE_AFTER_DELETING = 400;

  function tick() {
    const currentRole = roles[roleIndex];

    if (!isDeleting) {
      charIndex++;
      el.textContent = currentRole.slice(0, charIndex);

      if (charIndex === currentRole.length) {
        isDeleting = true;
        setTimeout(tick, PAUSE_AFTER_TYPING);
        return;
      }
      setTimeout(tick, TYPING_SPEED);
    } else {
      charIndex--;
      el.textContent = currentRole.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, PAUSE_AFTER_DELETING);
        return;
      }
      setTimeout(tick, DELETING_SPEED);
    }
  }

  tick();
}

/* ---------------------------------------------------------
   6. ANIMATED COUNTERS
   Counts up from 0 to the target number once the achievements
   section scrolls into view. Reads data-target / data-decimals
   / data-suffix attributes set in the HTML.
--------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll(".counter-num");
  if (!counters.length) return;

  const DURATION = 1400; // ms

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / DURATION, 1);
      // Ease-out so the count settles smoothly instead of stopping abruptly
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ---------------------------------------------------------
   7. CONTACT FORM
   This is a front-end-only demo: it validates the fields and
   shows a confirmation message, but does not actually send an
   email. To make it functional, connect it to a service like
   Formspree (https://formspree.io) or EmailJS — both let a
   static site send real emails without a custom backend.
--------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      status.textContent = "Please fill in every field before sending.";
      status.style.color = "#ff7a7a";
      return;
    }

    // ----- Replace this block with a real API call to send the message -----
    // Example using Formspree:
    // fetch("https://formspree.io/f/your-form-id", { method: "POST", body: new FormData(form) });

    status.style.color = "var(--cyan)";
    status.textContent = "Thanks! Your message has been noted — I'll get back to you soon.";
    form.reset();
  });
}

/* ---------------------------------------------------------
   8. BACK TO TOP BUTTON
   Appears after the visitor scrolls down a bit, scrolls
   smoothly back to the hero section when clicked.
--------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.classList.toggle("show", window.scrollY > 480);
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------------------------------------------------------
   9. FOOTER YEAR
   Keeps the copyright year in the footer always current.
--------------------------------------------------------- */
function initFooterYear() {
  const el = document.getElementById("footerYear");
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------
   10. HERO GRAPH CANVAS — signature visual
   Draws a small animated network of nodes and edges, a nod
   to the graph-algorithm topic listed under DSA strengths.
   Nodes drift gently and edges pulse to suggest data moving
   through the graph, like a traversal.
--------------------------------------------------------- */
function initGraphCanvas() {
  const canvas = document.getElementById("graphCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width, height, nodes, animationId;

  const NODE_COUNT = 16;
  const MAX_DISTANCE = 150; // edges only draw between nodes closer than this

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
  }

  function createNodes() {
    nodes = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 2 + 2,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    // Move each node a little and bounce off the edges
    nodes.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    });

    // Draw edges between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DISTANCE) {
          const opacity = 1 - dist / MAX_DISTANCE;
          ctx.strokeStyle = `rgba(54, 209, 220, ${opacity * 0.45})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes on top of the edges
    nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = "#a99dff";
      ctx.fill();
    });

    animationId = requestAnimationFrame(step);
  }

  resize();
  createNodes();
  step();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationId);
    resize();
    createNodes();
    step();
  });
}
