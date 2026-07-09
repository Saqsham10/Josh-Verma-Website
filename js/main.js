(function () {
  "use strict";

  const CONTACT_EMAIL = "519exteriorexperts@gmail.com";
  const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header
  const header = document.getElementById("header");
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  navToggle?.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  navMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Animated stat counters
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateStat(el, duration = 2000) {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const isStar = el.dataset.star === "true";
    const numEl = isStar ? el.querySelector(".stats-num") : el;
    if (!numEl || Number.isNaN(target)) return;

    const start = performance.now();

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const value = Math.round(easeOutExpo(t) * target);
      if (isStar) {
        numEl.textContent = String(value);
      } else {
        numEl.textContent = String(value) + suffix;
      }
      if (t < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const statsSection = document.getElementById("stats");
  const statValues = document.querySelectorAll(".stats-value[data-count]");

  if (statsSection && statValues.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          statValues.forEach((el, i) => {
            setTimeout(() => animateStat(el, 2000), i * 120);
          });
          counterObserver.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    counterObserver.observe(statsSection);
  }

  // Contact form → email via FormSubmit
  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = form?.querySelector('button[type="submit"]');

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    formStatus.textContent = "";
    formStatus.className = "form-status";

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const service = form.service.value;
    const message = form.message.value.trim();

    let valid = true;
    [form.name, form.email, form.service, form.message].forEach((field) => {
      field.classList.remove("error");
      if (!field.value.trim()) {
        field.classList.add("error");
        valid = false;
      }
    });

    if (!valid) {
      formStatus.textContent = "Please fill in all required fields.";
      formStatus.classList.add("error");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone: phone || "Not provided",
          service,
          message,
          _subject: `Exterior Experts — ${service} inquiry from ${name}`,
          _template: "table",
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      form.reset();
      formStatus.textContent =
        "Thanks! Your message was sent — we'll get back to you soon.";
      formStatus.classList.add("success");
    } catch {
      formStatus.textContent =
        "Something went wrong. Please call 226-820-3166 or email us directly.";
      formStatus.classList.add("error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    }
  });

})();
