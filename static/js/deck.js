/* The Deck: one colourful screen per topic at the top of the news desk, with a notebook margin.
   Drawn from the data already on the page. Opening a story uses the desk's own [data-open-id]
   handler. Instagram pictures are offered only to a signed-in distributor. */
(function () {
  "use strict";
  var host = document.getElementById("brief");
  var all = [];
  try { all = JSON.parse(document.getElementById("fyfNewsData").textContent || "[]"); } catch (e) {}
  if (!host || !all.length) return;

  var hi = document.documentElement.lang.indexOf("hi") === 0;
  var t = function (en, h) { return hi ? h : en; };
  var pick = function (it, k) { return (hi && it[k + "Hi"]) || it[k + "En"] || ""; };
  var esc = function (s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var HOME = "fundyourfreedom.in", SITE = "news.fundyourfreedom.in";
  var WHO = t("Akhilesh Gururani · AMFI-registered Mutual Fund Distributor · ARN-76668",
              "अखिलेश गुरुरानी · AMFI-पंजीकृत म्यूचुअल फंड वितरक · ARN-76668");

  // In screen order. An older story joins the first topic whose words its headline carries.
  var TOPICS = [
    { key: "loans", c: "#8A2E2A", name: t("Loans and credit", "ऋण और साख"), re: /\b(loans?|emi|credit|cibil|borrow\w*|lenders?)\b/ },
    { key: "save", c: "#0F5E58", name: t("Savings and rates", "बचत और ब्याज दरें"), re: /\b(fds?|deposits?|savings|interest rates?|small savings|ppf|repo)\b/ },
    { key: "tax", c: "#5A3E86", name: t("Tax and pension", "कर और पेंशन"), re: /\b(tax\w*|itr|tds|tcs|gst|pension\w*|pay commission|epf\w*|nps|gratuity|retire\w*)\b/ },
    { key: "ipo", c: "#7A2F4B", name: t("IPOs", "आईपीओ"), re: /\b(ipos?|listing|price band|allotment)\b/ },
    { key: "policy", c: "#3D3A7C", name: t("RBI and Government", "आरबीआई और सरकार"), re: /\b(rbi|sebi|finance minister|government|govt|cabinet|ministry|budget|parliament)\b/ },
    { key: "invest", c: "#24466E", name: t("Investing", "निवेश"), re: /\b(funds?|sip|ipo|shares?|stocks?|etf|nifty|sensex|sebi|buyback|nfo|gold|bonds?|invest\w*)\b/ },
    { key: "rules", c: "#8A4B0F", name: t("Rules and safety", "नियम और सुरक्षा"), re: /./ }
  ];
  var ORDER = TOPICS.map(function (_, i) { return i; });
  function topicOf(it) {
    // The writer names the topic; older stories are placed by the words in the headline
    var keys = TOPICS.map(function (x) { return x.key; });
    var named = keys.indexOf({ savings: "save", investing: "invest" }[it.topic] || it.topic);
    if (named > -1) return named;
    var s = String(it.titleEn).toLowerCase();
    var n = ORDER.filter(function (i) { return TOPICS[i].re.test(s); })[0];
    return n === undefined ? TOPICS.length - 1 : n;
  }

  function figureOf(it) {
    var given = (hi ? it.figsHi : it.figsEn) || [];
    if (!given.length) given = it.figsEn || [];
    if (given.length) return given[0];
    var m = (it.titleEn + ". " + it.whatEn).match(/(₹\s?\d[\d,.]*(\s?(lakh crore|crore|lakh))?|\d+(\.\d+)?%|\d[\d,.]*\s?(crore|lakh)|\d+-day)/i);
    return m ? { value: m[0].replace(/[.,]$/, ""), label: "" } : null;
  }
  // words too common in money headlines to show that two stories are one event
  var COMMON = " the and for your you new how what with from are now may can will this that has have into over under check know get its their more about after when who why to of on in at by up as is be it an or need today online rule update government share market stock investor crore lakh guide detail key launch announce interest rate fd day sebi rbi ";
  var words = function (s) {
    var list = (String(s).toLowerCase().match(/[a-z]{2,}|\d+/g) || []).map(function (w) { return w.length > 4 && w.slice(-1) === "s" ? w.slice(0, -1) : w; });
    return list.filter(function (w, i) { return COMMON.indexOf(" " + w + " ") < 0 && list.indexOf(w) === i; });
  };
  var numbers = function (list) { return list.filter(function (w) { return /^\d+$/.test(w); }); };
  function sameStory(a, b) {
    var x = words(a.titleEn), y = words(b.titleEn);
    var n = numbers(x), m = numbers(y);
    if (n.length && m.length && !n.some(function (w) { return m.indexOf(w) > -1; })) return false;
    var shared = x.filter(function (w) { return y.indexOf(w) > -1; }).length;
    return shared >= 3 && shared >= Math.min(x.length, y.length) * 0.4;
  }
  function weight(it) {
    return (Number(it.score) || 0) + (it.behavioralRisk === "high" ? 0.8 : 0) + (/immediate/i.test(it.horizon) ? 0.5 : 0) + (figureOf(it) ? 0.3 : 0);
  }

  var days = [];
  all.forEach(function (it) { if (days.indexOf(it.day) < 0) days.push(it.day); });
  days.sort().reverse();
  var latest = days[0];
  var dayName = function (d) { return new Date(d + "T00:00:00").toLocaleDateString(hi ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" }).normalize("NFD").replace(/([\u0915\u0916\u0917\u091c\u092b\u092f])\u093c/g, "$1").normalize("NFC"); };
  var from = function (it) {
    if (it.day === latest) return "";
    return Math.round((new Date(latest) - new Date(it.day)) / 864e5) === 1 ? t("Yesterday", "बीते दिन") : dayName(it.day);
  };

  // Each topic takes its latest day with news (within three days), so early mornings are still full
  var recent = [];
  all.filter(function (it) { return days.indexOf(it.day) < 3; })
    .sort(function (a, b) { return b.ts - a.ts; })     // a newer report of the same event replaces the older
    .forEach(function (it) { if (!recent.some(function (o) { return sameStory(o, it); })) recent.push(it); });
  recent.sort(function (a, b) { return b.day.localeCompare(a.day) || weight(b) - weight(a) || b.ts - a.ts; });
  var deck = TOPICS.map(function (topic, i) {
    var mine = recent.filter(function (it) { return topicOf(it) === i; });
    var day = mine.length && mine[0].day;
    // every story of that day, topped up to five from the days before when the topic is still quiet
    var stories = mine.filter(function (it, n) { return it.day === day || n < 5; });
    // line: the order still to come; a story that has been shown goes to the bottom of it
    return { topic: topic, stories: stories, at: 0, line: stories.map(function (_, n) { return n; }).slice(1), seen: {} };
  }).filter(function (d) { return d.stories.length; });
  if (!deck.length) return;

  var mfd = false;

  function slide(d, i) {
    var it = d.stories[d.at], fig = figureOf(it), act = pick(it, "do"), when = from(it);
    var others = d.line.map(function (n) { return [d.stories[n], n]; });
    var next = deck[i + 1];
    return '<div class="tp-page">' +
      '<article class="tp-story">' +
        '<p class="tp-topic">' + esc(d.topic.name) + (when ? " <i>· " + esc(when) + "</i>" : "") + "</p>" +
        (fig ? '<div class="tp-figure"><b>' + esc(fig.value) + "</b>" + (fig.label ? "<p>" + esc(fig.label) + "</p>" : "") + "</div>" : "") +
        "<h2>" + esc(pick(it, "title")) + "</h2>" +
        '<p class="tp-crux">' + esc(pick(it, "happened") || pick(it, "what")) + "</p>" +
        (act ? '<div class="tp-move"><b>' + t("Your move", "आपका कदम") + "</b><p>" + esc(act) + "</p></div>" : "") +
        '<button type="button" class="tp-open" data-open-id="' + esc(it.id) + '">' + t("Read the full story", "पूरी बात पढ़ें") + " →</button>" +
      "</article>" +
      '<aside class="tp-margin">' +
        '<p class="tp-count">' + esc(dayName(it.day)) + " · " + (i + 1) + " / " + deck.length + "</p>" +
        (others.length ? '<div class="tp-also"><h3>' + t("Next in this topic", "इसी विषय में आगे") + " (" + d.stories.length + ")</h3>" +
          '<div class="tp-line">' + others.map(function (p) {
            return '<button type="button" data-tp-pick="' + i + "-" + p[1] + '"' + (d.seen[p[1]] ? ' class="seen"' : "") + ">" +
              (d.seen[p[1]] ? "✓ " : "") + esc(pick(p[0], "title")) + "</button>";
          }).join("") + "</div></div>" : "") +
        '<div class="tp-tools">' +
          (mfd ? '<button type="button" class="tp-share" data-tp-pic="' + i + '">' + t("Instagram picture", "Instagram तस्वीर") + " ↗</button>" : "") +
          '<button type="button" data-tp-link="' + i + '">' + t("Send link", "लिंक भेजें") + " ↗</button></div>" +
        '<button type="button" class="tp-next" data-tp-go="' + (i + 1) + '">' + (next ? t("Next: ", "आगे: ") + esc(next.topic.name) : t("Finish", "समाप्त")) + " ↓</button>" +
      "</aside></div>" +
      '<footer class="tp-sign"><a href="https://' + HOME + '/"><b>' + HOME + "</b></a><span>" + esc(WHO) + " · " + esc(dayName(it.day)) + "</span></footer>";
  }

  // The topic bar stays just under the site header, where that header stays put
  function clear() {
    var head = document.querySelector("header");
    var stuck = head && /sticky|fixed/.test(getComputedStyle(head).position);
    host.style.setProperty("--tp-top", (stuck ? head.offsetHeight : 0) + "px");
  }
  window.addEventListener("resize", clear);
  // The header grows once the sign-in button and fonts arrive
  if (window.ResizeObserver && document.querySelector("header")) new ResizeObserver(clear).observe(document.querySelector("header"));

  function draw() {
    clear();
    host.className = "tp";
    host.hidden = false;
    host.innerHTML =
      '<nav class="tp-tabs">' + deck.map(function (d, i) {
        return '<button type="button" data-tp-go="' + i + '" aria-label="' + esc(d.topic.name) + '" style="--c:' + d.topic.c + '"><i></i><span>' + esc(d.topic.name) + "</span></button>";
      }).join("") + '<button type="button" class="tp-pause" data-tp-pause>' + pauseLabel() + "</button></nav>" +
      deck.map(function (d, i) { return '<section class="tp-slide" style="--c:' + d.topic.c + '">' + slide(d, i) + "</section>"; }).join("") +
      '<section class="tp-slide tp-end"><div><b>✓</b><h2>' + t("You’re done for today.", "आज के लिए बस इतना।") + "</h2>" +
        '<a href="https://' + HOME + '/">' + t("Visit " + HOME, HOME + " पर जाएँ") + " →</a></div></section>";
    if ("IntersectionObserver" in window) {
      var tabs = host.querySelectorAll(".tp-tabs button[data-tp-go]");
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var n = Array.prototype.indexOf.call(host.querySelectorAll(".tp-slide"), e.target);
          visible = n;
          wait();
          tabs.forEach(function (b, i) { b.classList.toggle("on", i === Math.min(n, tabs.length - 1)); });
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      host.querySelectorAll(".tp-slide").forEach(function (s) { seen.observe(s); });
    }
  }
  /* ---- the cycle: the screen in view moves to its next story, the one shown settles at the bottom ---- */
  var EVERY = 12000;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused = still, hovering = false, visible = -1, timer = 0;
  try { if (localStorage.getItem("fyf_deck_pause") === "1") paused = true; } catch (e) {}
  var pauseLabel = function () { return paused ? "▶ " + t("Play", "चलाएँ") : "❚❚ " + t("Pause", "रोकें"); };
  function turn(i, n) {
    var d = deck[i];
    d.seen[d.at] = true;
    d.line = d.line.filter(function (x) { return x !== n; });
    d.line.push(d.at);
    d.at = n;
    if (d.line.every(function (x) { return d.seen[x]; })) d.seen = {};   // a new round
    var section = host.querySelectorAll(".tp-slide")[i];
    section.style.minHeight = section.offsetHeight + "px";           // never let the page jump
    section.innerHTML = slide(d, i);
    section.classList.remove("tp-turn"); void section.offsetWidth; section.classList.add("tp-turn");
  }
  function wait() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var d = deck[visible], drawer = document.getElementById("ndBriefDrawer");
      var busy = paused || hovering || document.hidden || (drawer && !drawer.hidden) || (dialog && dialog.open) || host.contains(document.activeElement);
      if (d && d.line.length && !busy) turn(visible, d.line[0]);
      wait();
    }, EVERY);
  }
  host.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse") hovering = !!e.target.closest(".tp-story, .tp-margin"); });
  host.addEventListener("pointerleave", function () { hovering = false; });
  host.addEventListener("touchstart", wait, { passive: true });     // a touch gives the reader a fresh wait
  window.addEventListener("scroll", wait, { passive: true });

  var go = function (n) { var s = host.querySelectorAll(".tp-slide")[n]; if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); };

  /* ---- Instagram pictures (distributor only) ---- */
  var SIZES = { story: 1920, post: 1350, set: 1350 };
  var shown = { i: 0, size: "story", urls: [], files: [] };
  var dialog;

  function qrLib() {
    if (window.qrcode) return Promise.resolve();
    return new Promise(function (done) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
      s.onload = s.onerror = done;
      document.head.appendChild(s);
    });
  }

  function picture(i, size) {
    var d = deck[i], it = d.stories[d.at], fig = figureOf(it), W = 1080, H = SIZES[size], M = 80, tall = size === "story";
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var words_ = document.createElement("canvas"); words_.width = W; words_.height = H * 2;
    var g = words_.getContext("2d"), y = 0;
    var SERIF = '"Source Serif 4","Noto Serif Devanagari",Georgia,serif', SANS = '"Source Sans 3","Noto Sans Devanagari",sans-serif';
    var write = function (text, font, lead, colour, x, width) {
      x = x === undefined ? M : x; width = width || W - 2 * M;
      g.font = font; g.fillStyle = colour || "#fff";
      var line = "";
      String(text).split(" ").forEach(function (word) {
        if (line && g.measureText(line + " " + word).width > width) { g.fillText(line, x, y); y += lead; line = word; }
        else line = line ? line + " " + word : word;
      });
      g.fillText(line, x, y); y += lead;
    };
    return qrLib().then(function () { return document.fonts.ready; }).then(function () {
      g.textBaseline = "top";
      write(d.topic.name + (size === "set" ? "  ·  " + (i + 1) + " / " + deck.length : ""), "600 36px " + SANS, 50, "#FFD58A"); y += tall ? 40 : 14;
      if (fig) {
        write(fig.value, "400 " + (tall ? 200 : 140) + "px " + SERIF, tall ? 220 : 156);
        if (fig.label) write(fig.label, "400 " + (tall ? 46 : 40) + "px " + SERIF, tall ? 62 : 54, "#ffffffdd");
        y += tall ? 56 : 28;
      }
      write(pick(it, "title"), "600 " + (tall ? 82 : 58) + "px " + SERIF, tall ? 104 : 74); y += tall ? 30 : 18;
      write(pick(it, "happened") || pick(it, "what"), "400 " + (tall ? 50 : 38) + "px " + SANS, tall ? 74 : 54); y += tall ? 56 : 24;
      if (pick(it, "do")) {
        g.fillStyle = "#ffffff55"; g.fillRect(M, y, W - 2 * M, 2); y += tall ? 36 : 22;
        write(t("Your move", "आपका कदम"), "400 40px " + SERIF, 56, "#FFD58A");
        write(pick(it, "do"), "600 " + (tall ? 50 : 38) + "px " + SANS, tall ? 72 : 52);
      }
      // the words, shrunk if need be, above a signature strip with a code to the home page
      var under = tall ? 170 : 0, band = 250, top = H - band - under, head = tall ? 200 : 50, space = top - head - 40, used = y, fit = Math.min(1, space / used);
      g = c.getContext("2d"); g.textBaseline = "top";
      g.fillStyle = d.topic.c; g.fillRect(0, 0, W, H);
      g.drawImage(words_, 0, 0, W, used, (W - W * fit) / 2, head + (space - used * fit) / 2, W * fit, used * fit);
      g.fillStyle = "#FBFAF6"; g.fillRect(0, top, W, band + under);
      var box = 180;
      if (window.qrcode) {
        var qr = window.qrcode(0, "M"); qr.addData("https://" + HOME + "/"); qr.make();
        var n = qr.getModuleCount(), cell = Math.floor(box / n), x0 = W - M - cell * n, y0 = top + (band - cell * n) / 2;
        g.fillStyle = "#14231F";
        for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (qr.isDark(r, k)) g.fillRect(x0 + k * cell, y0 + r * cell, cell, cell);
      }
      var room = W - 2 * M - box - 40;
      y = top + 34;
      write(HOME, "600 46px " + SERIF, 60, "#14231F", M, room);
      write(WHO, "400 27px " + SANS, 37, "#33403B", M, room); y += 6;
      write(dayName(it.day) + " · " + t("For information only, not investment advice", "केवल जानकारी के लिए, निवेश सलाह नहीं"), "400 23px " + SANS, 30, "#5C6762", M, room);
      return new Promise(function (done) {
        c.toBlob(function (blob) { done(new File([blob], "fyf-" + size + "-" + (i + 1) + ".png", { type: "image/png" })); }, "image/png");
      });
    });
  }

  function caption() {
    var lines = shown.size === "set" ? deck.map(function (d, n) { return (n + 1) + ". " + pick(d.stories[d.at], "title"); })
      : [pick(deck[shown.i].stories[deck[shown.i].at], "title")];
    return lines.join("\n") + "\n\n" + t("Read it at ", "पूरा पढ़ें: ") + SITE + "\n" + t("Plan your money: ", "अपने धन की योजना: ") + HOME + "\n" + WHO + "\n" +
      t("For information only, not investment advice.", "केवल जानकारी के लिए, निवेश सलाह नहीं।");
  }

  function preview(i, size) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "tp-shot";
      dialog.setAttribute("aria-label", t("Share as picture", "तस्वीर के रूप में भेजें"));
      dialog.innerHTML = '<div class="tp-pics"></div><div class="tp-acts"></div>';
      document.body.appendChild(dialog);
      dialog.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.size) preview(shown.i, b.dataset.size);
        else if (b.hasAttribute("data-send")) navigator.share({ files: shown.files }).catch(function () {});
        else if (b.hasAttribute("data-save")) shown.urls.forEach(function (u, n) { var a = document.createElement("a"); a.href = u; a.download = shown.files[n].name; a.click(); });
        else if (b.hasAttribute("data-copy")) navigator.clipboard.writeText(caption()).then(function () { b.textContent = t("Copied", "कॉपी हो गया"); });
        else dialog.close();
      });
    }
    var list = size === "set" ? deck.map(function (_, n) { return n; }) : [i];
    Promise.all(list.map(function (n) { return picture(n, size); })).then(function (files) {
      shown.urls.forEach(function (u) { URL.revokeObjectURL(u); });
      shown = { i: i, size: size, files: files, urls: files.map(function (f) { return URL.createObjectURL(f); }) };
      var pics = dialog.querySelector(".tp-pics");
      pics.className = "tp-pics " + size;
      pics.innerHTML = shown.urls.map(function (u, n) { return '<img src="' + u + '" alt="' + t("Picture", "तस्वीर") + " " + (n + 1) + '">'; }).join("");
      var tab = function (key, label) { return '<button type="button" data-size="' + key + '" class="' + (size === key ? "on" : "") + '">' + label + "</button>"; };
      dialog.querySelector(".tp-acts").innerHTML =
        tab("story", t("Story 9:16", "स्टोरी 9:16")) + tab("post", t("Post 4:5", "पोस्ट 4:5")) + tab("set", t("All topics", "सभी विषय")) +
        (navigator.canShare && navigator.canShare({ files: files }) ? '<button type="button" class="go" data-send>' + t("Share", "साझा करें") + "</button>" : "") +
        '<button type="button" class="go" data-save>' + t("Save", "सहेजें") + '</button><button type="button" data-copy>' + t("Copy caption", "कैप्शन कॉपी करें") +
        "</button><button type=\"button\">" + t("Close", "बंद करें") + "</button>";
      if (!dialog.open) dialog.showModal();
    });
  }

  function sendLink(i, button) {
    var d = deck[i], it = d.stories[d.at], url = it.permalink, title = pick(it, "title");
    if (navigator.share) return navigator.share({ title: title, text: title, url: url }).catch(function () {});
    navigator.clipboard.writeText(title + " " + url).then(function () { button.textContent = t("Link copied", "लिंक कॉपी हो गया"); });
  }

  host.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-tp-pause")) {
      paused = !paused;
      try { localStorage.setItem("fyf_deck_pause", paused ? "1" : "0"); } catch (x) {}
      b.textContent = pauseLabel();
      b.blur();
      wait();
    } else if (b.dataset.tpGo !== undefined) go(Number(b.dataset.tpGo));
    else if (b.dataset.tpPick) {
      var p = b.dataset.tpPick.split("-").map(Number);
      turn(p[0], p[1]);
      b.blur();
      go(p[0]);
      wait();
    } else if (b.dataset.tpPic !== undefined) preview(Number(b.dataset.tpPic), "story");
    else if (b.dataset.tpLink !== undefined) sendLink(Number(b.dataset.tpLink), b);
  });

  draw();
  // The same check the distributor view uses. On this computer only, ?mfd shows the tools for trying out.
  var local = ["127.0.0.1", "localhost"].indexOf(location.hostname) > -1;
  var allow = function () { mfd = true; draw(); };
  if (local && /[?&]mfd\b/.test(location.search)) allow();
  else fetch("/api/desk", { credentials: "same-origin" }).then(function (r) { if (r.ok) allow(); }).catch(function () {});
})();
