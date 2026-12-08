(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var THEME_KEY = "sa-theme";
  var theme = { mode: "dark", accent: "hsl(255,78%,62%)" };

  try {
    theme = Object.assign(theme, JSON.parse(localStorage.getItem(THEME_KEY) || "{}"));
  } catch (e) {}

  var themeMeta = document.getElementById("themeColor");

  function resolvedMode(mode) {
    if (mode === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return mode === "light" ? "light" : "dark";
  }

  function applyTheme() {
    var mode = resolvedMode(theme.mode);
    root.setAttribute("data-theme", mode);
    var parts = String(theme.accent).match(/(\d+)/g);
    if (parts && parts.length >= 3) {
      root.style.setProperty("--accent-h", parts[0]);
      root.style.setProperty("--accent-s", parts[1] + "%");
      root.style.setProperty("--accent-l", parts[2] + "%");
    }
    if (themeMeta) themeMeta.setAttribute("content", mode === "dark" ? "#08070e" : "#f4f2f8");
    document.querySelectorAll(".mode-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-mode") === theme.mode);
    });
    document.querySelectorAll(".accent-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-accent") === theme.accent);
    });
    var icon = document.querySelector("#themeOpen .icon");
    if (icon) {
      icon.classList.remove("icon-moon", "icon-sun");
      icon.classList.add(mode === "dark" ? "icon-moon" : "icon-sun");
    }
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
  }

  applyTheme();

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
    if (theme.mode === "system") applyTheme();
  });

  function setOpen(panel, backdrop, open) {
    panel.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    panel.hidden = !open;
    backdrop.hidden = !open;
  }

  var themePanel = document.getElementById("themePanel");
  var themeBackdrop = document.getElementById("themeBackdrop");
  document.getElementById("themeOpen").addEventListener("click", function () {
    setOpen(themePanel, themeBackdrop, true);
  });
  document.getElementById("themeClose").addEventListener("click", function () {
    setOpen(themePanel, themeBackdrop, false);
  });
  themeBackdrop.addEventListener("click", function () {
    setOpen(themePanel, themeBackdrop, false);
  });
  document.querySelectorAll(".mode-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      theme.mode = btn.getAttribute("data-mode");
      applyTheme();
    });
  });
  document.querySelectorAll(".accent-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      theme.accent = btn.getAttribute("data-accent");
      applyTheme();
    });
  });

  var menu = document.getElementById("mobileMenu");
  var burger = document.getElementById("burger");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.hidden = !open;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  }
  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  document.getElementById("menuClose").addEventListener("click", function () { setMenu(false); });
  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    setMenu(false);
    setOpen(themePanel, themeBackdrop, false);
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var marquee = document.querySelector(".marquee");
  var track = document.querySelector(".marquee-track");
  if (marquee && track && !reduceMotion) {
    var base = track.innerHTML;
    var guard = 0;
    while (track.scrollWidth < window.innerWidth && guard < 8) {
      track.insertAdjacentHTML("beforeend", base);
      guard += 1;
    }
    track.insertAdjacentHTML("beforeend", track.innerHTML);
    marquee.classList.add("is-ready");
  }
  var typed = document.getElementById("typedText");
  var phrases = [".NET Backend Engineer", "ASP.NET Core and SQL Server", "Software Engineer"];
  if (typed && !reduceMotion) {
    var phraseIndex = 0;
    var charIndex = phrases[0].length;
    var deleting = false;
    function typeLoop() {
      var phrase = phrases[phraseIndex];
      if (!deleting) {
        charIndex += 1;
        if (charIndex >= phrase.length) {
          charIndex = phrase.length;
          typed.textContent = phrase;
          deleting = true;
          window.setTimeout(typeLoop, 1600);
          return;
        }
        typed.textContent = phrase.slice(0, charIndex);
      } else {
        charIndex -= 1;
        typed.textContent = phrase.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(typeLoop, 280);
          return;
        }
      }
      window.setTimeout(typeLoop, deleting ? 28 : 48);
    }
    window.setTimeout(typeLoop, 1400);
  } else if (typed) {
    var caret = typed.nextElementSibling;
    if (caret) caret.hidden = true;
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var siblings = entry.target.parentElement
          ? entry.target.parentElement.querySelectorAll(":scope > .reveal")
          : [];
        var index = Array.prototype.indexOf.call(siblings, entry.target);
        if (index > 0) entry.target.style.transitionDelay = Math.min(index, 5) * 80 + "ms";
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".skill-tab"));
  function showTab(tab) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", selected ? "true" : "false");
      item.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) {
        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      }
    });
  }
  tabs.forEach(function (tab, index) {
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.addEventListener("click", function () { showTab(tab); });
    tab.addEventListener("keydown", function (event) {
      var next = index;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      tabs[next].focus();
      showTab(tabs[next]);
    });
  });

  var cards = Array.prototype.slice.call(document.querySelectorAll("#projectGrid .card"));
  var search = document.getElementById("projectSearch");
  var empty = document.getElementById("projectEmpty");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filters button"));
  var activeFilter = "all";

  function applyProjectFilter() {
    var query = search.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var kind = card.getAttribute("data-kind") || "";
      var tags = card.getAttribute("data-tags") || "";
      var text = card.textContent.toLowerCase();
      var filterOk = activeFilter === "all" || kind === activeFilter || tags.split(" ").indexOf(activeFilter) !== -1;
      var searchOk = !query || text.indexOf(query) !== -1;
      var show = filterOk && searchOk;
      card.hidden = !show;
      if (show) visible += 1;
    });
    empty.classList.toggle("is-visible", visible === 0);
  }

  search.addEventListener("input", applyProjectFilter);
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.getAttribute("data-filter");
      filterButtons.forEach(function (item) {
        var on = item === button;
        item.classList.toggle("is-active", on);
        item.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyProjectFilter();
    });
  });

  var sections = ["hero", "skills", "experience", "projects", "contact"];
  var mobileLinks = Array.prototype.slice.call(document.querySelectorAll(".mobile-nav a"));
  var desktopLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));

  function setCurrent(id) {
    mobileLinks.forEach(function (link) {
      var on = link.getAttribute("data-section") === id;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    desktopLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  setCurrent("hero");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 });
    sections.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  var topNav = document.getElementById("topNav");
  var backTop = document.getElementById("backTop");
  function onScroll() {
    topNav.classList.toggle("is-scrolled", window.scrollY > 12);
    backTop.classList.toggle("is-visible", window.scrollY > 600);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  document.getElementById("copyEmail").addEventListener("click", function () {
    var email = "snawaza243@gmail.com";
    var state = document.getElementById("copyState");
    function done() {
      state.textContent = "Copied";
      window.setTimeout(function () { state.textContent = "Copy"; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(function () {
        window.prompt("Copy this email address:", email);
      });
    } else {
      window.prompt("Copy this email address:", email);
    }
  });

  var form = document.getElementById("contactForm");
  var feedback = document.getElementById("formFeedback");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("name");
    var email = document.getElementById("email");
    var subject = document.getElementById("subject");
    var message = document.getElementById("message");
    var nameOk = name.value.trim().length > 0;
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    var messageOk = message.value.trim().length > 0;
    document.getElementById("fieldName").classList.toggle("is-invalid", !nameOk);
    document.getElementById("fieldEmail").classList.toggle("is-invalid", !emailOk);
    document.getElementById("fieldMessage").classList.toggle("is-invalid", !messageOk);
    if (!nameOk || !emailOk || !messageOk) {
      feedback.textContent = "Check the highlighted fields.";
      return;
    }
    var subjectText = subject.value.trim() || "Portfolio inquiry";
    var body = "Name: " + name.value.trim() + "\nEmail: " + email.value.trim() + "\n\n" + message.value.trim();
    feedback.textContent = "Opening your email app. If nothing opens, write to snawaza243@gmail.com.";
    window.location.href = "mailto:snawaza243@gmail.com?subject=" + encodeURIComponent(subjectText) + "&body=" + encodeURIComponent(body);
  });
})();
