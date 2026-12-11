(function () {
  var HERO_COVERS = [
    "/images/8as027bx/production/b0a58a9c1f4b15a397831dae434cccd7b393ff4d-538x720.jpg",
    "/images/8as027bx/production/363d00c2c9007dd9a27441d5fb3f59a763a5a1b7-538x720.jpg",
    "/images/8as027bx/production/b54855ff46eed351bd45e3cdf9f294088f5bce3a-538x720.jpg",
    "/images/8as027bx/production/07b0ac50a72aa70e794f6bec53bfd0db9ab5700e-538x720.jpg",
    "/images/8as027bx/production/f7534b8a4bd53f445b0daaed01d6a7241420e621-538x720.jpg",
  ];

  function toLocalCover(src) {
    try {
      if (!src) return "";
      var raw = src;
      if (raw.indexOf("/_next/image") !== -1) {
        var u = new URL(raw, location.origin);
        raw = decodeURIComponent(u.searchParams.get("url") || "");
      }
      raw = raw.split("?")[0];
      var m = raw.match(/\/(?:images\/)?8as027bx\/production\/([a-f0-9]+-\d+x\d+\.(?:jpe?g|png|webp))/i);
      if (m) return "/images/8as027bx/production/" + m[1];
      m = raw.match(/([a-f0-9]{20,}-\d+x\d+\.(?:jpe?g|png|webp))/i);
      if (m && /8as027bx|production|sanity|_next\/image/i.test(src)) {
        return "/images/8as027bx/production/" + m[1];
      }
      if (raw.charAt(0) === "/") return raw;
      return src;
    } catch (e) {
      return src || "";
    }
  }

  function isHomePage() {
    var p = (location.pathname || "/").replace(/\\/g, "/");
    if (p.length > 1) p = p.replace(/\/+$/, "");
    return p === "" || p === "/" || p === "/index.html";
  }

  function clearHeroBooksEverywhere() {
    document.querySelectorAll("[data-ink-hero-books]").forEach(function (el) {
      el.remove();
    });
    document.querySelectorAll(".ink-hero-split").forEach(function (el) {
      el.classList.remove("ink-hero-split");
    });
    document.querySelectorAll("main > section[data-ink-hero-books]").forEach(function (el) {
      delete el.dataset.inkHeroBooks;
    });
  }

  function hideFunkyHero3D() {
    // Hide 3D/canvas books on every page banner — never leave them showing
    document.querySelectorAll("main section canvas, main canvas").forEach(function (el) {
      el.style.setProperty("display", "none", "important");
      el.setAttribute("aria-hidden", "true");
      var wrap =
        el.closest('[class*="inset-y-10"]') ||
        el.closest('[class*="absolute"][class*="right"]') ||
        el.parentElement;
      if (wrap && wrap.tagName !== "SECTION" && wrap.tagName !== "MAIN") {
        wrap.style.setProperty("display", "none", "important");
      }
    });
    document.querySelectorAll('[class*="inset-y-10"][class*="right-10"]').forEach(function (el) {
      el.style.setProperty("display", "none", "important");
      el.setAttribute("aria-hidden", "true");
    });
  }

  function collectHeroCovers() {
    var covers = HERO_COVERS.slice();
    var section = findPortfolioSection();
    if (section) {
      var seen = {};
      covers.forEach(function (c) {
        seen[c] = 1;
      });
      Array.prototype.slice.call(section.querySelectorAll("img")).forEach(function (img) {
        var src = toLocalCover(img.getAttribute("src") || img.currentSrc || img.src || "");
        if (!src || src.indexOf("/images/8as027bx/production/") === -1) return;
        if (seen[src]) return;
        seen[src] = 1;
        covers.push(src);
      });
    }
    return covers.slice(0, 3);
  }

  function replaceHeroBooks() {
    // Books belong ONLY on the homepage hero
    if (!isHomePage()) {
      clearHeroBooksEverywhere();
      return;
    }

    var hero = document.querySelector("main > section");
    if (!hero) return;

    var container = hero.querySelector(".container");
    if (!container) return;

    // rebuild if an older stage exists or is in the wrong place
    var old = hero.querySelector("[data-ink-hero-books]");
    if (old) {
      var inContainer = container.contains(old);
      var count = old.querySelectorAll(".ink-hero-book").length;
      if (!inContainer || count !== 3) {
        old.remove();
        delete hero.dataset.inkHeroBooks;
      }
    }
    if (hero.querySelector("[data-ink-hero-books]")) return;

    hideFunkyHero3D();

    var covers = collectHeroCovers();
    if (covers.length < 3) return;

    var stage = document.createElement("div");
    stage.setAttribute("data-ink-hero-books", "1");
    stage.className = "ink-hero-books";
    stage.setAttribute("aria-hidden", "true");

    var shelf = document.createElement("div");
    shelf.className = "ink-hero-books__shelf";

    var poses = ["is-left", "is-front", "is-right"];

    covers.forEach(function (src, i) {
      var card = document.createElement("figure");
      card.className = "ink-hero-book " + poses[i];
      var img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.loading = "eager";
      img.decoding = "async";
      card.appendChild(img);
      shelf.appendChild(card);
    });

    stage.appendChild(shelf);
    container.appendChild(stage);
    container.classList.add("ink-hero-split");
    hero.dataset.inkHeroBooks = "1";
  }

  // Keyed by the CMS alt text (lowercase)
  var PORTFOLIO_BOOKS = {
    "build law love": { title: "Build Law Love", author: "Joy Baillargeon" },
    "the five little cars": { title: "The Five Little Cars", author: "Mary-Arden Brennan" },
    "shoot par in 30 days!": { title: "Shoot Par in 30 Days!", author: "Brian J. Hoopsick" },
    "rescued from darkness": { title: "Rescued from Darkness", author: "Marcus Hall" },
    "european climate plan": { title: "European Climate Plan", author: "Jonas Cornelius Beer" },
    "my wings carried me": { title: "My Wings Carried Me", author: "Penny Mullen-Schweitzer" },
    behave: { title: "Behave", author: "Brett White" },
    "rory ruckus": { title: "Rory Ruckus", author: "Rich Cavagnaro" },
  };

  // "Books We've Proudly Worked On" (inner pages), "Our Proud, Books We Have Worked On" (home),
  // "Books We Are Proud to Have Supported" (book-editing)
  var PORTFOLIO_HEADING = /Proud.*(Worked|Supported)/i;

  function findPortfolioSection() {
    var heading = Array.prototype.slice.call(document.querySelectorAll("h2")).find(function (h) {
      return PORTFOLIO_HEADING.test(h.textContent || "");
    });
    if (heading) {
      // "Book We've Proudly Worked On" -> "Books We've Proudly Worked On"
      var walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        var node = walker.currentNode;
        if (!node.nodeValue.trim()) continue;
        node.nodeValue = node.nodeValue.replace(/^(\s*)Book(\s|$)/, "$1Books$2");
        break;
      }
    }
    return heading ? heading.closest("section") : null;
  }

  function cleanPortfolio() {
    var section = findPortfolioSection();
    if (!section) return;

    var existing = section.querySelector('[data-ink-portfolio-grid="1"]');
    if (existing) {
      existing.querySelectorAll("img").forEach(function (img) {
        var local = toLocalCover(img.getAttribute("src") || img.src || "");
        if (local && local !== img.getAttribute("src")) img.src = local;
      });
      section.dataset.inkGrid = "1";
      return;
    }
    if (section.dataset.inkGrid === "1") return;

    var imgs = Array.prototype.slice.call(section.querySelectorAll("img")).filter(function (img) {
      var src = img.getAttribute("src") || img.currentSrc || "";
      var alt = img.alt || "";
      return (
        /8as027bx|production|object-cover|_next\/image|sanity\.io/i.test(src + " " + (img.className || "")) ||
        (alt.length > 2 && !/logo|icon/i.test(alt))
      );
    });
    if (imgs.length < 3) return;

    var data = [];
    var seen = {};
    imgs.forEach(function (img) {
      var src = toLocalCover(img.getAttribute("src") || img.currentSrc || img.src || "");
      if (!src || src.indexOf("/images/8as027bx/production/") === -1) return;
      if (seen[src]) return;
      seen[src] = 1;
      data.push({ src: src, alt: img.alt || "Book cover", title: (img.alt || "Book").trim() });
    });
    if (data.length < 3) return;

    Array.prototype.slice.call(section.children).forEach(function (child) {
      if (child.querySelector && child.querySelectorAll("img").length >= 3) {
        child.style.setProperty("display", "none", "important");
        child.setAttribute("aria-hidden", "true");
      }
    });
    section.querySelectorAll('[class*="cursor-grab"], [style*="perspective"], button[aria-label*="slide"]').forEach(function (el) {
      if (el.matches('button[aria-label*="slide"]')) {
        var row = el.parentElement;
        if (row && row !== section) row.style.setProperty("display", "none", "important");
        el.style.setProperty("display", "none", "important");
      } else if (el.parentElement && el.parentElement !== section) {
        el.parentElement.style.setProperty("display", "none", "important");
      }
    });
    section.querySelectorAll('button[aria-label*="slide"]').forEach(function (btn) {
      var row = btn.parentElement;
      if (row) {
        row.style.setProperty("display", "none", "important");
        row.setAttribute("aria-hidden", "true");
      }
      btn.style.setProperty("display", "none", "important");
    });

    var grid = document.createElement("div");
    grid.setAttribute("data-ink-portfolio-grid", "1");
    grid.className = "ink-portfolio-grid";

    data.slice(0, 8).forEach(function (d) {
      var info = PORTFOLIO_BOOKS[d.title.toLowerCase()] || { title: d.title, author: "" };
      var card = document.createElement("figure");
      card.className = "ink-portfolio-card";
      var cover = document.createElement("div");
      cover.className = "ink-portfolio-cover";
      var image = document.createElement("img");
      image.src = d.src;
      image.alt = info.title + " book cover";
      image.loading = "lazy";
      image.decoding = "async";
      cover.appendChild(image);
      var cap = document.createElement("figcaption");
      var title = document.createElement("strong");
      title.textContent = info.title;
      cap.appendChild(title);
      if (info.author) {
        var author = document.createElement("span");
        author.textContent = info.author;
        cap.appendChild(author);
      }
      card.appendChild(cover);
      card.appendChild(cap);
      grid.appendChild(card);
    });

    var heading = Array.prototype.slice.call(section.querySelectorAll("h2")).find(function (h) {
      return PORTFOLIO_HEADING.test(h.textContent || "");
    });
    var headerBlock = heading ? heading.parentElement : null;
    while (headerBlock && headerBlock.parentElement !== section) headerBlock = headerBlock.parentElement;
    if (headerBlock && headerBlock.parentElement === section) {
      section.insertBefore(grid, headerBlock.nextSibling);
    } else {
      section.appendChild(grid);
    }

    section.dataset.inkGrid = "1";
  }

  function revealStuckMotion(root) {
    var scope = root || document;
    scope.querySelectorAll("h1, h2, h3, p, span, a, li, div").forEach(function (el) {
      var inline = el.getAttribute("style") || "";
      if (!/opacity\s*:\s*0|translateY\(|translate3d\([^)]*40|scale\(0/i.test(inline)) return;
      var cs = window.getComputedStyle(el);
      var fs = parseFloat(cs.fontSize) || 0;
      if (fs > 90) return;
      el.style.setProperty("opacity", "1", "important");
      el.style.setProperty("transform", "none", "important");
      el.style.setProperty("visibility", "visible", "important");
    });
  }

  var BLOG_LOCAL_COVERS = {
    "future-of-digital-publishing": "/assets/img/9acb33a23a1a.jpg",
    "how-to-build-marketing-campaign": "/assets/img/94beff685b98.jpg",
    "self-publishing-vs-traditional": "/assets/img/d6be54d489da.jpg",
    "editing-masterclass": "/assets/img/editing-masterclass.jpg",
  };

  function fixNextImages() {
    document.querySelectorAll("img").forEach(function (img) {
      var src = img.getAttribute("src") || img.currentSrc || "";
      var srcset = img.getAttribute("srcset") || "";
      var changed = false;

      // Map blog covers back to local files when possible
      var near = ((img.closest("a") && img.closest("a").getAttribute("href")) || "") + " " + (img.alt || "");
      Object.keys(BLOG_LOCAL_COVERS).forEach(function (slug) {
        var words = slug.split("-").slice(0, 2).join(" ");
        if (near.indexOf(slug) !== -1 || near.toLowerCase().indexOf(words) !== -1 || /editing masterclass/i.test(near)) {
          if (slug === "editing-masterclass" && !/editing/i.test(near)) return;
          if (/_next\/image|unsplash\.com/i.test(src) || !img.naturalWidth) {
            img.src = BLOG_LOCAL_COVERS[slug];
            changed = true;
          }
        }
      });

      src = img.getAttribute("src") || "";
      if (src.indexOf("/_next/image") !== -1) {
        var local = toLocalCover(src);
        if (local && local.indexOf("/images/8as027bx/") === 0) {
          img.src = local;
          changed = true;
        } else {
          try {
            var u = new URL(src, location.origin);
            var raw = decodeURIComponent(u.searchParams.get("url") || "");
            if (raw) {
              img.src = raw;
              changed = true;
            }
          } catch (e) {}
        }
      }

      if (srcset.indexOf("/_next/image") !== -1 || /unsplash\.com|cdn\.sanity\.io/i.test(srcset)) {
        img.removeAttribute("srcset");
        changed = true;
      }

      if (changed) {
        img.style.opacity = "1";
        img.style.visibility = "visible";
      }
    });
  }

  function fixBlogCards() {
    // Reveal blog listing cards stuck on entrance animations
    document.querySelectorAll("article, a[href*='/blogs/'], main section img").forEach(function (el) {
      var inline = el.getAttribute("style") || "";
      var cs = window.getComputedStyle(el);
      if (parseFloat(cs.opacity) < 0.2 || /opacity\s*:\s*0|translateY\(/i.test(inline)) {
        el.style.setProperty("opacity", "1", "important");
        el.style.setProperty("transform", "none", "important");
        el.style.setProperty("visibility", "visible", "important");
      }
    });

    // Walk parents of blog images and force-show
    document.querySelectorAll("main img").forEach(function (img) {
      var p = img.parentElement;
      for (var i = 0; i < 5 && p; i++) {
        var st = window.getComputedStyle(p);
        if (parseFloat(st.opacity) < 0.3) {
          p.style.setProperty("opacity", "1", "important");
          p.style.setProperty("transform", "none", "important");
          p.style.setProperty("visibility", "visible", "important");
        }
        p = p.parentElement;
      }
    });
  }

  function fixOverview() {
    revealStuckMotion(document);
    document.querySelectorAll("section").forEach(function (sec) {
      sec.querySelectorAll("*").forEach(function (el) {
        if (el.children && el.children.length > 4) return;
        var st = window.getComputedStyle(el);
        var op = parseFloat(st.opacity);
        if (!(op < 0.5)) return;
        var t = (el.textContent || "").trim();
        if (!t || t.length > 80) return;
        if (/%|24\/7|Rights|Royalty|Support|Authors|Trust|Partner|Ownership|Distribution|Published|Satisfaction|Experience|Worldwide|Hidden|Specialists/i.test(t)) {
          el.style.setProperty("opacity", "1", "important");
          el.style.setProperty("transform", "none", "important");
        }
      });
    });
  }

  function fixDropCap() {
    document.querySelectorAll("span.float-left").forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) return;
      var full = (parent.textContent || "").replace(/\s+/g, " ").trim();
      if (!/^E\s*nk Bridge/i.test(full) && el.textContent !== "E") return;
      if (/^E\s*nk Bridge/i.test(full) || (el.textContent === "E" && /nk Bridge/i.test(full))) {
        el.textContent = "I";
      }
    });
  }

  function isServiceDetailPage() {
    var p = (location.pathname || "/").replace(/\\/g, "/").replace(/\/+$/, "");
    return /\/(services|ghostwriting|book-editing|book-formatting|proofreading|author-website|book-cover-design|book-illustration|book-publishing)(\/index\.html)?$/i.test(
      p
    );
  }

  function serviceSlug() {
    var p = (location.pathname || "/").replace(/\\/g, "/").replace(/\/+$/, "");
    var m = p.match(
      /\/(services|ghostwriting|book-editing|book-formatting|proofreading|author-website|book-cover-design|book-illustration|book-publishing)(?:\/index\.html)?$/i
    );
    return m ? m[1].toLowerCase() : "";
  }

  function isProcessSectionText(text) {
    if (!text) return false;
    // Header-only process blocks (empty steps) still show "The Process" + How We…
    if (/The Process/i.test(text) && /How (We |Our )/i.test(text)) return true;
    if (/The Process/i.test(text) && /From Manuscript/i.test(text)) return true;
    if (/Phase\s*0?\s*1/i.test(text) && /The Process/i.test(text)) return true;
    if (/How Our .{0,80}Services Work/i.test(text) && text.length < 1200) return true;
    return false;
  }

  function hideProcessTimeline() {
    if (!isServiceDetailPage()) return;
    document.querySelectorAll("main section").forEach(function (sec) {
      var text = (sec.textContent || "").replace(/\s+/g, " ").trim();
      var markedWhy = sec.getAttribute("data-ink-seo-why") === "1";
      // If React restored Process content into a Why-marked slot, treat as process again
      var looksLikeWhy = markedWhy && (!!sec.querySelector(".ink-why-row") || /Why Choose|Talk to an (expert|editor)/i.test(text));
      var isProcess = isProcessSectionText(text) && !looksLikeWhy;

      if (!isProcess) {
        if (sec.getAttribute("data-ink-process-hidden") === "1" && !markedWhy) {
          sec.style.removeProperty("display");
          sec.removeAttribute("data-ink-process-hidden");
          sec.removeAttribute("aria-hidden");
        }
        return;
      }

      sec.style.setProperty("display", "none", "important");
      sec.setAttribute("data-ink-process-hidden", "1");
      sec.setAttribute("aria-hidden", "true");
      sec.removeAttribute("data-ink-seo-why");
      sec.removeAttribute("data-ink-seo-injected");
    });
  }

  function findWhyInsertPoint() {
    var main = document.querySelector("main main") || document.querySelector("main");
    if (!main) return null;

    // Prefer right after the hidden process section
    var hidden = main.querySelector("section[data-ink-process-hidden='1']");
    if (hidden && hidden.nextSibling) return hidden.nextElementSibling || hidden.nextSibling;
    if (hidden) return hidden.nextElementSibling;

    var sections = main.querySelectorAll(":scope > section, :scope > main > section, section");
    var i;
    for (i = 0; i < sections.length; i++) {
      var t = (sections[i].textContent || "").replace(/\s+/g, " ");
      if (/Our Work|Proudly Worked|Books We Have Worked|Book We've Proudly/i.test(t)) {
        return sections[i];
      }
    }
    for (i = 0; i < sections.length; i++) {
      var t2 = (sections[i].textContent || "").replace(/\s+/g, " ");
      if (/Why Authors Love|Got Questions|Start Your Book/i.test(t2)) return sections[i];
    }
    return null;
  }

  var whyCache = {};
  var whyFetchInFlight = {};

  function insertWhyNode(html) {
    if (!html) return;
    if (document.querySelector("[data-ink-seo-why='1']:not([data-ink-process-hidden])")) return;

    var wrap = document.createElement("div");
    wrap.innerHTML = html.trim();
    var node = wrap.firstElementChild;
    if (!node) return;
    node.setAttribute("data-ink-seo-injected", "1");

    // Fill the React-owned process slot in place so hydration cannot orphan/remove a sibling
    var slot =
      document.querySelector("main section[data-ink-process-hidden='1']") ||
      document.querySelector("main section.bg-primary-950");
    if (slot) {
      var slotText = (slot.textContent || "").replace(/\s+/g, " ");
      var isProcessSlot =
        /The Process/i.test(slotText) ||
        /Phase\s*0?\s*1/i.test(slotText) ||
        /How Our .+ Services Work/i.test(slotText) ||
        /How We (Transform|Turn|Give|Build|Create|Bring|From Manuscript)/i.test(slotText) ||
        slot.getAttribute("data-ink-process-hidden") === "1";
      if (isProcessSlot) {
        slot.className = node.className;
        slot.style.removeProperty("display");
        slot.removeAttribute("aria-hidden");
        slot.removeAttribute("data-ink-process-hidden");
        slot.setAttribute("data-ink-seo-why", "1");
        slot.setAttribute("data-ink-seo-injected", "1");
        slot.innerHTML = node.innerHTML;
        return;
      }
    }

    var anchor = findWhyInsertPoint();
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(node, anchor);
      return;
    }
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(node, footer);
      return;
    }
  }

  function ensureWhySection() {
    if (!isServiceDetailPage()) return;
    var existing = document.querySelector("[data-ink-seo-why='1']");
    if (existing) {
      var existingText = (existing.textContent || "").replace(/\s+/g, " ");
      // Broken slot: process header came back — clear and re-inject
      if (isProcessSectionText(existingText) && !existing.querySelector(".ink-why-row") && !/Talk to an (expert|editor)/i.test(existingText)) {
        existing.removeAttribute("data-ink-seo-why");
        existing.removeAttribute("data-ink-seo-injected");
      } else {
        return;
      }
    }

    var slug = serviceSlug();
    if (!slug) return;

    if (whyCache[slug]) {
      insertWhyNode(whyCache[slug]);
      return;
    }
    if (whyFetchInFlight[slug]) return;
    whyFetchInFlight[slug] = true;

    fetch("/assets/brand/seo-why/" + slug + ".html?v=pro27", { credentials: "same-origin" })
      .then(function (r) {
        if (!r.ok) throw new Error("why fetch failed");
        return r.text();
      })
      .then(function (html) {
        whyCache[slug] = html;
        whyFetchInFlight[slug] = false;
        insertWhyNode(html);
      })
      .catch(function () {
        whyFetchInFlight[slug] = false;
      });
  }

  var whyInjectScheduled = false;
  function scheduleWhyEnsure() {
    if (whyInjectScheduled) return;
    whyInjectScheduled = true;
    setTimeout(function () {
      whyInjectScheduled = false;
      hideProcessTimeline();
      ensureWhySection();
    }, 80);
  }

  function run() {
    hideFunkyHero3D();
    fixNextImages();
    fixBlogCards();
    fixDropCap();
    hideProcessTimeline();
    ensureWhySection();
    if (isHomePage()) {
      replaceHeroBooks();
    } else {
      clearHeroBooksEverywhere();
    }
    cleanPortfolio();
    fixOverview();
  }

  run();
  document.addEventListener("DOMContentLoaded", run);
  window.addEventListener("load", run);
  [200, 600, 1200, 2200, 4000].forEach(function (t) {
    setTimeout(run, t);
  });
  new MutationObserver(function () {
    hideFunkyHero3D();
    fixNextImages();
    fixDropCap();
    scheduleWhyEnsure();
    if (isHomePage()) replaceHeroBooks();
    else clearHeroBooksEverywhere();
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
