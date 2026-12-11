/* Delivers every form on the site to:
   1) PPC Leads CRM  (required — success = form succeeds)
   2) Team inbox via FormSubmit (best-effort)
   Exposes window.InkBridgeMail.send(data, subject). Also routes Next.js
   contact forms that POST to /api/contact (no server in the static export). */
(function () {
  var MAIL_TO = "info@inkbridgewriting.com";
  var ENDPOINT = "https://formsubmit.co/ajax/" + MAIL_TO;
  var PPC_SITE = "pk_aSO4kX6a7E1g9JWCOtwKmMVR";
  var PPC_INTAKE =
    "https://ppcleads.serverlinktestwebsites.com/api/intake/" + encodeURIComponent(PPC_SITE);
  var PHONE_DISPLAY = "+1 (832) 821-4658";

  var LABELS = {
    name: "Name",
    fullName: "Name",
    email: "Email",
    phone: "Phone",
    service: "Service",
    services: "Services",
    stage: "Manuscript stage",
    published_before: "Published before",
    book_type: "Book type",
    message: "Message",
    consent: "SMS / email consent",
    form_location: "Form",
    source_page: "Page",
    landing_page: "Page URL",
    page_url: "Page URL",
    referrer: "Referrer",
    submitted_at: "Submitted at",
  };

  var TRACKING_KEYS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "gclid",
    "gbraid",
    "wbraid",
    "msclkid",
    "dclid",
    "fbclid",
    "ttclid",
    "li_fat_id",
  ];

  // Prefer an unpatched fetch if the clone-boot left one; otherwise use window.fetch
  var rawFetch =
    (typeof window.fetch === "function" && window.fetch.bind(window)) || null;

  function attributionFromPage(data) {
    var a = {
      landing_page: location.href.split("#")[0],
      referrer: document.referrer || "",
    };
    try {
      var q = new URLSearchParams(location.search);
      TRACKING_KEYS.forEach(function (k) {
        // URL first, then click IDs / UTMs the form kept in sessionStorage
        var v = q.get(k) || (data && data[k]);
        if (v) a[k] = String(v);
      });
      var stored = JSON.parse(localStorage.getItem("ppcl_attribution") || "null");
      if (stored && stored.params) {
        for (var k in stored.params) if (!a[k]) a[k] = stored.params[k];
        if (stored.landing_page) a.landing_page = stored.landing_page;
        if (stored.referrer && !a.referrer) a.referrer = stored.referrer;
      }
    } catch (e) {}
    return a;
  }

  /** Map site form fields to the CRM field set PPC Leads expects. */
  function normalizeFields(data) {
    var src = data || {};
    var fields = {};

    var name = String(src.name || src.fullName || src.full_name || "").trim();
    var email = String(src.email || src.Email || "").trim();
    var phone = String(src.phone || src.Phone || src.tel || "").trim();
    var message = String(src.message || src.Message || src.comments || "").trim();
    var service = String(src.service || src.services || src.Service || "").trim();

    // Canonical CRM fields (circled on Contact form): Name, Email, Phone, Message
    if (name) {
      fields.name = name;
      fields.fullName = name;
      fields.full_name = name;
      fields.Name = name;
    }
    if (email) {
      fields.email = email;
      fields.Email = email;
    }
    if (phone) {
      fields.phone = phone;
      fields.Phone = phone;
      fields.phone_number = phone;
    }
    if (message) {
      fields.message = message;
      fields.Message = message;
      fields.notes = message;
      fields.comments = message;
    }
    if (service) {
      fields.service = service;
      fields.Service = service;
    }

    // Keep useful extras for the lead record
    ["stage", "book_type", "published_before", "consent", "form_location", "source_page", "page_url", "landing_page"].forEach(
      function (key) {
        if (src[key] != null && String(src[key]).trim() !== "") fields[key] = String(src[key]).trim();
      }
    );

    return fields;
  }

  function validateLead(fields) {
    if (!fields.email && !fields.phone) {
      return "Please enter a valid email or phone number.";
    }
    if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
      return "Please enter a valid email address.";
    }
    if (fields.phone && fields.phone.replace(/\D/g, "").length < 7) {
      return "Please enter a valid phone number.";
    }
    return null;
  }

  function sendToPpc(data, formName) {
    var fields = normalizeFields(data);
    var err = validateLead(fields);
    if (err) return Promise.reject(new Error(err));

    var payload = {
      fields: fields,
      attribution: attributionFromPage(data),
      page: { url: location.href, title: document.title },
      form: {
        name: formName || fields.form_location || fields.source_page || "Website form",
      },
    };
    var body = JSON.stringify(payload);

    if (window.PPCLeads && typeof window.PPCLeads.submit === "function") {
      try {
        window.PPCLeads.submit(fields, payload.form.name);
        return Promise.resolve({ ok: true, via: "PPCLeads" });
      } catch (e) {}
    }

    try {
      if (
        navigator.sendBeacon &&
        navigator.sendBeacon(PPC_INTAKE, new Blob([body], { type: "text/plain;charset=UTF-8" }))
      ) {
        return Promise.resolve({ ok: true, via: "beacon" });
      }
    } catch (e) {}

    return rawFetch(PPC_INTAKE, {
      method: "POST",
      body: body,
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
    }).then(function (res) {
      if (!res.ok) throw new Error("CRM HTTP " + res.status);
      return { ok: true, via: "fetch" };
    });
  }

  function sendEmail(data, subject) {
    var fields = normalizeFields(data);
    var payload = {
      _subject: subject || "New website enquiry",
      _template: "table",
      _captcha: "false",
    };
    if (fields.email) payload._replyto = fields.email;
    for (var key in fields) {
      payload[LABELS[key] || key] = fields[key];
    }
    // Include extras not in normalized set
    for (var key in data) {
      if (fields[key] != null) continue;
      var value = data[key];
      if (value == null || value === "" || key === "website") continue;
      payload[LABELS[key] || key] = String(value);
    }

    return rawFetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (json) {
            if (!res.ok || String(json.success) !== "true") {
              throw new Error(json.message || "HTTP " + res.status);
            }
            return json;
          });
      })
      .catch(function () {
        // Email is optional — never fail the form for FormSubmit / proxy issues
        return { ok: false, skipped: true };
      });
  }

  /* ---------- Bot / spam guard (runs before anything leaves the browser) ----------
     Bots get a fake success so they learn nothing; people who hit the rate limit
     get a clear message with the phone number. */
  var MIN_FILL_MS = 3000; // nobody reads and fills a form within 3s of the page loading
  var COOLDOWN_MS = 20 * 1000; // one submission per 20s
  var WINDOW_MS = 10 * 60 * 1000; // at most 3 per 10 minutes
  var WINDOW_MAX = 3;
  var DAY_MAX = 6; // and 6 per 24h from one browser
  var LOG_KEY = "ib_submit_log";
  var inFlight = false;

  function readLog() {
    try {
      var log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
      var cutoff = Date.now() - 24 * 60 * 60 * 1000;
      return Array.isArray(log) ? log.filter(function (e) { return e && e.t > cutoff; }) : [];
    } catch (e) {
      return [];
    }
  }

  function writeLog(log) {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(log));
    } catch (e) {}
  }

  function fingerprint(fields) {
    return [fields.name, fields.email, fields.phone, fields.message, fields.service]
      .map(function (v) { return String(v || "").toLowerCase().replace(/\s+/g, " ").trim(); })
      .join("|");
  }

  function linkCount(s) {
    return (String(s || "").match(/https?:\/\/|www\.|\[url|<a\s/gi) || []).length;
  }

  function userError(msg) {
    var err = new Error(msg);
    err.userMessage = msg;
    return err;
  }

  /** Returns "send", "drop" (silently pretend success) or throws a user-facing error. */
  function guard(data) {
    var fields = normalizeFields(data);
    if (data.website || data.company_url) return "drop"; // honeypot filled
    if (window.performance && performance.now() < MIN_FILL_MS) return "drop"; // filled too fast
    if (linkCount(fields.name) > 0 || linkCount(fields.message) > 2) return "drop"; // link spam
    if (fields.name && fields.name.length > 80) return "drop";

    var now = Date.now();
    var log = readLog();
    var fp = fingerprint(fields);
    if (log.some(function (e) { return e.fp === fp && now - e.t < WINDOW_MS; })) return "drop"; // same lead again

    var callUs = " Please try again shortly or call us at " + PHONE_DISPLAY + ".";
    var last = log.length ? log[log.length - 1].t : 0;
    if (now - last < COOLDOWN_MS) throw userError("You just sent a request." + callUs);
    var recent = log.filter(function (e) { return now - e.t < WINDOW_MS; }).length;
    if (recent >= WINDOW_MAX || log.length >= DAY_MAX) {
      throw userError("We've already received several requests from you. Our team will be in touch soon." + callUs);
    }
    return "send";
  }

  function record(data) {
    var log = readLog();
    log.push({ t: Date.now(), fp: fingerprint(normalizeFields(data)) });
    writeLog(log.slice(-20));
  }

  function send(data, subject) {
    var verdict;
    try {
      if (inFlight) return Promise.reject(userError("Your request is already being sent."));
      verdict = guard(data || {});
    } catch (err) {
      return Promise.reject(err);
    }
    if (verdict === "drop") return Promise.resolve({ ok: true, via: "filtered" });

    inFlight = true;
    return sendToPpc(data, subject || "Website form")
      .then(function (ppc) {
        record(data);
        return sendEmail(data, subject).then(function () {
          return ppc;
        });
      })
      .then(
        function (res) {
          inFlight = false;
          return res;
        },
        function (err) {
          inFlight = false;
          throw err;
        }
      );
  }

  window.InkBridgeMail = {
    send: send,
    to: MAIL_TO,
    sendToPpc: sendToPpc,
    normalizeFields: normalizeFields,
    phone: PHONE_DISPLAY,
  };

  // Mark AJAX-handled forms so ppc-leads.js does not double-post them
  function isOurForm(form) {
    return !!form.querySelector('[name="fullName"], [name="name"]');
  }
  function markAjaxForms() {
    document.querySelectorAll("form").forEach(function (form) {
      if (isOurForm(form)) form.setAttribute("data-ppc-ignore", "");
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markAjaxForms);
  } else {
    markAjaxForms();
  }
  setTimeout(markAjaxForms, 1500);
  // Hydration can re-render a form without the marker, so mark again on submit.
  // This capture listener is registered before tawk.js injects ppc-leads.js,
  // so it runs first and the tracker skips the form.
  document.addEventListener(
    "submit",
    function (e) {
      var form = e.target;
      if (form && form.tagName === "FORM" && isOurForm(form)) form.setAttribute("data-ppc-ignore", "");
    },
    true
  );

  function jsonResponse(body, status) {
    return new Response(JSON.stringify(body), {
      status: status,
      headers: { "Content-Type": "application/json" },
    });
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var path = url.replace(location.origin, "").split("?")[0];
    if (!/^\/api\/contact\/?$/.test(path)) return rawFetch(input, init);

    var body = {};
    try {
      body = JSON.parse((init && init.body) || "{}");
    } catch (e) {}

    body.source_page = document.title;
    body.page_url = location.href.split("#")[0];
    body.submitted_at = new Date().toISOString();

    return send(body, "Contact form — " + (body.fullName || body.name || "Website visitor"))
      .then(function () {
        if (window.dataLayer) window.dataLayer.push({ event: "contact_form_submit", service: body.service });
        return jsonResponse({ ok: true }, 200);
      })
      .catch(function (err) {
        var msg =
          (err && (err.userMessage || err.message)) ||
          "Message could not be sent right now. Please call " + PHONE_DISPLAY + ".";
        if (!(err && err.userMessage) && !/please call/i.test(msg) && !/valid email|valid phone|email or phone/i.test(msg)) {
          msg = "Message could not be sent right now. Please call " + PHONE_DISPLAY + ".";
        }
        return jsonResponse({ error: msg }, 502);
      });
  };
})();
