/* The opened story: numbers first, then what happened, what to remember, why it matters.
   Used by both desks. Older posts lack the newer fields and simply skip those parts. */
window.FYFStory = (function () {
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function figures(list) {
    if (!list || !list.length) return "";
    return '<div class="st-figs">' + list.map(function (f) {
      return '<div class="st-fig"><b>' + esc(f.value) + '</b><span>' + esc(f.label) + '</span></div>';
    }).join("") + '</div>';
  }
  function section(title, body, cls) {
    return body ? '<section class="st-sec ' + (cls || "") + '"><h3>' + esc(title) + '</h3>' + body + '</section>' : "";
  }
  function para(text) { return text ? "<p>" + esc(text) + "</p>" : ""; }
  function points(list) {
    return list && list.length
      ? '<ul class="st-points">' + list.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>"
      : "";
  }

  function news(d, hi) {
    var t = hi
      ? { happened: "क्या हुआ", changes: "क्या बदलता है", points: "ध्यान रखें", why: "आपके लिए मायने", who: "किस पर लागू", act: "आप क्या कर सकते हैं" }
      : { happened: "What happened", changes: "What changes", points: "Keep in mind", why: "Why it matters to you", who: "Who it applies to", act: "What you can do" };
    return '<div class="st">' +
      figures(d.figures) +
      section(t.happened, para(d.happened), "st-lead") +
      section(t.changes, para(d.what), d.happened ? "" : "st-lead") +
      section(t.points, points(d.points)) +
      section(t.why, para(d.why), "st-why") +
      '<div class="st-two">' + section(t.who, para(d.who)) + section(t.act, para(d.act), "st-act") + "</div>" +
      "</div>";
  }

  function policy(d, hi) {
    var t = hi
      ? { points: "निर्णय के मुख्य तथ्य", path: ["क्यों", "कैसे", "आगे क्या"] }
      : { points: "What was decided", path: ["Why now", "How it works", "What to watch"] };
    var steps = [d.context, d.mechanism, d.outlook].map(function (text, i) {
      return text ? '<li><h3>' + esc(t.path[i]) + "</h3><p>" + esc(text) + "</p></li>" : "";
    }).join("");
    return '<div class="st">' +
      figures(d.figures) +
      section(t.points, points(d.points), "st-lead") +
      (steps ? '<ol class="st-path">' + steps + "</ol>" : "") +
      "</div>";
  }

  return { news: news, policy: policy };
})();
