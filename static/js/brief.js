/* "Five things that need your attention": the top of the news desk.
   Drawn from the data already on the page; no library. Opening a story uses the desk's own
   [data-open-id] handler, and choosing a reader type presses the desk's own lens button. */
(function () {
  "use strict";
  var host = document.getElementById("brief");
  var all = [];
  try { all = JSON.parse(document.getElementById("fyfNewsData").textContent || "[]"); } catch (e) {}
  if (!host || !all.length) return;

  var hi = document.documentElement.lang.indexOf("hi") === 0;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var read = {};
  try { read = JSON.parse(host.getAttribute("data-read") || "{}") || {}; } catch (e) {}
  var t = function (en, h) { return hi ? h : en; };
  var pick = function (it, k) { return (hi && it[k + "Hi"]) || it[k + "En"] || ""; };
  var esc = function (s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

  var ICONS = {
    ALL: "M4 6h16M4 12h16M4 18h16",
    salaried_taxpayer: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
    fixed_income_investor: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
    retail_borrower: "M4 11l8-7 8 7v9H4zM10 20v-5h4v5",
    mutual_fund_investor: "M4 19V5M4 19h16M7 15l4-5 3 3 5-7",
    long_term_investor: "M12 21V10M12 10c-6 0-7-4-7-7 6 0 7 4 7 7zM12 13c5 0 7-3 7-6-5 0-7 3-7 6",
    active_trader: "M7 4v16M7 8h0M5 8h4v7H5zM17 3v18M15 6h4v9h-4z",
    business_owner: "M4 9h16l-1-5H5zM5 9v11h14V9M10 20v-6h4v6",
    new_investor: "M12 4v16M4 12h16"
  };
  var NAMES = {
    ALL: t("Everyone", "सभी"), salaried_taxpayer: t("Taxpayer", "करदाता"), fixed_income_investor: t("Saver", "बचतकर्ता"),
    retail_borrower: t("Borrower", "उधारकर्ता"), mutual_fund_investor: t("Fund investor", "फंड निवेशक"),
    long_term_investor: t("Long-term", "दीर्घकालिक"), active_trader: t("Trader", "ट्रेडर"),
    business_owner: t("Business", "व्यवसाय"), new_investor: t("New investor", "नए निवेशक")
  };

  var day = all[0].day, lens = "ALL", at = 0, list = [], seen = {}, offscreen = false, hovering = false;
  var page = 0, pages = [], pace = "medium", light = true;
  var PACES = { medium: t("Pace: medium", "गति: मध्यम"), calm: t("Pace: calm", "गति: धीमी"), off: t("Pace: off", "गति: बंद") };
  var keep = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  try {
    var p0 = localStorage.getItem("fyf_brief_pace");
    if (PACES[p0]) pace = p0;
    light = localStorage.getItem("fyf_brief_theme") !== "dark";
  } catch (e) {}
  try { var saved = localStorage.getItem("fyf_news_lens"); if (saved && NAMES[saved]) lens = saved; } catch (e) {}

  function figureOf(it) {
    var given = (hi ? it.figsHi : it.figsEn) || [];
    if (!given.length) given = it.figsEn || [];
    if (given.length) return given[0];
    // Older stories: lift a figure that is already written in the published headline or summary.
    var m = (it.titleEn + ". " + it.whatEn).match(/(₹\s?\d[\d,.]*(\s?(lakh crore|crore|lakh))?|\d+(\.\d+)?%|\d[\d,.]*\s?(crore|lakh)|\d+-day)/i);
    return m ? { value: m[0].replace(/[.,]$/, ""), label: "" } : null;
  }
  var COMMON = " the and for your you new how what with from are now may can will this that has have into over under check know get its their more about after when who why ";
  var words = function (s) {
    return (String(s).toLowerCase().match(/[a-z]{3,}|[\u0900-\u097f]{3,}/g) || []).filter(function (w) { return COMMON.indexOf(" " + w + " ") < 0; });
  };
  // A retelling shares most of the shorter headline, not just a few words
  function sameStory(a, b) {
    var x = words(a.titleEn), y = words(b.titleEn);
    var shared = x.filter(function (w) { return y.indexOf(w) > -1; }).length;
    return shared >= 3 && shared >= Math.min(x.length, y.length) * 0.6;
  }
  function weight(it) {
    return (Number(it.score) || 0) + (it.behavioralRisk === "high" ? 0.8 : 0) + (/immediate/i.test(it.horizon) ? 0.5 : 0) + (figureOf(it) ? 0.3 : 0);
  }
  function choose() {
    var pool = all.filter(function (it) { return it.day === day; }).sort(function (a, b) { return weight(b) - weight(a) || b.ts - a.ts; });
    if (lens !== "ALL") pool = pool.filter(function (it) { return it.persona === lens; })
      .concat(pool.filter(function (it) { return it.persona !== lens; }));
    // Leave out retellings of a story already placed
    var queue = [];
    pool.forEach(function (it) { if (!queue.some(function (o) { return sameStory(o, it); })) queue.push(it); });
    var out = [];
    while (queue.length) {
      var five = [], cats = {};
      queue.forEach(function (it) { // variety first
        if (five.length < 5 && (cats[it.category] || 0) < 2) { cats[it.category] = (cats[it.category] || 0) + 1; five.push(it); }
      });
      queue.forEach(function (it) { if (five.length < 5 && five.indexOf(it) < 0) five.push(it); });
      queue = queue.filter(function (it) { return five.indexOf(it) < 0; });
      out.push(five);
    }
    return out;
  }

  function chips() {
    var today = all.filter(function (it) { return it.day === day; });
    return Object.keys(NAMES).map(function (k) {
      var n = k === "ALL" ? today.length : today.filter(function (it) { return it.persona === k; }).length;
      if (!n && k !== lens) return "";
      return '<button type="button" class="br-chip' + (k === lens ? " is-on" : "") + '" data-who="' + k + '" aria-pressed="' + (k === lens) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[k] + '"/></svg><span>' + NAMES[k] + "</span><b>" + n + "</b></button>";
    }).join("");
  }

  function build() {
    pages = choose(); at = 0; seen = {};
    page = Math.min(page, Math.max(0, pages.length - 1));
    list = pages[page] || [];
    var first = pages.slice(0, page).reduce(function (n, g) { return n + g.length; }, 0);
    if (!list.length) { host.hidden = true; return; }
    host.hidden = false;
    var kept = all.filter(function (it) { return it.day === day; }).length;
    var wordCount = list.reduce(function (n, it) { return n + (pick(it, "title") + " " + (pick(it, "happened") || pick(it, "what"))).split(/\s+/).length; }, 0);
    var mins = Math.max(1, Math.round(wordCount / 180));
    var funnel = read[day] > kept
      ? t("We read <b>" + read[day] + "</b> headlines. <b>" + kept + "</b> were worth your time.", "हमने <b>" + read[day] + "</b> सुर्खियाँ पढ़ीं। <b>" + kept + "</b> आपके काम की निकलीं।")
      : t("<b>" + kept + "</b> stories made the cut.", "<b>" + kept + "</b> ख़बरें चुनी गईं।");
    host.innerHTML =
      '<div class="br-wrap fyf-wrap">' +
        '<p class="br-funnel">' + funnel + " <span>" + esc(list[0].dayFull) + "</span></p>" +
        '<div class="br-top"><button type="button" class="br-theme">' + (light ? "☾ " + t("Dark", "गहरा") : "☀ " + t("Light", "हल्का")) + "</button></div>" +
        '<h2 class="br-head">' + (page
          ? t("The next " + list.length + " worth knowing", "अगली " + list.length + " ज़रूरी बातें")
          : t(list.length + " things that need your attention", "आपके ध्यान के लिए " + list.length + " बातें")) +
          ' <span class="br-time">' + t("about " + mins + " min", "लगभग " + mins + " मिनट") + "</span></h2>" +
        '<div class="br-rings" role="tablist">' + list.map(function (it, i) {
          return '<button type="button" role="tab" class="br-ring" data-i="' + i + '" aria-label="' + (i + 1) + ". " + esc(pick(it, "title")) + '">' +
            '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="br-arc" cx="22" cy="22" r="19"/></svg><b>' + (first + i + 1) + "</b></button>";
        }).join("") +
          '<button type="button" class="br-pace">' + PACES[pace] + "</button></div>" +
        '<div class="br-grid"><article class="br-card" tabindex="0" role="button"></article>' +
          '<ol class="br-queue">' + list.map(function (it, i) {
            return '<li><button type="button" data-i="' + i + '"><em>' + (first + i + 1) + "</em><span>" + esc(pick(it, "title")) + "</span></button></li>";
          }).join("") + "</ol></div>" +
        '<div class="br-nav">' +
          (page ? '<button type="button" class="br-prev">← ' + t("Previous 5", "पिछली 5") + "</button>" : "") +
          (pages.length > 1 ? '<button type="button" class="br-next">' + (page < pages.length - 1
            ? t("Next " + pages[page + 1].length, "अगली " + pages[page + 1].length) + " →"
            : "↺ " + t("Back to the top 5", "पहली 5 पर लौटें")) + "</button>" : "") +
        "</div>" +
        '<p class="br-done" aria-live="polite"></p>' +
        '<div class="br-who"><span>' + t("Show me what matters to a", "मेरे लिए क्या ज़रूरी है") + '</span><div class="br-chips">' + chips() + "</div></div>" +
      "</div>";
    show(0, 1);
    sync();
  }

  function show(i, direction) {
    at = (i + list.length) % list.length;
    seen[at] = true;
    var it = list[at], fig = figureOf(it), card = host.querySelector(".br-card");
    var tone = String(it.sentiment).toLowerCase();
    var mine = lens !== "ALL" && it.persona === lens;
    var who = mine ? t("Picked for you", "आपके लिए चुनी") : (it.personaLabel || t("Everyone", "सभी"));
    var act = pick(it, "do");
    card.className = "br-card br-card--" + (tone === "positive" || tone === "negative" ? tone : "neutral");
    card.style.setProperty("--from", direction < 0 ? "-28px" : "28px");
    card.setAttribute("data-open-id", it.id);
    card.innerHTML =
      '<span class="br-num" aria-hidden="true">' + (pages.slice(0, page).reduce(function (n, g) { return n + g.length; }, 0) + at + 1) + "</span>" +
      '<span class="br-for">' + esc(who) + "</span>" +
      (fig ? '<p class="br-fig"><b>' + esc(fig.value) + "</b>" + (fig.label ? "<span>" + esc(fig.label) + "</span>" : "") + "</p>" : "") +
      "<h3>" + esc(pick(it, "title")) + "</h3>" +
      '<p class="br-crux">' + esc(pick(it, "happened") || pick(it, "what")) + "</p>" +
      (act ? '<p class="br-act"><b>' + t("Your move", "आपका कदम") + "</b> " + esc(act) + "</p>" : "") +
      '<span class="br-open">' + t("Get the full picture", "पूरी बात पढ़ें") + " →</span>";
    host.querySelectorAll(".br-ring").forEach(function (b, n) {
      b.classList.remove("is-on");
      b.classList.toggle("is-seen", !!seen[n] && n !== at);
      b.setAttribute("aria-selected", n === at);
    });
    var ring = host.querySelectorAll(".br-ring")[at];
    void ring.offsetWidth; // restart the countdown
    ring.classList.add("is-on");
    host.querySelectorAll(".br-queue button").forEach(function (b, n) { b.classList.toggle("is-on", n === at); });
    if (Object.keys(seen).length === list.length) {
      host.querySelector(".br-done").innerHTML = "✓ " + (page ? t("Done with these " + list.length + ".", "ये " + list.length + " पूरी हुईं।")
        : t("You’re up to date. That was today’s essential " + list.length + ".", "आप अपडेट हैं। आज की ज़रूरी " + list.length + " बातें पूरी हुईं।"));
    }
  }

  // The countdown waits while the reader is looking elsewhere or reading something.
  function sync() {
    var drawer = document.getElementById("ndBriefDrawer");
    host.classList.toggle("is-paused", offscreen || hovering || (drawer && !drawer.hidden));
    host.classList.toggle("is-still", still || pace === "off");
    host.classList.toggle("is-light", light);
    host.style.setProperty("--beat", pace === "calm" ? "14s" : "8s");
  }

  host.addEventListener("animationend", function (e) {
    if (e.animationName === "br-count") show(at + 1, 1);
  });
  host.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-i")) show(Number(b.getAttribute("data-i")), 1);
    else if (b.classList.contains("br-pace")) {
      pace = pace === "medium" ? "calm" : pace === "calm" ? "off" : "medium";
      keep("fyf_brief_pace", pace);
      b.textContent = PACES[pace];
      sync();
    } else if (b.classList.contains("br-theme")) {
      light = !light;
      keep("fyf_brief_theme", light ? "light" : "dark");
      b.textContent = light ? "☾ " + t("Dark", "गहरा") : "☀ " + t("Light", "हल्का");
      sync();
    } else if (b.classList.contains("br-next") || b.classList.contains("br-prev")) {
      page = b.classList.contains("br-prev") ? page - 1 : (page + 1) % pages.length;
      build();
      host.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    } else if (b.hasAttribute("data-who")) {
      var key = b.getAttribute("data-who");
      var target = document.querySelector('#ndLensBar [data-lens="' + key + '"]');
      if (target) target.click();
      lens = key;
      page = 0;
      build();
    }
  });
  var startX = null, swiped = false;
  host.addEventListener("pointerdown", function (e) { startX = e.target.closest(".br-card") ? e.clientX : null; swiped = false; });
  host.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) <= 40) return;
    swiped = true;
    // Swiping past the fifth story moves on to the next five
    if (dx < 0 && at === list.length - 1 && page < pages.length - 1) { page++; build(); }
    else show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  // A swipe must not also open the story
  host.addEventListener("click", function (e) { if (swiped) { e.stopPropagation(); swiped = false; } }, true);
  // Only a real mouse holds the countdown; a finger tap must not leave it stuck.
  host.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var h = !!e.target.closest(".br-card");
    if (h !== hovering) { hovering = h; sync(); }
  });
  host.addEventListener("pointerleave", function () { hovering = false; sync(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { offscreen = !e[0].isIntersecting; sync(); }, { threshold: 0.3 }).observe(host);
  var drawer = document.getElementById("ndBriefDrawer");
  if (drawer) new MutationObserver(sync).observe(drawer, { attributes: true, attributeFilter: ["hidden"] });
  document.querySelectorAll("[data-cal-day]").forEach(function (b) {
    b.addEventListener("click", function () { day = b.getAttribute("data-cal-day"); page = 0; build(); });
  });

  build();
})();
