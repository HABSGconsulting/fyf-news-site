/* A picture of the chosen day, drawn from the data already on the page. Each mark opens the existing briefing. */
(function () {
  "use strict";
  var host = document.getElementById("deskVisual");
  if (!host) return;
  var policy = host.dataset.desk === "policy";
  var hi = document.documentElement.lang.indexOf("hi") === 0;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = [];
  try { items = JSON.parse(document.getElementById(policy ? "fyfPolicyData" : "fyfNewsData").textContent || "[]"); } catch (e) {}
  if (!items.length) { host.remove(); return; }
  var t = function (en, h) { return hi ? h : en; };
  var esc = function (s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var title = function (it) { return policy ? it.title : (hi && it.titleHi) || it.titleEn; };
  var mood = function (it) { var s = String(it.sentiment).toLowerCase(); return s === "positive" || s === "negative" ? s : "neutral"; };
  var moodName = { positive: t("Positive", "सकारात्मक"), negative: t("Negative", "नकारात्मक"), neutral: t("Neutral", "तटस्थ") };

  // Where a decision stands, read from its type.
  var stages = [
    { name: t("Being discussed", "चर्चा में"), types: ["consultation", "draft notification", "proposal", "report"] },
    { name: t("Decided", "निर्णय हुआ"), types: ["approval", "agreement", "announcement", "framework", "policy", "scheme"] },
    { name: t("Being put into effect", "लागू हो रहा"), types: [] }
  ];
  var stageOf = function (it) {
    var d = String(it.decisionType).toLowerCase();
    return stages[0].types.indexOf(d) > -1 ? 0 : stages[1].types.indexOf(d) > -1 ? 1 : 2;
  };

  var day = items[0].day, list = [], marks = [], at = 0;
  var newsPicture = function () {
    var pos = list.map(function (it, i) {
      var score = Math.max(1, Math.min(10, Number(it.score) || 1));
      // Spread across the width; stories of equal impact are nudged so they do not sit on each other.
      return '<button type="button" class="dv-dot ' + mood(it) + '" data-i="' + i + '" data-open-id="' + esc(it.id) + '"' +
        ' style="left:' + ((i + 0.5) / list.length * 100) + "%;bottom:" + ((score - 1) / 9 * 84 + (i % 3) * 3) + "%;--s:" + (12 + score * 2.4) + 'px"' +
        ' aria-label="' + esc(title(it)) + ", " + t("impact", "प्रभाव") + " " + score + '/10"></button>';
    }).join("");
    var count = { positive: 0, neutral: 0, negative: 0 };
    list.forEach(function (it) { count[mood(it)]++; });
    var bar = Object.keys(count).map(function (k) {
      return count[k] ? '<span class="' + k + '" style="flex:' + count[k] + '">' + moodName[k] + " " + count[k] + "</span>" : "";
    }).join("");
    return '<div class="dv-chart"><span class="dv-y">' + t("Impact", "प्रभाव") + '</span><div class="dv-plot">' + pos + "</div></div>" +
      '<div class="dv-mood" aria-label="' + t("Tone of the day", "दिन का रुख") + '">' + bar + "</div>";
  };
  var policyPicture = function () {
    return '<div class="dv-board">' + stages.map(function (stage, s) {
      var tiles = list.map(function (it, i) {
        if (stageOf(it) !== s) return "";
        return '<button type="button" class="dv-stamp" data-i="' + i + '" data-open-id="' + esc(it.id) + '" aria-label="' + esc(it.decisionType + ": " + it.title) + '"><b>' +
          esc(it.decisionType) + "</b><small>" + esc(String(it.ministry).replace(/^Ministry of /, "")) + "</small></button>";
      });
      var n = tiles.filter(Boolean).length;
      return '<section class="dv-col dv-col-' + s + '"><h3>' + stage.name + " <em>" + n + "</em></h3><div>" + tiles.join("") + "</div></section>";
    }).join("") + "</div>";
  };

  var spot = function (i) {
    if (!marks.length) return;
    at = (i + marks.length) % marks.length;
    marks.forEach(function (m, n) { m.classList.toggle("on", n === at); });
    var it = list[Number(marks[at].dataset.i)];
    var card = host.querySelector(".dv-now");
    card.dataset.openId = it.id;
    card.innerHTML = "<span>" + esc(policy ? it.decisionType + " · " + it.ministry : it.category + " · " + moodName[mood(it)] + " · " + it.score + "/10") +
      "</span><strong>" + esc(title(it)) + "</strong><em>" + t("Read the briefing →", "ब्रीफ़िंग पढ़ें →") + "</em>";
  };

  var draw = function () {
    list = items.filter(function (it) {
      return it.day === day && (!policy || (it.audience || "family") === (window.fyfAudience || "family"));
    }).slice(0, 40);
    host.querySelector(".dv-when").textContent = list.length ? list[0].dayFull + " · " + list.length + " " + t(policy ? "decisions" : "stories", policy ? "निर्णय" : "ख़बरें") : "";
    host.querySelector(".dv-picture").innerHTML = policy ? policyPicture() : newsPicture();
    marks = [].slice.call(host.querySelectorAll("[data-i]"));
    spot(0);
  };

  host.innerHTML = '<header><h2>' + (policy ? t("Where each decision stands", "हर निर्णय कहाँ पहुँचा है") : t("The day at a glance", "दिन एक नज़र में")) +
    '</h2><p class="dv-when"></p></header><div class="dv-picture"></div><button type="button" class="dv-now"></button><p class="dv-note">' +
    (policy ? t("Grouped by the type of decision. Tap a stamp to read it.", "निर्णय के प्रकार के अनुसार। पढ़ने के लिए किसी मुहर पर टैप करें।")
      : t("Each dot is a story: higher means a higher impact rating. Tap one to read it.", "हर बिंदु एक ख़बर है: जितना ऊपर, उतनी अधिक प्रभाव रेटिंग। पढ़ने के लिए टैप करें।")) + "</p>";
  draw();

  // The calendar above changes the picture too, and so does the policy page's Families / Institutions switch.
  document.addEventListener("fyf-audience", function () { draw(); });
  document.querySelectorAll(".nd-cal-sheet").forEach(function (b) {
    b.addEventListener("click", function () {
      day = b.getAttribute("data-cal-day") || b.getAttribute("data-pcal-day") || day;
      draw();
    });
  });
  host.addEventListener("pointerover", function (e) {
    var m = e.target.closest("[data-i]");
    if (m) spot(marks.indexOf(m));
  });
  host.addEventListener("focusin", function (e) {
    var m = e.target.closest("[data-i]");
    if (m) spot(marks.indexOf(m));
  });

  if (!still) {
    var hover = false, stopped = false, seen = true;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dv-pause";
    var label = function () { btn.textContent = stopped ? "▶ " + t("Play", "चलाएँ") : "❚❚ " + t("Pause", "रोकें"); };
    btn.addEventListener("click", function () { stopped = !stopped; label(); });
    label();
    host.appendChild(btn);
    host.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    host.addEventListener("pointerleave", function () { hover = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(host);
    setInterval(function () { if (!hover && !stopped && seen && !document.hidden && !host.querySelector(":focus-visible")) spot(at + 1); }, 4000);
  }
})();
