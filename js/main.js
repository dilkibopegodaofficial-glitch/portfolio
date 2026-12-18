/**
 * Dilki Bopegoda Portfolio — Main Interactions
 * Lightweight vanilla JavaScript (no external dependencies).
 */

(function () {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-navigation");
  const yearEl = document.getElementById("current-year");

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Shadow on Scroll
     ------------------------------------------------------------------------ */
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setNavOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    primaryNav.classList.toggle("is-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!expanded);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && primaryNav.classList.contains("is-open")) {
        setNavOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (Respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealItems.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-revealed"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -40px 0px",
        }
      );

      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     5. Download CV Placeholder Handling
     ------------------------------------------------------------------------ */
  const cvLink = document.querySelector("[data-cv-link]");
  const cvFeedback = document.getElementById("cv-feedback");

  if (cvLink && cvFeedback) {
    cvLink.addEventListener("click", (event) => {
      if (cvLink.getAttribute("data-cv-status") === "placeholder") {
        event.preventDefault();
        cvFeedback.textContent =
          "CV download placeholder: add your PDF at assets/Dilki-Bopegoda-CV.pdf and set data-cv-status=\"ready\" to enable direct download.";
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Contact Form Validation & Static Mailto Composer
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const emailTarget = document.querySelector("[data-email-target]");

  function showFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status is-visible form-status--${type}`;
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = contactForm.elements.namedItem("name");
      const emailInput = contactForm.elements.namedItem("email");
      const topicInput = contactForm.elements.namedItem("topic");
      const messageInput = contactForm.elements.namedItem("message");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const topic = topicInput ? topicInput.value.trim() : "Portfolio Inquiry";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name) {
        showFormStatus("Please enter your name before sending.", "error");
        if (nameInput) nameInput.focus();
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showFormStatus("Please enter a valid email address.", "error");
        if (emailInput) emailInput.focus();
        return;
      }

      if (!message) {
        showFormStatus("Please share a brief message about your inquiry.", "error");
        if (messageInput) messageInput.focus();
        return;
      }

      const targetHref = emailTarget ? emailTarget.getAttribute("href") : "mailto:hello@dilkibopegoda.example";
      const recipient = targetHref && targetHref.startsWith("mailto:")
        ? targetHref.replace("mailto:", "")
        : "hello@dilkibopegoda.example";

      const subject = encodeURIComponent(`[Portfolio Inquiry] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nArea of Support: ${topic}\n\nMessage:\n${message}`
      );

      if (recipient.endsWith(".example")) {
        showFormStatus(
          "Inquiry validated! Replace the placeholder email in index.html so this form opens your email client with Dilki's live address.",
          "success"
        );
        return;
      }

      showFormStatus("Opening your email client with your prepared inquiry...", "success");
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }

  /* ------------------------------------------------------------------------
     7. Work Page Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll("[data-category]");

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter");

        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

        projectCards.forEach((card) => {
          const categories = (card.getAttribute("data-category") || "").split(/\s+/);
          const match = selected === "all" || categories.includes(selected);
          card.hidden = !match;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Request Samples Pre-fill (Same-page & URL Query)
     ------------------------------------------------------------------------ */
  function prefillSampleRequest(projectName) {
    if (!contactForm) return;
    const topicSelect = contactForm.elements.namedItem("topic");
    const messageField = contactForm.elements.namedItem("message");
    const nameField = contactForm.elements.namedItem("name");

    if (topicSelect) {
      topicSelect.value = "Request Samples";
    }
    if (messageField && projectName) {
      messageField.value = `Hi Dilki, I would like to request samples related to "${projectName}".`;
    }
    if (nameField) {
      setTimeout(() => nameField.focus({ preventScroll: true }), 350);
    }
  }

  document.querySelectorAll("[data-request-sample]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const sampleName = trigger.getAttribute("data-request-sample");
      prefillSampleRequest(sampleName);
    });
  });

  const params = new URLSearchParams(window.location.search);
  const sampleParam = params.get("sample");
  if (sampleParam) {
    prefillSampleRequest(sampleParam);
  }
})();
