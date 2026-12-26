/**
 * Shaikh Muhammad Rafay — Portfolio Interactions
 * Navbar, Active Section Tracking, Animated Stats & Skills,
 * Case Study Video Player Modal (16:9 + 9:16), and Email Inquiry Builder.
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initActiveNavOnScroll();
  initStatCounters();
  initSkillsProgress();
  initVideoLightbox();
  initContactForm();
});

/* --- Navbar Scroll & Mobile Menu --- */
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  const mobileToggle = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");

  const updateScroll = () => {
    if (window.scrollY > 30) {
      navbar?.classList.add("scrolled");
    } else {
      navbar?.classList.remove("scrolled");
    }
  };
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });

  if (mobileToggle && navLinks) {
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

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });
  }
}

/* --- Active Nav Link on Scroll --- */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    let currentId = "";
    const scrollPos = window.scrollY + 140;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = sec.getAttribute("id");
      }
    });

    if (!currentId) return;

    navLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }, { passive: true });
}

/* --- Stat Counters Animation --- */
function initStatCounters() {
  const statNumbers = document.querySelectorAll(".stat-number[data-target]");
  if (!statNumbers.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.getAttribute("data-target")) || 0;
      const duration = 950;
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(ease * target));
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = String(target);
        }
      }

      requestAnimationFrame(update);
      obs.unobserve(el);
    });
  }, { threshold: 0.35 });

  statNumbers.forEach(num => observer.observe(num));
}

/* --- Skills Progress Bars --- */
function initSkillsProgress() {
  const skillFills = document.querySelectorAll(".skill-fill[data-level]");
  if (!skillFills.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      const level = bar.getAttribute("data-level") || "0";
      bar.style.width = `${level}%`;
      obs.unobserve(bar);
    });
  }, { threshold: 0.25 });

  skillFills.forEach(bar => observer.observe(bar));
}

/* --- Case Study Video Player Lightbox --- */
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

  let activeGroup = [];
  let activeIndex = 0;

  function renderCard(card, autoplay = true) {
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
      counterEl.textContent = `${activeIndex + 1} / ${activeGroup.length}`;
    }

    if (autoplay) {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser may prevent autoplay in rare settings; controls remain visible.
        });
      }
    }
  }

  function openModal(card) {
    const caseId = card.getAttribute("data-case-id");
    activeGroup = cards.filter(c => c.getAttribute("data-case-id") === caseId);
    activeIndex = Math.max(0, activeGroup.indexOf(card));

    renderCard(activeGroup[activeIndex], true);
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
    if (!activeGroup.length) return;
    activeIndex = (activeIndex + delta + activeGroup.length) % activeGroup.length;
    renderCard(activeGroup[activeIndex], true);
  }

  cards.forEach(card => {
    card.addEventListener("click", () => openModal(card));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card);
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

/* --- Contact Form: Builds Pre-Filled Email Safely (No Fake Backend) --- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.querySelector("#sender-name")?.value.trim() || "";
    const email = form.querySelector("#sender-email")?.value.trim() || "";
    const subjectType = form.querySelector("#project-type")?.value || "Video Editing Inquiry";
    const message = form.querySelector("#sender-message")?.value.trim() || "";

    const subject = encodeURIComponent(`${subjectType} — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nInquiry: ${subjectType}\n\n${message}`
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
    text.textContent = "Click below to send this pre-filled message directly to ARKhan.z4210@gmail.com from your email app.";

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
