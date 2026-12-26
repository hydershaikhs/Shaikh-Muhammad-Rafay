/**
 * Shaikh Muhammad Rafay — Portfolio Interactions (Shared across all pages)
 * Scroll progress, sticky navbar, mobile drawer, scroll reveals, counters,
 * skill bars, copy-email button, safe mailto form, and video lightbox modal.
 */

document.addEventListener("DOMContentLoaded", () => {
  initScrollProgress();
  initNavbar();
  initActiveNavOnScroll();
  initScrollReveals();
  initStatCounters();
  initSkillsProgress();
  initCopyButtons();
  initVideoLightbox();
  initContactForm();
});

/* --- Top Scroll Progress Hairline --- */
function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = `${pct}%`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

/* --- Sticky Navbar & Mobile Menu --- */
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  const mobileToggle = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");

  const updateScroll = () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 24);
  };
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });

  if (!mobileToggle || !navLinks) return;

  const closeMenu = () => {
    navLinks.classList.remove("active");
    mobileToggle.setAttribute("aria-expanded", "false");
    const icon = mobileToggle.querySelector("i");
    if (icon) {
      icon.classList.remove("fa-xmark");
      icon.classList.add("fa-bars");
    }
  };

  mobileToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    mobileToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    const icon = mobileToggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !isOpen);
      icon.classList.toggle("fa-xmark", isOpen);
    }
  });

  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
}

/* --- Active Nav Tracking (Single-page anchor links only) --- */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("section[id]");
  const anchorLinks = Array.from(document.querySelectorAll(".nav-link")).filter(l =>
    (l.getAttribute("href") || "").startsWith("#")
  );
  if (!sections.length || !anchorLinks.length) return;

  const update = () => {
    let currentId = "";
    const pos = window.scrollY + 150;
    sections.forEach(sec => {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.getAttribute("id") || "";
      }
    });
    if (!currentId) return;
    anchorLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", update, { passive: true });
}

/* --- Smooth Scroll Reveal (with safe fallback) --- */
function initScrollReveals() {
  const els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;

  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  els.forEach(el => obs.observe(el));

  // Ensure elements already visible or near top never remain hidden.
  setTimeout(() => {
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        el.classList.add("is-visible");
      }
    });
  }, 350);
}

/* --- Animated Stat Counters --- */
function initStatCounters() {
  const statNumbers = document.querySelectorAll(".stat-number[data-target]");
  if (!statNumbers.length) return;

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.getAttribute("data-target")) || 0;
      const duration = 850;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = String(target);
        }
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.4 });

  statNumbers.forEach(n => obs.observe(n));
}

/* --- Animated Skill Progress Bars --- */
function initSkillsProgress() {
  const bars = document.querySelectorAll(".skill-fill[data-level]");
  if (!bars.length) return;

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      bar.style.width = `${bar.getAttribute("data-level") || "0"}%`;
      observer.unobserve(bar);
    });
  }, { threshold: 0.25 });

  bars.forEach(b => obs.observe(b));
}

/* --- One-Click Copy Buttons --- */
function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-copy") || "";
      if (!val) return;
      const original = btn.textContent;

      const done = () => {
        btn.classList.add("copied");
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = original;
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(() => {});
      } else {
        const ta = document.createElement("textarea");
        ta.value = val;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      }
    });
  });
}

/* --- Native-Aspect Video Lightbox Modal --- */
function initVideoLightbox() {
  const modal = document.getElementById("video-lightbox");
  const mediaCol = document.getElementById("lightbox-media-col");
  const videoEl = document.getElementById("lightbox-video");
  const tagEl = document.getElementById("lightbox-tag");
  const titleEl = document.getElementById("lightbox-title");
  const specsEl = document.getElementById("lightbox-specs");
  const descEl = document.getElementById("lightbox-desc");
  const pointsEl = document.getElementById("lightbox-points");
  const counterEl = document.getElementById("lightbox-counter");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const cards = Array.from(document.querySelectorAll(".video-card"));

  if (!modal || !videoEl || !cards.length) return;

  let activeIndex = 0;

  function renderVideo(idx, autoplay = true) {
    const card = cards[idx];
    if (!card) return;

    const src = card.getAttribute("data-src") || "";
    const poster = card.getAttribute("data-poster") || "";
    const aspect = card.getAttribute("data-aspect") || "landscape";
    const format = card.getAttribute("data-format") || "";
    const duration = card.getAttribute("data-duration") || "";
    const tools = card.getAttribute("data-tools") || "";
    const tag = card.getAttribute("data-tag") || "";
    const title = card.getAttribute("data-title") || "";
    const summary = card.getAttribute("data-summary") || "";
    const pointsRaw = card.getAttribute("data-points") || "";

    mediaCol?.classList.toggle("is-portrait", aspect === "portrait");
    videoEl.pause();
    videoEl.setAttribute("poster", poster);
    videoEl.src = src;
    videoEl.load();

    if (tagEl) tagEl.textContent = tag;
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = summary;

    if (specsEl) {
      specsEl.innerHTML = "";
      [format, duration, tools].filter(Boolean).forEach(text => {
        const pill = document.createElement("span");
        pill.className = "lightbox-spec-pill";
        pill.textContent = text;
        specsEl.appendChild(pill);
      });
    }

    if (pointsEl) {
      pointsEl.innerHTML = "";
      pointsRaw.split("|").map(s => s.trim()).filter(Boolean).forEach(pt => {
        const li = document.createElement("li");
        li.textContent = pt;
        pointsEl.appendChild(li);
      });
    }

    if (counterEl) {
      counterEl.textContent = `${idx + 1} / ${cards.length}`;
    }

    if (autoplay) {
      const p = videoEl.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function openModal(idx) {
    activeIndex = idx;
    renderVideo(activeIndex, true);
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function stepVideo(delta) {
    activeIndex = (activeIndex + delta + cards.length) % cards.length;
    renderVideo(activeIndex, true);
  }

  cards.forEach((card, idx) => {
    card.addEventListener("click", () => openModal(idx));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(idx);
      }
    });
  });

  closeBtn?.addEventListener("click", closeModal);
  prevBtn?.addEventListener("click", () => stepVideo(-1));
  nextBtn?.addEventListener("click", () => stepVideo(1));
  modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", e => {
    if (!modal.classList.contains("active")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") stepVideo(-1);
    if (e.key === "ArrowRight") stepVideo(1);
  });
}

/* --- Contact Form: Safe Pre-Filled Email Builder --- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.querySelector("#sender-name")?.value.trim() || "";
    const email = form.querySelector("#sender-email")?.value.trim() || "";
    const subjectType = form.querySelector("#project-type")?.value || "Video Editing Inquiry";
    const timeline = form.querySelector("#project-timeline")?.value || "Flexible";
    const message = form.querySelector("#sender-message")?.value.trim() || "";

    const subject = encodeURIComponent(`${subjectType} — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nInquiry Type: ${subjectType}\nTimeline: ${timeline}\n\n${message}`
    );
    const mailtoUrl = `mailto:ARKhan.z4210@gmail.com?subject=${subject}&body=${body}`;

    feedback.innerHTML = "";

    const heading = document.createElement("strong");
    const checkIcon = document.createElement("i");
    checkIcon.className = "fa-solid fa-circle-check";
    heading.appendChild(checkIcon);
    heading.appendChild(document.createTextNode(` Ready to send, ${name}!`));

    const text = document.createElement("p");
    text.style.marginTop = "0.35rem";
    text.textContent = "Click below to open your email app with this message pre-filled for ARKhan.z4210@gmail.com.";

    const mailBtn = document.createElement("a");
    mailBtn.href = mailtoUrl;
    mailBtn.className = "btn btn-primary btn-sm btn-mailto";
    const mailIcon = document.createElement("i");
    mailIcon.className = "fa-solid fa-envelope";
    mailBtn.appendChild(mailIcon);
    mailBtn.appendChild(document.createTextNode(" Open in Email App"));

    feedback.appendChild(heading);
    feedback.appendChild(text);
    feedback.appendChild(mailBtn);
    feedback.style.display = "block";
  });
}
