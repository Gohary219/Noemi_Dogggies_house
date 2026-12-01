/* ==========================================================================
   Doggie Hugs Hotel — site scripts (vanilla JS, no dependencies)
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var WHATSAPP_NUMBER = "13109625008"; // Doggie Hugs WhatsApp, international format without "+"
  var MAX_WEIGHT_LBS = 20; // small dogs only, keep in sync with the site copy
  var HEART_PATH = "M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z";

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  /* ------------------------------------------------------------------------
     Sticky header + scroll progress bar
     ------------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  }

  // Phones: sticky "Book a Stay" bar, shown once the first screen is scrolled past
  var mobileBook = document.createElement("div");
  mobileBook.className = "mobile-book";
  mobileBook.innerHTML =
    '<span class="mobile-book__text"><small>Doggie Hugs Hotel</small>Small dogs only &middot; from $35</span>' +
    '<a class="btn" href="contact.html#booking" data-modal="booking">Book a Stay</a>';
  document.body.appendChild(mobileBook);
  var onContactPage = !!document.getElementById("booking");

  function onScrollMobileBar() {
    var show = window.scrollY > window.innerHeight * 0.7 && !onContactPage;
    var nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 160;
    mobileBook.classList.toggle("is-visible", show && !nearEnd);
  }

  onScroll();
  onScrollMobileBar();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", onScrollMobileBar, { passive: true });

  /* ------------------------------------------------------------------------
     Mobile navigation (burger)
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setNav(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    window.matchMedia("(min-width: 960px)").addEventListener("change", function (mq) {
      if (mq.matches) setNav(false);
    });
  }

  /* ------------------------------------------------------------------------
     Fade-in on scroll
     ------------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll(".reveal, .reveal-mask");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ------------------------------------------------------------------------
     Gentle parallax on [data-parallax] images
     ------------------------------------------------------------------------ */
  var parallaxEls = document.querySelectorAll("[data-parallax]");

  if (parallaxEls.length && !prefersReducedMotion) {
    var ticking = false;

    function updateParallax() {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var rect = el.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var p = (rect.top + rect.height / 2 - vh / 2) / vh;
        el.style.transform = "translate3d(0," + (p * -8).toFixed(2) + "%,0)";
      });
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
    updateParallax();
  }

  /* ------------------------------------------------------------------------
     Little hearts that float up when a button is clicked
     ------------------------------------------------------------------------ */
  function heartBurst(x, y) {
    if (prefersReducedMotion) return;
    for (var i = 0; i < 7; i++) {
      var h = document.createElement("span");
      h.className = "heart-pop";
      h.setAttribute("aria-hidden", "true");
      h.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + HEART_PATH + '"/></svg>';
      h.style.left = x + "px";
      h.style.top = y + "px";
      h.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
      h.style.setProperty("--dy", (-60 - Math.random() * 70).toFixed(0) + "px");
      h.style.setProperty("--s", (0.6 + Math.random() * 0.7).toFixed(2));
      h.style.animationDelay = (i * 35) + "ms";
      document.body.appendChild(h);
      window.setTimeout(function (node) { node.remove(); }, 1300, h);
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".btn, .cta__round");
    if (btn) heartBurst(e.clientX, e.clientY);
  });

  /* ------------------------------------------------------------------------
     Booking form (shared by the modal and the contact page)
     ------------------------------------------------------------------------ */
  var BREEDS = ["Chihuahua", "Pomeranian", "Maltese", "Yorkshire Terrier", "Shih Tzu",
    "Cavalier King Charles Spaniel", "French Bulldog", "Toy or Miniature Poodle", "Poodle mix (small)",
    "Bichon Frisé", "Havanese", "Papillon", "Pug", "Other small breed"];
  var PACKAGES = ["Day care: half day ($35)", "Day care: full day ($45)", "Overnight stay ($70 / 24h)"];

  function bookingFormHTML(p) {
    var breeds = BREEDS.map(function (b) { return "<option>" + b + "</option>"; }).join("");
    var packages = PACKAGES.map(function (b) { return "<option>" + b + "</option>"; }).join("");
    function field(id, label, input, full, req) {
      return '<div class="field' + (full ? " field--full" : "") + '">' +
        '<label for="' + p + id + '">' + label + (req ? ' <span class="req" aria-hidden="true">*</span>' : "") + "</label>" +
        input + '<span class="field__error" aria-live="polite"></span></div>';
    }
    return '<div class="form__grid">' +
      field("owner-name", "Owner's full name", '<input id="' + p + 'owner-name" name="owner_name" type="text" autocomplete="name" required>', true, true) +
      field("email", "Email", '<input id="' + p + 'email" name="email" type="email" autocomplete="email" required>', false, true) +
      field("phone", "Phone", '<input id="' + p + 'phone" name="phone" type="tel" autocomplete="tel" required>', false, true) +
      field("dog-name", "Dog's name", '<input id="' + p + 'dog-name" name="dog_name" type="text" required>', false, true) +
      field("breed", "Breed", '<select id="' + p + 'breed" name="breed" required><option value="">Select a breed</option>' + breeds + "</select>", false, true) +
      field("weight", "Weight (lbs)", '<input id="' + p + 'weight" name="weight" type="number" inputmode="decimal" min="1" max="60" step="0.1" required>', false, true) +
      field("package", "Type of stay", '<select id="' + p + 'package" name="package"><option value="">Not sure yet</option>' + packages + "</select>", false, false) +
      field("check-in", "Check-in date", '<input id="' + p + 'check-in" name="check_in" type="date" required>', false, true) +
      field("check-out", "Check-out date", '<input id="' + p + 'check-out" name="check_out" type="date" required>', false, true) +
      field("special-needs", "Special needs", '<textarea id="' + p + 'special-needs" name="special_needs" rows="2" placeholder="Allergies, medications, diet, favorite routines&hellip;"></textarea>', true, false) +
      field("message", "Message", '<textarea id="' + p + 'message" name="message" rows="2" placeholder="Anything else you\'d like Noemi to know"></textarea>', true, false) +
      '<div class="field field--full"><label class="form__consent" for="' + p + 'consent">' +
      '<input id="' + p + 'consent" name="consent" type="checkbox" required>' +
      "<span>I confirm my dog is under 20 lbs, house trained, neutered/spayed and vaccinated, and I agree to be contacted by Doggie Hugs Hotel about this request.</span>" +
      '</label><span class="field__error" aria-live="polite"></span></div>' +
      "</div>" +
      '<div class="form__actions"><button class="btn btn--gold" type="submit">Send My Request</button>' +
      '<p class="form__note">Your request opens in WhatsApp, ready to send to Noemi.</p></div>' +
      '<p class="form__status" role="status" aria-live="polite" hidden></p>';
  }

  function successHTML(dogName, waUrl, secondary, messageHTML) {
    var hearts = "";
    for (var i = 0; i < 10; i++) {
      hearts += '<i style="--a:' + (i * 36) + 'deg; --d:' + (i * 40) + 'ms"><svg viewBox="0 0 24 24"><path d="' + HEART_PATH + '"/></svg></i>';
    }
    var message = messageHTML ||
      "WhatsApp has opened with your request for <strong>" + escapeHTML(dogName) + "</strong>. " +
      "Just press <strong>Send</strong> and Noemi will confirm availability.";
    return '<div class="success" role="status">' +
      '<div class="success__burst" aria-hidden="true">' + hearts +
      '<span class="success__heart"><svg viewBox="0 0 24 24"><path d="' + HEART_PATH + '"/></svg></span>' +
      '<span class="success__paw success__paw--1"></span><span class="success__paw success__paw--2"></span></div>' +
      '<h2 class="success__title" id="modal-title">Thank you<em>!</em></h2>' +
      "<p>" + message + "</p>" +
      '<div class="success__actions"><a class="btn" href="' + waUrl + '" target="_blank" rel="noopener">Open WhatsApp Again</a>' +
      secondary + "</div></div>";
  }

  /* Short contact form (inside the Contact window) */
  function contactFormHTML(p) {
    function field(id, label, input, full, req) {
      return '<div class="field' + (full ? " field--full" : "") + '">' +
        '<label for="' + p + id + '">' + label + (req ? ' <span class="req" aria-hidden="true">*</span>' : "") + "</label>" +
        input + '<span class="field__error" aria-live="polite"></span></div>';
    }
    return '<div class="form__grid">' +
      field("c-name", "Your name", '<input id="' + p + 'c-name" name="c_name" type="text" autocomplete="name" required>', true, true) +
      field("c-phone", "Phone", '<input id="' + p + 'c-phone" name="c_phone" type="tel" autocomplete="tel" required>', false, true) +
      field("c-email", "Email", '<input id="' + p + 'c-email" name="c_email" type="email" autocomplete="email">', false, false) +
      field("c-message", "Message", '<textarea id="' + p + 'c-message" name="c_message" rows="3" placeholder="Your question for Noemi" required></textarea>', true, true) +
      "</div>" +
      '<div class="form__actions"><button class="btn btn--gold" type="submit">Send Message</button>' +
      '<p class="form__note">Your message opens in WhatsApp, ready to send to Noemi.</p></div>';
  }

  function initContactForm(form, onSuccess) {
    var get = function (name) { return form.querySelector('[name="' + name + '"]'); };
    var rules = {
      c_name: function (v) { return v.trim().length >= 2 ? "" : "Please share your name."; },
      c_phone: function (v) {
        if (!v.trim()) return "Please provide a phone number.";
        return v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a valid phone number.";
      },
      c_email: function (v) {
        if (!v.trim()) return "";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.";
      },
      c_message: function (v) { return v.trim().length >= 3 ? "" : "Please write your message."; }
    };

    function validate(el) {
      var message = rules[el.name](el.value);
      var field = el.closest(".field");
      field.classList.toggle("has-error", !!message);
      field.querySelector(".field__error").textContent = message;
      el.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    }

    Object.keys(rules).forEach(function (name) {
      var el = get(name);
      el.addEventListener("blur", function () { validate(el); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") validate(el);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = get(name);
        if (!validate(el) && !firstInvalid) firstInvalid = el;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      var val = function (name) { return get(name).value.trim(); };
      var lines = ["Hello Noemi! Message from the Doggie Hugs website:", "",
        "Name: " + val("c_name"), "Phone: " + val("c_phone")];
      if (val("c_email")) lines.push("Email: " + val("c_email"));
      lines.push("", val("c_message"));

      var waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(waUrl, "_blank", "noopener");
      onSuccess(val("c_name"), waUrl);
    });
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initBookingForm(form, options) {
    options = options || {};
    var get = function (name) { return form.querySelector('[name="' + name + '"]'); };
    var checkIn = get("check_in");
    var checkOut = get("check_out");
    var status = form.querySelector(".form__status");
    var today = todayISO();

    checkIn.min = today;
    checkOut.min = today;
    checkIn.addEventListener("change", function () {
      checkOut.min = checkIn.value || today;
    });

    // Prefill (from the home reservation bar, a pricing card, or the URL)
    var pre = options.prefill || {};
    if (pre.check_in) checkIn.value = pre.check_in;
    if (pre.check_out) checkOut.value = pre.check_out;
    if (checkIn.value) checkOut.min = checkIn.value;
    if (pre.package && get("package")) get("package").value = pre.package;
    if (pre.guests > 1 && get("message")) get("message").value = "Reservation request for " + pre.guests + " small dogs.";

    var rules = {
      owner_name: function (v) { return v.trim().length >= 2 ? "" : "Please share your full name."; },
      email: function (v) {
        if (!v.trim()) return "Please provide your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.";
      },
      phone: function (v) {
        if (!v.trim()) return "Please provide a phone number.";
        return v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a valid phone number.";
      },
      dog_name: function (v) { return v.trim() ? "" : "Please tell us your dog's name."; },
      breed: function (v) { return v ? "" : "Please select a breed."; },
      weight: function (v) {
        var n = parseFloat(v);
        if (!v || isNaN(n)) return "Please enter your dog's weight.";
        if (n <= 0) return "Please enter a valid weight.";
        if (n > MAX_WEIGHT_LBS) return "We welcome dogs under " + MAX_WEIGHT_LBS + " lbs. Please call us to discuss.";
        return "";
      },
      check_in: function (v) {
        if (!v) return "Please choose a check-in date.";
        return v < today ? "Check-in cannot be in the past." : "";
      },
      check_out: function (v) {
        if (!v) return "Please choose a check-out date.";
        if (checkIn.value && v < checkIn.value) return "Check-out must be after check-in.";
        return "";
      },
      consent: function (_v, el) { return el.checked ? "" : "Please confirm the requirements and accept to be contacted."; }
    };

    function validate(el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var message = rule(el.value, el);
      var field = el.closest(".field") || el.closest(".field--full");
      var errorEl = field ? field.querySelector(".field__error") : null;
      if (field) field.classList.toggle("has-error", !!message);
      if (errorEl) errorEl.textContent = message;
      el.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    }

    Object.keys(rules).forEach(function (name) {
      var el = get(name);
      if (!el) return;
      el.addEventListener("blur", function () { validate(el); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") validate(el);
      });
      el.addEventListener("change", function () {
        if (el.getAttribute("aria-invalid") === "true") validate(el);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = get(name);
        if (el && !validate(el) && !firstInvalid) firstInvalid = el;
      });

      if (firstInvalid) {
        if (status) {
          status.hidden = false;
          status.classList.add("is-error");
          status.textContent = "A few details need your attention before we can prepare your reservation.";
        }
        firstInvalid.focus();
        return;
      }

      // No server needed: the request opens in WhatsApp, pre-written and addressed to Noemi.
      // (To receive requests by email instead, connect a form service such as Formspree here.)
      var val = function (name) { var el = get(name); return el ? el.value.trim() : ""; };
      var lines = [
        "Hello Noemi! Reservation request from the Doggie Hugs website:",
        "",
        "Owner: " + val("owner_name"),
        "Email: " + val("email"),
        "Phone: " + val("phone"),
        "Dog: " + val("dog_name") + " (" + val("breed") + ", " + val("weight") + " lbs)",
        "Type of stay: " + (val("package") || "Not sure yet"),
        "Dates: " + val("check_in") + " to " + val("check_out")
      ];
      if (val("special_needs")) lines.push("Special needs: " + val("special_needs"));
      if (val("message")) lines.push("Message: " + val("message"));

      var waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(waUrl, "_blank", "noopener");

      if (options.onSuccess) options.onSuccess(val("dog_name"), waUrl);
    });
  }

  // Contact page: inline form, confirmation shown in place
  var pageForm = document.getElementById("booking");
  if (pageForm) {
    var originalForm = pageForm.innerHTML;
    var params = new URLSearchParams(window.location.search);

    function setupPageForm(prefill) {
      initBookingForm(pageForm, {
        prefill: prefill,
        onSuccess: function (dogName, waUrl) {
          pageForm.innerHTML = successHTML(dogName, waUrl,
            '<button class="link-arrow" type="button" data-reset-form>Send Another Request</button>');
          pageForm.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
        }
      });
    }

    setupPageForm({
      check_in: params.get("check_in"),
      check_out: params.get("check_out"),
      guests: parseInt(params.get("guests"), 10)
    });

    pageForm.addEventListener("click", function (e) {
      if (!e.target.closest("[data-reset-form]")) return;
      pageForm.innerHTML = originalForm;
      setupPageForm({});
    });
  }

  /* ------------------------------------------------------------------------
     Modal windows: important info opens in place, page blurred behind
     ------------------------------------------------------------------------ */
  function infoRow(label, value) {
    return "<li><span>" + label + "</span>" + value + "</li>";
  }

  var bookBtn = function (pkg) {
    return '<button class="btn btn--gold" type="button" data-modal="booking"' + (pkg ? ' data-package="' + pkg + '"' : "") + ">Book a Stay</button>";
  };

  /* Rates: only information already published on the site.
     Missing facts are left as [PLACEHOLDERS] (see TO-REPLACE.md). */
  var OPENING_HOURS = "Monday &ndash; Saturday: 7am &ndash; 7pm<br>Sunday: 8am &ndash; 6pm";
  var REQUIREMENTS = "<li>Small dogs under 20 lbs only</li><li>Up-to-date vaccination records</li>" +
    "<li>Neutered or spayed</li><li>House trained</li>";

  var RATES = {
    half: {
      kicker: "Pet Day Care",
      name: "Half Day",
      summary: "Less than 5 hours. Includes playtime and a feeding.",
      price: "$35",
      unit: "per visit",
      package: "Day care: half day ($35)",
      image: "images/garden-pack.jpg",
      duration: "Less than 5 hours",
      hours: OPENING_HOURS,
      included: ["Playtime", "One feeding", "100% cage-free: the house, terrace and garden", "Constant supervision"],
      extra: "Additional dog: [ADDITIONAL DOG RATE &ndash; DAY CARE]"
    },
    full: {
      kicker: "Pet Day Care",
      name: "Full Day",
      summary: "5&ndash;10 hours. Includes hours of playtime and 2&ndash;3 feedings.",
      price: "$45",
      unit: "per visit",
      package: "Day care: full day ($45)",
      image: "images/gallery-07.jpg",
      duration: "5 to 10 hours",
      hours: OPENING_HOURS,
      included: ["Hours of playtime", "2&ndash;3 feedings", "100% cage-free: the house, terrace and garden", "Constant supervision"],
      extra: "Additional dog: [ADDITIONAL DOG RATE &ndash; DAY CARE]"
    },
    overnight: {
      kicker: "Long Term Boarding",
      name: "24-Hour Stay",
      summary: "Overnight boarding. $60 for each additional pet.",
      price: "$70",
      unit: "first pet, per 24 hours",
      package: "Overnight stay ($70 / 24h)",
      image: "images/bedtime.jpg",
      duration: "24-hour stay",
      hours: OPENING_HOURS + "<br>Check-in &amp; check-out: [CHECK-IN / CHECK-OUT TIMES]",
      included: ["Sleeps in a comfy bed under supervision, never locked in a crate",
        "The house, the terrace, the garden and a little pool", "Playtime with friends their size", "Constant supervision"],
      extra: "Second &amp; additional pets: <strong>$60</strong> per 24-hour stay"
    }
  };

  function rateDetail(key) {
    var r = RATES[key];
    var list = function (items) { return items.map(function (i) { return "<li>" + i + "</li>"; }).join(""); };
    return {
      size: "wide",
      html:
        '<div class="rate-detail">' +
        '<figure class="m-photo"><img src="' + r.image + '" alt="" width="1080" height="1080"></figure>' +
        "<div>" +
        '<span class="eyebrow">' + r.kicker + "</span>" +
        '<h2 id="modal-title">' + r.name + "</h2>" +
        '<p class="rate-detail__price">' + r.price + "<small>" + r.unit + "</small></p>" +
        "</div></div>" +
        '<div class="rate-facts">' +
        '<section><h3>Duration</h3><p>' + r.duration + "</p></section>" +
        "<section><h3>Opening hours</h3><p>" + r.hours + "</p></section>" +
        '<section class="rate-facts__wide"><h3>What\'s included</h3><ul class="checklist">' + list(r.included) + "</ul></section>" +
        '<section><h3>Who it\'s for</h3><ul class="checklist">' + REQUIREMENTS + "</ul></section>" +
        "<section><h3>Good to know</h3><p>" + r.extra + "</p>" +
        '<p>Before the first stay: <a href="documents/pet-stay-application.pdf" download="Doggie-Hugs-Pet-Stay-Application.pdf">Pet Stay Application</a> &amp; ' +
        '<a href="documents/pet-care-schedule.pdf" download="Doggie-Hugs-Pet-Care-Schedule.pdf">Pet Care Schedule</a></p></section>' +
        "</div>" +
        '<div class="m-actions"><button class="btn btn--gold" type="button" data-modal="booking" data-package="' + r.package + '">Book This Stay</button></div>'
    };
  }

  var MODALS = {
    booking: function (opts) {
      return {
        size: "wide",
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Book a Stay</span>' +
          '<h2 id="modal-title">Request a <em>reservation</em></h2>' +
          "<p>Share a few details about your little one and Noemi will confirm availability.</p>" +
          '<ul class="m-chips" aria-label="Requirements"><li>Under 20 lbs</li><li>Vaccinated</li><li>Neutered / spayed</li><li>House trained</li></ul>' +
          "</div>" +
          '<form class="form form--modal" novalidate aria-labelledby="modal-title">' + bookingFormHTML("m-") + "</form>",
        init: function (root) {
          var form = root.querySelector("form");
          initBookingForm(form, {
            prefill: opts,
            onSuccess: function (dogName, waUrl) {
              swapContent(successHTML(dogName, waUrl,
                '<button class="link-arrow" type="button" data-close>Back to the Site</button>'));
            }
          });
        }
      };
    },

    contact: function () {
      return {
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Visit Us</span>' +
          '<h2 id="modal-title">We\'d love to <em>meet you</em></h2>' +
          "<p>Call, send a WhatsApp message or come see the house and garden.</p></div>" +
          '<ul class="m-info">' +
          infoRow("Address", '<a href="https://maps.app.goo.gl/L4CXHqV7vnA52EyK6" target="_blank" rel="noopener">2311 Alsace Avenue<br>Los Angeles, CA 90016</a>') +
          infoRow("Phone", '<a href="tel:+13109625008">+1 (310) 962-5008</a>') +
          infoRow("WhatsApp", '<a href="https://wa.link/6jm6ac" target="_blank" rel="noopener">Send us a message</a>') +
          infoRow("Hours", "Monday &ndash; Saturday: 7am &ndash; 7pm<br>Sunday: 8am &ndash; 6pm") +
          "</ul>" +
          '<div class="m-actions">' + bookBtn() +
          '<a class="link-arrow" href="https://maps.app.goo.gl/L4CXHqV7vnA52EyK6" target="_blank" rel="noopener">Get Directions</a></div>' +
          '<div class="m-divider"><span>Or send us a message</span></div>' +
          '<form class="form form--modal" novalidate aria-label="Contact form">' + contactFormHTML("m-") + "</form>" +
          '<p class="m-more"><a href="contact.html">See the full contact page</a></p>',
        init: function (root) {
          initContactForm(root.querySelector("form"), function (name, waUrl) {
            swapContent(successHTML("", waUrl,
              '<button class="link-arrow" type="button" data-close>Back to the Site</button>',
              "WhatsApp has opened with your message, " + escapeHTML(name) +
              ". Just press <strong>Send</strong> and Noemi will get back to you."));
          });
        }
      };
    },

    services: function () {
      var features = ["100% Cage Free", "Fresh Air &amp; Clean Environment", "Securely Fenced Outdoor Areas",
        "Pesticide Free", "Grassy Outdoor Areas", "Constant Supervision", "Over-nite Stays", "Comfy Bedding",
        "Only For Small Dogs (Under 20 Pounds)"];
      return {
        size: "wide",
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Dog Day Care + Dog Boarding</span>' +
          '<h2 id="modal-title">Care that feels <em>like home</em></h2>' +
          "<p>We've created a loving place with dogs' wants and needs in mind.</p></div>" +
          '<div class="m-services">' +
          '<button class="m-service" type="button" data-modal="overnight">' +
          '<img src="images/gallery-10.jpg" alt="" width="1200" height="1200">' +
          "<span><strong>Over-nite Stays</strong><small>$70 first pet &middot; $60 each additional pet, per 24 hours</small><em>Details</em></span></button>" +
          '<button class="m-service" type="button" data-modal="daycare">' +
          '<img src="images/gallery-08.jpg" alt="" width="1080" height="1080">' +
          "<span><strong>Dog Day Care</strong><small>Half day $35 &middot; Full day $45</small><em>Details</em></span></button>" +
          "</div>" +
          '<ul class="m-chips m-chips--features" aria-label="Included">' +
          features.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
          '<div class="m-actions">' + bookBtn() + '<a class="link-arrow" href="services.html">See the Full Page</a></div>'
      };
    },

    rates: function () {
      var cards = Object.keys(RATES).map(function (key) {
        var r = RATES[key];
        return '<li><button class="rate-card" type="button" data-modal="rate-' + key + '">' +
          '<span class="rate-card__kicker">' + r.kicker + "</span>" +
          '<span class="rate-card__name">' + r.name + "</span>" +
          '<span class="rate-card__summary">' + r.summary + "</span>" +
          '<span class="rate-card__price">' + r.price + "<small>" + r.unit + "</small></span>" +
          '<span class="rate-card__more">See details</span>' +
          "</button></li>";
      }).join("");
      return {
        size: "wide",
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Pricing</span>' +
          '<h2 id="modal-title">Our <em>rates</em></h2>' +
          "<p>Every option includes cage-free play and constant supervision. Choose one to see the details.</p></div>" +
          '<ul class="rate-cards">' + cards + "</ul>" +
          '<p class="m-more"><a href="pricing.html">See the full pricing page</a></p>'
      };
    },

    "rate-half": function () { return rateDetail("half"); },
    "rate-full": function () { return rateDetail("full"); },
    "rate-overnight": function () { return rateDetail("overnight"); },

    hours: function () {
      return {
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Hours</span>' +
          '<h2 id="modal-title">Opening <em>hours</em></h2></div>' +
          '<ul class="m-hours">' +
          "<li><span>Monday &ndash; Saturday</span><strong>7am &ndash; 7pm</strong></li>" +
          "<li><span>Sunday</span><strong>8am &ndash; 6pm</strong></li>" +
          "</ul>" +
          '<p class="m-small">2311 Alsace Avenue, Los Angeles, CA 90016</p>' +
          '<div class="m-actions">' + bookBtn() +
          '<a class="link-arrow" href="tel:+13109625008">Call Noemi</a></div>'
      };
    },

    about: function () {
      return {
        size: "wide",
        html:
          '<div class="m-split">' +
          '<figure class="m-photo"><img src="images/about-2.jpg" alt="Noemi, founder of Doggie Hugs Hotel, holding a little white dog" width="900" height="1200"></figure>' +
          "<div>" +
          '<span class="eyebrow">Meet Noemi</span>' +
          '<h2 id="modal-title">A lifelong love <em>for little ones</em></h2>' +
          "<p>Since she was a small child, Noemi has been in contact with nature, guided by her beloved grandmother Alejandra. She came to Los Angeles in 1985 to study Interior Design, and a friend soon called her &ldquo;the dog whisperer.&rdquo;</p>" +
          "<p>Doggie Hugs Hotel was born in honor of her two dogs, Mercedes and Benz: a place where dogs are at home, never locked in a crate.</p>" +
          '<div class="m-actions"><a class="btn" href="about.html">Read Her Story</a>' + bookBtn().replace("btn btn--gold", "link-arrow") + "</div>" +
          "</div></div>"
      };
    },

    overnight: function () {
      return {
        size: "wide",
        html:
          '<div class="m-split">' +
          '<figure class="m-photo"><img src="images/gallery-10.jpg" alt="Little guests relaxing together on soft cushions inside the house" width="1200" height="1200"></figure>' +
          "<div>" +
          '<span class="eyebrow">Dog Boarding</span>' +
          '<h2 id="modal-title">Over-nite <em>stays</em></h2>' +
          '<p class="m-price"><strong>$70</strong> first pet &middot; <strong>$60</strong> each additional pet <span>per 24-hour stay</span></p>' +
          '<ul class="checklist">' +
          "<li>Sleeps in a comfy bed, never crated</li>" +
          "<li>Free run of the house, terrace &amp; garden</li>" +
          "<li>Constant supervision</li>" +
          "<li>Photo &amp; video updates</li>" +
          "</ul>" +
          '<div class="m-actions">' + bookBtn("Overnight stay ($70 / 24h)") + "</div>" +
          "</div></div>"
      };
    },

    daycare: function () {
      return {
        size: "wide",
        html:
          '<div class="m-split">' +
          '<figure class="m-photo"><img src="images/garden-pack.jpg" alt="A happy pack of small dogs playing together on the lawn" width="1050" height="1400" style="object-position: center 45%"></figure>' +
          "<div>" +
          '<span class="eyebrow">Dog Day Care</span>' +
          '<h2 id="modal-title">Happy days of <em>play</em></h2>' +
          '<ul class="m-rates">' +
          "<li><div><strong>Half Day</strong><span>Less than 5 hours. Includes playtime and a feeding.</span></div><em>$35</em></li>" +
          "<li><div><strong>Full Day</strong><span>5&ndash;10 hours. Includes hours of playtime and 2&ndash;3 feedings.</span></div><em>$45</em></li>" +
          "</ul>" +
          '<div class="m-actions">' + bookBtn("Day care: full day ($45)") + "</div>" +
          "</div></div>"
      };
    },

    updates: function () {
      return {
        size: "wide",
        html:
          '<div class="m-split">' +
          '<figure class="m-photo"><img src="images/princess.jpg" alt="A smiling little poodle mix wearing a pink tutu and a tiny crown in the garden" width="720" height="1280" style="object-position: center 68%"></figure>' +
          "<div>" +
          '<span class="eyebrow">Photo &amp; Video Updates</span>' +
          '<h2 id="modal-title">Always close, <em>wherever you are</em></h2>' +
          "<p>Noemi sends pictures and videos throughout the day, so you always know how happy they are.</p>" +
          '<blockquote class="m-quote">&ldquo;Noemi sent me pictures and videos throughout the day, which truly gave me peace of mind.&rdquo;<cite>Blandine V. &middot; Client review</cite></blockquote>' +
          '<div class="m-actions">' + bookBtn() + '<a class="link-arrow" href="gallery.html">See the Gallery</a></div>' +
          "</div></div>"
      };
    },

    requirements: function () {
      return {
        html:
          '<div class="m-head">' +
          '<span class="eyebrow">Before the First Stay</span>' +
          '<h2 id="modal-title">A few <em>requirements</em></h2>' +
          "<p>To keep every guest safe, happy and healthy, we welcome dogs that meet the following:</p></div>" +
          '<ul class="checklist">' +
          "<li>Small dogs under 20 lbs only</li>" +
          "<li>Up-to-date vaccination records</li>" +
          "<li>Neutered or spayed</li>" +
          "<li>House trained</li>" +
          "</ul>" +
          '<div class="m-actions">' + bookBtn() +
          '<a class="link-arrow" href="documents/pet-stay-application.pdf" download="Doggie-Hugs-Pet-Stay-Application.pdf">Pet Stay Application</a></div>'
      };
    }
  };

  var modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML =
    '<div class="modal__backdrop" data-close></div>' +
    '<div class="modal__frame">' +
    '<div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">' +
    '<div class="modal__content"></div></div>' +
    '<button class="modal__close" type="button" aria-label="Close" data-close>&times;</button>' +
    "</div>";
  document.body.appendChild(modal);

  var modalDialog = modal.querySelector(".modal__dialog");
  var modalContent = modal.querySelector(".modal__content");
  var lastTrigger = null;
  var closeTimer = null;
  var SWAP_MS = prefersReducedMotion ? 0 : 220;

  // Screens visited inside the open window, so "Back" can return step by step
  var screenHistory = [];
  var currentScreen = null;
  var modalIsOpen = false;

  function staggerChildren(root) {
    var kids = root.querySelectorAll(".m-head > *, .m-split > div > *, .m-photo, .modal__content > *:not(.m-head):not(.m-split), .success > *");
    kids.forEach(function (el, i) { el.style.setProperty("--i", Math.min(i, 12)); });
  }

  function backButtonHTML() {
    if (!screenHistory.length) return "";
    var label = screenHistory[screenHistory.length - 1].name === "rates" ? "All Rates" : "Back";
    return '<button class="m-back" type="button" data-back aria-label="Back to the previous screen">' +
      '<span aria-hidden="true">&larr;</span> ' + label + "</button>";
  }

  function render(name, opts) {
    var def = MODALS[name](opts || {});
    currentScreen = { name: name, opts: opts || {} };
    modalDialog.classList.toggle("modal__dialog--wide", def.size === "wide");
    modalContent.innerHTML = backButtonHTML() + def.html;
    modalDialog.scrollTop = 0;
    staggerChildren(modalContent);
    if (def.init) def.init(modalContent);
  }

  // Animated change of screen inside the window (dir: "forward" or "back")
  function transition(dir, update) {
    var cls = dir === "back" ? "is-swapping-back" : "is-swapping";
    modalContent.classList.add(cls);
    window.setTimeout(function () {
      update();
      modalContent.classList.remove(cls);
      // keep keyboard/screen-reader users inside the window without highlighting a button
      modalDialog.focus({ preventScroll: true });
    }, SWAP_MS);
  }

  // Final screen (form confirmation): replaces the content, no way back to a sent form
  function swapContent(html) {
    transition("forward", function () {
      screenHistory = [];
      currentScreen = null;
      modalContent.innerHTML = html;
      modalDialog.scrollTop = 0;
      staggerChildren(modalContent);
    });
  }

  function goBack() {
    if (!screenHistory.length) return;
    var prev = screenHistory.pop();
    transition("back", function () { render(prev.name, prev.opts); });
  }

  function openModal(name, opts, trigger) {
    if (!MODALS[name]) return;
    window.clearTimeout(closeTimer);
    if (modalIsOpen) {
      if (currentScreen && currentScreen.name === name && !(opts && opts.package)) return;
      if (currentScreen) screenHistory.push(currentScreen);
      transition("forward", function () { render(name, opts); });
      return;
    }

    screenHistory = [];
    modalIsOpen = true;
    lastTrigger = trigger || document.activeElement;
    render(name, opts);
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll", "modal-open");
    // next frame so the opening transition runs
    window.requestAnimationFrame(function () {
      modal.classList.add("is-open");
      modalDialog.focus();
    });
  }

  function closeModal() {
    if (!modalIsOpen) return;
    modalIsOpen = false;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll", "modal-open");
    screenHistory = [];
    currentScreen = null;
    closeTimer = window.setTimeout(function () { modalContent.innerHTML = ""; }, 500);
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
  }

  // Any element with data-modal opens the matching window instead of navigating
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-modal]");
    if (trigger) {
      e.preventDefault();
      openModal(trigger.getAttribute("data-modal"), { package: trigger.getAttribute("data-package") }, trigger);
      return;
    }
    if (e.target.closest("[data-back]") && modal.contains(e.target)) {
      goBack();
      return;
    }
    if (e.target.closest("[data-close]") && modal.contains(e.target)) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (!modalIsOpen) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      var focusables = modal.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Deep link: page.html?open=booking opens that window on arrival
  var openParam = new URLSearchParams(window.location.search).get("open");
  if (openParam && MODALS[openParam]) {
    window.setTimeout(function () { openModal(openParam, {}); }, 400);
  }

  /* ------------------------------------------------------------------------
     Home reservation bar: opens the booking window with the chosen dates
     ------------------------------------------------------------------------ */
  var bbIn = document.getElementById("bb-check-in");
  var bbOut = document.getElementById("bb-check-out");

  if (bbIn && bbOut) {
    bbIn.min = bbOut.min = todayISO();
    bbIn.addEventListener("change", function () {
      bbOut.min = bbIn.value || bbIn.min;
      if (bbOut.value && bbOut.value < bbIn.value) bbOut.value = "";
    });

    var bar = bbIn.closest("form");
    bar.addEventListener("submit", function (e) {
      e.preventDefault();
      var guests = document.getElementById("bb-guests");
      openModal("booking", {
        check_in: bbIn.value,
        check_out: bbOut.value,
        guests: guests ? parseInt(guests.value, 10) : 1
      }, bar.querySelector("button"));
    });
  }

  /* ------------------------------------------------------------------------
     Testimonials slider
     ------------------------------------------------------------------------ */
  var testimonialWrap = document.querySelector("[data-testimonials]");

  if (testimonialWrap) {
    var slides = testimonialWrap.querySelectorAll(".testimonial");
    var dotsWrap = testimonialWrap.querySelector(".testimonial-dots");
    var current = 0;
    var timer = null;

    function showSlide(index) {
      slides[current].classList.remove("is-active");
      dotsWrap.children[current].setAttribute("aria-selected", "false");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dotsWrap.children[current].setAttribute("aria-selected", "true");
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      stopAutoplay();
      timer = window.setInterval(function () {
        showSlide(current + 1);
      }, 7000);
    }

    function stopAutoplay() {
      if (timer) window.clearInterval(timer);
    }

    slides.forEach(function (slide, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.addEventListener("click", function () {
        showSlide(i);
        startAutoplay();
      });
      dotsWrap.appendChild(dot);
    });

    slides[0].classList.add("is-active");
    testimonialWrap.addEventListener("mouseenter", stopAutoplay);
    testimonialWrap.addEventListener("mouseleave", startAutoplay);
    testimonialWrap.addEventListener("focusin", stopAutoplay);
    startAutoplay();
  }

  /* ------------------------------------------------------------------------
     Gallery: filters + lightbox
     ------------------------------------------------------------------------ */
  var gallery = document.querySelector(".gallery");

  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll(".gallery__item"));
    var filterButtons = document.querySelectorAll(".gallery-filters button");

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");
        gallery.classList.toggle("is-filtered", filter !== "all");
        filterButtons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        items.forEach(function (item) {
          item.hidden = filter !== "all" && item.getAttribute("data-category") !== filter;
        });
      });
    });

    var lightbox = document.querySelector(".lightbox");
    var lbImg = lightbox.querySelector(".lightbox__img");
    var lbCaption = lightbox.querySelector(".lightbox__caption");
    var lbIndex = 0;
    var lastFocus = null;

    function visibleItems() {
      return items.filter(function (item) {
        return !item.hidden;
      });
    }

    function renderLightbox() {
      var list = visibleItems();
      var item = list[lbIndex];
      var img = item.querySelector("img");
      lbImg.src = item.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
      lbCaption.textContent = item.getAttribute("data-caption") || "";
    }

    function openLightbox(item) {
      lastFocus = document.activeElement;
      lbIndex = visibleItems().indexOf(item);
      renderLightbox();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      lightbox.querySelector(".lightbox__close").focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
      if (lastFocus) lastFocus.focus();
    }

    function step(dir) {
      var len = visibleItems().length;
      lbIndex = (lbIndex + dir + len) % len;
      renderLightbox();
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () {
        openLightbox(item);
      });
    });

    lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".lightbox__prev").addEventListener("click", function () { step(-1); });
    lightbox.querySelector(".lightbox__next").addEventListener("click", function () { step(1); });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "Tab") {
        // Keep keyboard focus inside the dialog
        var focusables = lightbox.querySelectorAll("button");
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
