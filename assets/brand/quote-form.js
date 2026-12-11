(function () {
  // Submissions are emailed by assets/brand/mail.js (window.InkBridgeMail)
  var PHONE_DISPLAY = "+1 (832) 821-4658";
  var PHONE_HREF = "tel:+18328214658";

  var SERVICES = [
    "Ghostwriting",
    "Book Editing",
    "Proofreading",
    "Cover Design",
    "Interior Formatting",
    "Illustration",
    "Book Publishing",
    "Author Website",
  ];

  // Page slug -> service pre-ticked on that page ("" = none)
  var PAGES = {
    services: "",
    "book-publishing": "Book Publishing",
    "book-editing": "Book Editing",
    proofreading: "Proofreading",
    "book-cover-design": "Cover Design",
    "book-formatting": "Interior Formatting",
    "book-illustration": "Illustration",
    ghostwriting: "Ghostwriting",
    "author-website": "Author Website",
  };

  // Page slug -> quote card heading overrides (pages not listed use the default publishing copy)
  var CARD_COPY = {
    "book-editing": {
      title: "Start Your Editing Journey",
      sub: "Tell us about your manuscript and request a free, no-obligation quote from our editors.",
    },
  };

  var GENRES = [
    "Fiction",
    "Non-Fiction",
    "Memoir / Autobiography",
    "Biography",
    "Business",
    "Self-Help",
    "How-To",
    "Inspirational",
    "Spiritual / Religious",
    "Children's",
    "Art / Photography",
    "Cookbook",
    "Other",
  ];

  var TRACKING_KEYS = ["gclid", "gbraid", "wbraid", "msclkid", "fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

  var slug = (location.pathname || "/").replace(/\\/g, "/").replace(/\/index\.html$/, "").replace(/^\/+|\/+$/g, "");
  if (!Object.prototype.hasOwnProperty.call(PAGES, slug)) return;


  function el(tag, attrs, html) {
    var node = document.createElement(tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (html != null) node.innerHTML = html;
    return node;
  }

  function store(method, key, value) {
    try {
      return method === "get" ? sessionStorage.getItem(key) : sessionStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
  }

  function attribution() {
    var out = {};
    var params = new URLSearchParams(location.search);
    TRACKING_KEYS.forEach(function (key) {
      var value = params.get(key) || store("get", "ib_" + key);
      if (value) {
        out[key] = value;
        store("set", "ib_" + key, value);
      }
    });
    return out;
  }

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var PHONE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

  function buildCard() {
    var preselect = PAGES[slug];
    var chips = SERVICES.map(function (s, i) {
      return (
        '<label class="ibq-chip"><input type="checkbox" name="services" value="' + s + '"' +
        (s === preselect ? " checked" : "") + ' id="ibq-s' + i + '" />' + s + "</label>"
      );
    }).join("");
    var genres = GENRES.map(function (g) {
      return "<option>" + g + "</option>";
    }).join("");

    var copy = CARD_COPY[slug] || {};
    var card = el("div", { class: "ibq-card", "data-ibq": "" });
    card.innerHTML =
      '<h2 class="ibq-title">' + (copy.title || "Start Your Publishing Journey") + "</h2>" +
      '<p class="ibq-sub">' + (copy.sub || "Tell us about your book and get a free, no-obligation quote from our team.") + "</p>" +
      '<form class="ibq-form" data-form-name="Service Quote" data-ppc-ignore novalidate><div class="ibq-grid">' +
      '<div class="ibq-field"><label for="ibq-published">Published before?</label>' +
      '<select id="ibq-published" name="published_before" required><option value="" disabled selected>Select</option><option>Yes</option><option>No</option></select></div>' +
      '<div class="ibq-field"><label for="ibq-genre">Type of book</label>' +
      '<select id="ibq-genre" name="book_type" required><option value="" disabled selected>Select genre</option>' + genres + "</select></div>" +
      '<fieldset class="ibq-services ibq-full"><legend class="ibq-legend">What services are you looking for?</legend><div class="ibq-chips">' + chips + "</div></fieldset>" +
      '<div class="ibq-field"><label for="ibq-name">Name</label><input id="ibq-name" name="name" type="text" autocomplete="name" required placeholder="Jane Smith" /></div>' +
      '<div class="ibq-field"><label for="ibq-phone">Phone</label><input id="ibq-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(555) 123-4567" /></div>' +
      '<div class="ibq-field ibq-full"><label for="ibq-email">Email</label><input id="ibq-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" /></div>' +
      '<label class="ibq-consent"><input type="checkbox" name="consent" required /><span>I agree to be contacted by phone, SMS, or email about my inquiry. Msg &amp; data rates may apply; reply STOP to opt out. ' +
      '<a href="/legals/terms-and-conditions/" target="_blank" rel="noopener">Terms</a> &amp; <a href="/legals/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>' +
      // Honeypot: hidden from people, filled in by bots
      '<div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>' +
      '<p class="ibq-error" role="alert"></p>' +
      '<button class="ibq-btn" type="submit">Request a Quote ' + ARROW + "</button>" +
      "</div></form>" +
      '<p class="ibq-note">Prefer to talk? <a href="' + PHONE_HREF + '">' + PHONE_DISPLAY + "</a></p>";
    return card;
  }

  // "Book Publishing Services | Ink Bridge Writing" -> "Book Publishing Services"
  function h1Text() {
    return (document.title || "").split("|")[0].trim();
  }

  function validate(form) {
    var ok = true;
    form.querySelectorAll("input[required], select[required]").forEach(function (input) {
      var valid = input.type === "checkbox" ? input.checked : input.checkValidity() && input.value.trim() !== "";
      if (input.type === "tel") valid = input.value.replace(/\D/g, "").length >= 7;
      var wrap = input.closest(".ibq-field, .ibq-consent");
      if (wrap) wrap.classList.toggle("ibq-invalid", !valid);
      if (!valid && ok) {
        ok = false;
        input.focus();
      }
    });
    return ok;
  }

  function wire(card) {
    var form = card.querySelector("form");
    var errorEl = card.querySelector(".ibq-error");
    var button = card.querySelector(".ibq-btn");
    var buttonHtml = button.innerHTML;

    function clear(e) {
      var wrap = e.target.closest(".ibq-invalid");
      if (wrap) wrap.classList.remove("ibq-invalid");
    }
    form.addEventListener("input", clear);
    form.addEventListener("change", clear);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorEl.classList.remove("is-visible");
      if (!validate(form)) return;

      var fd = new FormData(form);
      var data = {
        name: (fd.get("name") || "").trim(),
        email: (fd.get("email") || "").trim(),
        phone: (fd.get("phone") || "").trim(),
        published_before: fd.get("published_before"),
        book_type: fd.get("book_type"),
        services: fd.getAll("services").join(", "),
        consent: "yes",
        website: fd.get("website") || "",
        source_page: slug,
        page_url: location.href.split("#")[0],
        referrer: document.referrer,
        submitted_at: new Date().toISOString(),
      };
      var attr = attribution();
      for (var k in attr) data[k] = attr[k];

      button.disabled = true;
      button.textContent = "Sending...";

      function done() {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "quote_form_submit", source_page: slug, book_type: data.book_type, services: data.services });
        var first = data.name.split(" ")[0];
        card.innerHTML =
          '<div class="ibq-done" role="status"><div class="ibq-done-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>' +
          '<h2 class="ibq-title">Thank you' + (first ? ", " + first.replace(/[<>&"]/g, "") : "") + "!</h2>" +
          "<p>Your request is in. A publishing consultant will contact you within one business day with your free quote.</p>" +
          '<a href="' + PHONE_HREF + '">' + PHONE + " Call " + PHONE_DISPLAY + "</a></div>";
      }

      function fail(err) {
        button.disabled = false;
        button.innerHTML = buttonHtml;
        errorEl.innerHTML = err && err.userMessage
          ? err.userMessage.replace(PHONE_DISPLAY, '<a href="' + PHONE_HREF + '">' + PHONE_DISPLAY + "</a>")
          : 'Sorry, something went wrong. Please try again or call us at <a href="' + PHONE_HREF + '">' + PHONE_DISPLAY + "</a>.";
        errorEl.classList.add("is-visible");
      }

      if (!window.InkBridgeMail) {
        fail();
        return;
      }

      window.InkBridgeMail.send(data, "New quote request — " + (h1Text() || slug) + " — " + data.name)
        .then(done)
        .catch(fail);
    });
  }

  function mount() {
    var section = document.querySelector("main section");
    var h1 = section && section.querySelector("h1");
    if (!h1) return;
    var wrap = h1.parentElement;
    if (wrap.querySelector(":scope > .ibq-card")) return;
    var stale = wrap.querySelector(":scope > .ibq-extras");
    if (stale) stale.remove();

    var tick = '<span class="ibq-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';
    wrap.appendChild(
      el(
        "div",
        { class: "ibq-extras", "data-ibq": "" },
        '<ul class="ibq-checks">' +
          "<li>" + tick + "Free consultation &amp; custom quote</li>" +
          "<li>" + tick + "You keep 100% of your rights &amp; royalties</li>" +
          "<li>" + tick + "Houston-based publishing support for authors worldwide</li>" +
          "</ul>" +
          '<a class="ibq-call" href="' + PHONE_HREF + '"><span class="ibq-call-icon">' + PHONE + "</span>" +
          "<span><small>Talk to a publishing expert</small><strong>" + PHONE_DISPLAY + "</strong></span></a>"
      )
    );

    var card = buildCard();
    section.classList.add("ibq-hero");
    wrap.classList.add("ibq-wrap");
    wrap.appendChild(card);
    wire(card);
  }

  /* Layout and space are already reserved by quote-form.css, so we only need to drop the card in.
     Do it the moment React has hydrated the hero (inserting earlier would be wiped by hydration),
     falling back to a timeout in case React's internals ever change. */
  function isHydrated() {
    var h1 = document.querySelector("main section h1");
    if (!h1) return false;
    for (var key in h1) {
      if (key.indexOf("__reactFiber") === 0 || key.indexOf("__reactProps") === 0) return true;
    }
    return false;
  }

  var started = Date.now();
  (function waitForHydration() {
    if (isHydrated() || Date.now() - started > 4000) {
      mount();
      return;
    }
    requestAnimationFrame(waitForHydration);
  })();

  // Re-mount if React ever re-renders the hero
  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = null;
      mount();
    }, 60);
  }
  new MutationObserver(function () {
    var section = document.querySelector("main section");
    if (section && section.querySelector("h1") && !section.querySelector(".ibq-card") && (isHydrated() || Date.now() - started > 4000)) schedule();
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
