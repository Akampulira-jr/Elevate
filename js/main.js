/* ===================================
   HEADER MOBILE NAVIGATION
=================================== */

const headerToggle = document.querySelector(".header__toggle");
const headerNav = document.querySelector(".header__nav");
const headerLinks = document.querySelectorAll(".header__link");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (headerToggle && headerNav) {
  const header = headerToggle.closest(".header");
  function setMenuOpen(open) {
    headerToggle.setAttribute("aria-expanded", String(open));
    headerToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    headerNav.classList.toggle("active", open);
    if (!open && headerNav.contains(document.activeElement) && window.innerWidth <= 768) {
      headerToggle.focus({ preventScroll: true });
    }
  }
  headerToggle.addEventListener("click", () => {
    const open = headerToggle.getAttribute("aria-expanded") !== "true";
    setMenuOpen(open);
    if (open) headerLinks[0]?.focus({ preventScroll: true });
  });
  headerLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("click", (event) => {
    if (!headerNav.contains(event.target) && !headerToggle.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && headerToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      setMenuOpen(false);
      headerToggle.focus({ preventScroll: true });
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      setMenuOpen(false);
      if (document.activeElement === headerToggle) headerLinks[0]?.focus({ preventScroll: true });
    } else if (headerToggle.getAttribute("aria-expanded") !== "true" && headerNav.contains(document.activeElement)) {
      headerToggle.focus({ preventScroll: true });
    }
  });
  // Collapse only after the controls have been initialized successfully.
  header?.classList.add("header--enhanced");
}

/* ===================================
   SHARED, ONCE-ONLY CONTENT REVEALS
=================================== */
function initializeReveals() {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;
  const selectors = [
    ".hero__badge", ".hero__title", ".hero__description", ".hero__actions", ".hero__figure",
    ".problems__header", ".problems__row", ".services__header", ".services__card",
    ".services-details__header", ".services-details__item", ".portfolio__header", ".portfolio__project",
    ".about__header", ".about__content", ".about__media", ".process__header", ".process__card",
    ".why__header", ".why__card", ".faq__header", ".faq__card", ".cta__content",
    ".contact__header", ".contact__information", ".contact__form-wrapper", ".footer__main > *",
  ];
  const items = Array.from(document.querySelectorAll(selectors.join(",")));
  const staggerSelector = ".problems__row, .services__card, .process__card, .why__card, .faq__card";
  const hero = items.filter((item) => item.closest(".hero"));
  let observer;
  function reveal(item, immediate = false) {
    if (immediate) item.classList.add("reveal--immediate");
    item.classList.add("is-revealed");
    observer?.unobserve(item);
  }
  function revealAll() {
    observer?.disconnect();
    document.documentElement.classList.remove("reveals-enabled");
    items.forEach((item) => reveal(item, true));
  }
  try {
    observer = new IntersectionObserver((entries) => {
      try {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target);
        });
      } catch {
        revealAll();
      }
    }, { threshold: 0, rootMargin: "0px 0px -16px 0px" });
    items.forEach((item) => {
      let delay = 0;
      if (item.matches(staggerSelector)) {
        const siblings = Array.from(item.parentElement.children).filter((sibling) => sibling.matches(staggerSelector));
        delay = Math.min(siblings.indexOf(item), 3) * 70;
      }
      if (hero.includes(item)) {
        item.classList.add("reveal--hero");
        delay = hero.indexOf(item) * 60;
      }
      item.style.setProperty("--reveal-delay", delay + "ms");
      item.style.setProperty("--reveal-delay-mobile", Math.min(delay, 140) + "ms");
      item.classList.add("reveal");
      observer.observe(item);
    });
    // Keyboard focus must never land in visually hidden content or wait on motion.
    document.addEventListener("focusin", (event) => {
      const item = event.target.closest(".reveal");
      if (item) reveal(item, true);
    });
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) revealAll();
    });
    // Enable hidden states only after the complete observer setup succeeds.
    document.documentElement.classList.add("reveals-enabled");
    if (document.activeElement) {
      const focusedItem = document.activeElement.closest(".reveal");
      if (focusedItem) reveal(focusedItem, true);
    }
  } catch {
    revealAll();
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeReveals, { once: true });
} else {
  initializeReveals();
}
/* ===================================
   FAQ ACCORDION
=================================== */

const faqButtons = document.querySelectorAll(".faq__button");
const faqItems = Array.from(faqButtons, (button) => ({
  button,
  item: button.closest(".faq__item"),
  answer: document.getElementById(button.getAttribute("aria-controls")),
}));

function setFaqOpen(entry, open) {
  entry.button.setAttribute("aria-expanded", String(open));
  entry.answer.hidden = !open;
  entry.item.classList.toggle("faq__item--active", open);
}

// Enhance only a complete accordion; otherwise keep the readable HTML fallback.
if (faqItems.length && faqItems.every(({ item, answer }) => item && answer)) {
  faqItems.forEach((entry) => {
    entry.button.addEventListener("click", () => {
      const open = entry.button.getAttribute("aria-expanded") !== "true";
      faqItems.forEach((other) => setFaqOpen(other, other === entry && open));
    });
  });
  faqItems.forEach((entry, index) => {
    setFaqOpen(entry, index === 0);
    entry.button.disabled = false;
  });
}

/* =========================================================
   GLOBAL FLOATING CONTROLS
========================================================= */

const backToTop = document.querySelector("#bckToTop");
const floatingControls = document.querySelector(".floating-controls");

if (floatingControls && backToTop) {
  const menuToggle = document.querySelector(".header__toggle");
  const header = document.querySelector(".header");
  const footer = document.querySelector(".footer");
  const topTarget = document.querySelector(".header__logo") || document.querySelector("#main-content");
  // Protect actual targets throughout the page, not whole section rectangles.
  const interactiveSelector = 'a, button, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]';
  const protectedElements = Array.from(document.querySelectorAll(
    `main :is(${interactiveSelector}), .footer :is(${interactiveSelector}), ` +
    '.contact label, .contact p, .footer a, .footer p, .footer h2, .footer h3, .footer__contact-text'
  )).filter((element) => !element.closest(".contact__honeypot"));
  let frame = 0;
  let returningToTop = false;

  function focusTop() {
    topTarget?.focus({ preventScroll: true });
  }

  function positionControls() {
    frame = 0;
    const menuOpen = window.innerWidth <= 768 && menuToggle?.getAttribute("aria-expanded") === "true";
    if (menuOpen && floatingControls.contains(document.activeElement)) menuToggle.focus({ preventScroll: true });
    floatingControls.hidden = menuOpen;
    if (menuOpen) return;

    const showTop = window.scrollY > 500 && !returningToTop;
    if (!showTop && document.activeElement === backToTop) focusTop();
    backToTop.hidden = !showTop;
    const bounds = floatingControls.getBoundingClientRect();
    // Return to the normal right-hand rail before measuring a new placement.
    const previousShift = parseFloat(floatingControls.style.getPropertyValue("--float-shift")) || 0;
    const railLeft = bounds.left + previousShift;
    const railRight = bounds.right + previousShift;
    const previousLift = parseFloat(floatingControls.style.getPropertyValue("--float-lift")) || 0;
    const baseBottom = parseFloat(getComputedStyle(floatingControls).bottom) - previousLift;
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop || 0;
    const viewportBottom = viewportTop + (viewport?.height || window.innerHeight);
    const headerBottom = header ? Math.max(viewportTop, header.getBoundingClientRect().bottom) : viewportTop;
    const minTop = Math.max(viewportTop + 8, Math.min(headerBottom, viewportBottom) + 8);
    const clearance = 6;
    const obstacles = [];
    for (const element of protectedElements) {
      if (!element.getClientRects().length) continue;
      // Protect whole interactive targets; for prose use actual line rectangles.
      let rectangles;
      if (element.matches(interactiveSelector)) {
        rectangles = [element.getBoundingClientRect()];
      } else {
        const range = document.createRange();
        range.selectNodeContents(element);
        rectangles = Array.from(range.getClientRects());
      }
      for (const rect of rectangles) {
        if (rect.width && rect.height && rect.right > railLeft - clearance &&
            rect.left < railRight + clearance && rect.bottom > minTop && rect.top < viewportBottom) {
          obstacles.push(rect);
        }
      }
    }

    const footerBounds = footer?.getBoundingClientRect();

    function findPosition(height) {
      let maxTop = Math.max(minTop, viewportBottom - baseBottom - height);
      // Prefer docking above the footer while there is room. For a tall footer
      // that fills the viewport, use gaps between its actual content instead.
      if (footerBounds && footerBounds.top < viewportBottom && footerBounds.bottom > viewportTop) {
        const aboveFooter = footerBounds.top - clearance - height;
        if (aboveFooter >= minTop) maxTop = Math.min(maxTop, aboveFooter);
      }
      const candidates = [maxTop, minTop];
      for (const rect of obstacles) candidates.push(rect.top - clearance - height, rect.bottom + clearance);
      let best = { top: maxTop, overlap: Infinity };
      for (const candidate of candidates) {
        const top = Math.max(minTop, Math.min(maxTop, candidate));
        const overlap = obstacles.reduce((sum, rect) => sum +
          Math.max(0, Math.min(top + height, rect.bottom + clearance) - Math.max(top, rect.top - clearance)) *
          Math.max(0, Math.min(railRight, rect.right) - Math.max(railLeft, rect.left)), 0);
        if (overlap < best.overlap || (overlap === best.overlap && top > best.top)) best = { top, overlap };
      }
      return best;
    }

    let placement = findPosition(floatingControls.offsetHeight);
    if (placement.overlap > 0 && showTop) {
      if (document.activeElement === backToTop) focusTop();
      backToTop.hidden = true;
      placement = findPosition(floatingControls.offsetHeight);
    }
    // A viewport filled with accordion buttons can have no vertical gap at all.
    // Use free space in the existing header only in that case; never cover its
    // logo, navigation, or toggle, and never change the page's layout.
    let shift = 0;
    let headerDocked = false;
    if (placement.overlap > 0 && header) {
      const headerBounds = header.getBoundingClientRect();
      const height = floatingControls.offsetHeight;
      const top = Math.max(viewportTop, headerBounds.top) +
        (Math.min(viewportBottom, headerBounds.bottom) - Math.max(viewportTop, headerBounds.top) - height) / 2;
      const headerTargets = Array.from(header.querySelectorAll(interactiveSelector))
        .filter((element) => element.getClientRects().length)
        .map((element) => element.getBoundingClientRect());
      const candidates = [railLeft, ...headerTargets.map((rect) => rect.left - clearance - bounds.width)];
      const left = candidates.sort((a, b) => b - a).find((candidate) =>
        candidate >= headerBounds.left + clearance && candidate <= railLeft &&
        top >= viewportTop && top + height <= Math.min(viewportBottom, headerBounds.bottom) &&
        headerTargets.every((rect) => candidate + bounds.width + clearance <= rect.left ||
          candidate >= rect.right + clearance || top + height + clearance <= rect.top || top >= rect.bottom + clearance));
      if (left !== undefined) {
        placement = { top, overlap: 0 };
        shift = railLeft - left;
        headerDocked = true;
      }
    }
    floatingControls.classList.toggle("floating-controls--header", headerDocked);
    floatingControls.style.setProperty("--float-shift", shift + "px");
    const lift = Math.max(0, window.innerHeight - baseBottom - floatingControls.offsetHeight - placement.top);
    floatingControls.style.setProperty("--float-lift", lift + "px");
    // Follow finite reveals/hover transitions until their targets stop moving.
    if (document.getAnimations().some((animation) => animation.playState === "running" &&
        animation.effect?.target?.closest("main, .footer"))) schedulePosition();
  }

  function schedulePosition() {
    if (!frame) frame = requestAnimationFrame(positionControls);
  }

  window.addEventListener("scroll", schedulePosition, { passive: true });
  window.addEventListener("resize", schedulePosition, { passive: true });
  window.addEventListener("pageshow", schedulePosition);
  window.addEventListener("load", schedulePosition);
  document.addEventListener("focusin", schedulePosition);
  document.addEventListener("input", schedulePosition);
  document.addEventListener("animationstart", schedulePosition);
  document.addEventListener("transitionrun", schedulePosition);
  window.visualViewport?.addEventListener("resize", schedulePosition);
  window.visualViewport?.addEventListener("scroll", schedulePosition);
  if (menuToggle) new MutationObserver(schedulePosition).observe(menuToggle, { attributes: true, attributeFilter: ["aria-expanded"] });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(schedulePosition);
    for (const element of document.querySelectorAll("main > section, .footer, .header")) observer.observe(element);
  }

  backToTop.addEventListener("click", () => {
    // Move focus before this control becomes hidden; preventScroll avoids a second jump.
    if (document.activeElement === backToTop) focusTop();
    returningToTop = true;
    backToTop.hidden = true;
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      window.removeEventListener("scrollend", finish);
      window.clearTimeout(timeout);
      returningToTop = false;
      schedulePosition();
    }
    // scrollend handles normal completion; timeout also handles interrupted scrolling.
    window.addEventListener("scrollend", finish, { once: true });
    const timeout = window.setTimeout(finish, 1200);
  });
  positionControls();
}

/*==================================================
  CONTACT FORM
==================================================*/

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const fields = ["full-name", "email", "phone", "service", "message"]
    .map((id) => contactForm.querySelector(`#${id}`));
  const submitButton = contactForm.querySelector(".contact__button");
  const buttonLabel = submitButton?.querySelector("span");
  const status = document.querySelector("#contact-status");
  const projectTypes = new Set([
    "web-design", "website-redesign", "web-applications",
    "digital-solutions", "brand-identity", "other",
  ]);
  const failureMessage = "Your message could not be sent. Please check your connection and try again.";
  let submitting = false;

  function validateField(field) {
    const value = field.value.trim();
    let error = "";
    switch (field.id) {
      case "full-name":
        if (!value) error = "Please enter your full name.";
        else if (value.length < 2) error = "Your name must be at least 2 characters.";
        else if (value.length > 80) error = "Please keep your name within 80 characters.";
        break;
      case "email":
        if (!value) error = "Please enter your email address.";
        else if (value.length > 120 || !field.validity.valid) error = "Please enter a valid email address.";
        break;
      case "phone": {
        const digits = value.replace(/\D/g, "").length;
        if (value && (!/^\+?[\d\s().-]{1,30}$/.test(value) || digits < 7 || digits > 15)) {
          error = "Please enter a valid phone number.";
        }
        break;
      }
      case "service":
        if (!projectTypes.has(value)) error = "Please select a supported project type.";
        break;
      case "message":
        if (!value) error = "Please tell us about your project.";
        else if (value.length < 10) error = "Please provide at least 10 characters.";
        else if (value.length > 2000) error = "Please keep your project details within 2,000 characters.";
        break;
    }
    const errorElement = contactForm.querySelector(`#${field.id}-error`);
    field.setAttribute("aria-invalid", String(Boolean(error)));
    const kind = field.tagName === "SELECT" ? "select" : field.tagName === "TEXTAREA" ? "textarea" : "input";
    field.classList.toggle(`contact__${kind}--error`, Boolean(error));
    if (errorElement) {
      if (errorElement.textContent !== error) errorElement.textContent = error;
      errorElement.hidden = !error;
    }
    return !error;
  }

  // Enable custom validation only when the complete form can be enhanced.
  if (fields.every(Boolean) && submitButton && buttonLabel && status) {
    fields.forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
      if (field.tagName === "SELECT") field.addEventListener("change", () => validateField(field));
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting) return;
      status.textContent = "";
      status.classList.remove("contact__status--error");
      const invalidFields = fields.filter((field) => !validateField(field));
      if (invalidFields.length) {
        invalidFields[0].focus();
        return;
      }

      submitting = true;
      submitButton.disabled = true;
      contactForm.setAttribute("aria-busy", "true");
      buttonLabel.textContent = "Sending...";
      status.textContent = "Sending your message...";
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      let succeeded = false;
      try {
        const formData = new FormData(contactForm);
        fields.forEach((field) => formData.set(field.name, field.value.trim()));
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData).toString(),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Form submission failed.");
        window.location.assign("/thank-you.html");
        succeeded = true;
      } catch {
        status.classList.add("contact__status--error");
        status.textContent = failureMessage;
      } finally {
        window.clearTimeout(timeout);
        contactForm.setAttribute("aria-busy", "false");
        if (!succeeded) {
          submitting = false;
          submitButton.disabled = false;
          buttonLabel.textContent = "Send Message";
        }
      }
    });
    contactForm.noValidate = true;
  }
}
