/* The opened story: what happened, the key numbers, what to remember, why it matters.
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

  function signature(hi) {
    return '<p class="st-sign"><b>fundyourfreedom.in</b> ' + (hi
      ? "अखिलेश गुरुरानी · AMFI-पंजीकृत म्यूचुअल फंड वितरक · ARN-76668 · केवल जानकारी के लिए, निवेश सलाह नहीं"
      : "Akhilesh Gururani · AMFI-registered Mutual Fund Distributor · ARN-76668 · For information only, not investment advice") + "</p>";
  }
  function headings(hi) {
    return hi
      ? { happened: "क्या हुआ", family: "आपके परिवार के लिए इसका अर्थ", act: "आप क्या कर सकते हैं", dates: "तिथियाँ और शर्तें" }
      : { happened: "What happened", family: "What it means for your family", act: "What you can do", dates: "Dates and conditions" };
  }

  // What happened, the numbers, what it means, what to do, then dates and who it covers
  function news(d, hi) {
    var t = headings(hi);
    if (hi) t.dates = "तिथियाँ और नियम";
    if (d.audience === "institution") {
      t.family = hi ? "संस्थाओं के लिए इसका अर्थ" : "What it means for institutions";
      t.act = hi ? "क्या करना होगा" : "What to do";
    }
    var conditions = (d.points || []).slice();
    if (d.who) conditions.push(d.who);
    return '<div class="st">' +
      section(t.happened, para(d.happened || d.what), "st-lead") +
      figures(d.figures) +
      section(t.family, para(d.why), "st-why") +
      section(t.act, para(d.act)) +
      section(t.dates, points(conditions)) +
      signature(hi) +
      "</div>";
  }

  // Family-style policy cards read like a news story; older ones keep the analyst headings.
  // Stories for institutions use the same layout with their own two headings.
  function policy(d, hi) {
    if (d.family) return news({ audience: d.audience, happened: d.context, figures: d.figures, why: d.mechanism, act: d.outlook, points: d.points }, hi);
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
      signature(hi) +
      "</div>";
  }

  return { news: news, policy: policy };
})();
