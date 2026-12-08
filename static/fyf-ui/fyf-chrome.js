/* Fund Your Freedom — Shared Chrome Injector v1.0
 * Usage on math.fundyourfreedom.in or any static HTML subdomain:
 *   <link rel="stylesheet" href="/fyf-ui/tokens.css">
 *   <link rel="stylesheet" href="/fyf-ui/components.css">
 *   <div id="fyf-header" data-base="/fyf-ui" data-active="tools"></div>
 *   ... page content ...
 *   <div id="fyf-footer" data-base="/fyf-ui"></div>
 *   <script src="/fyf-ui/fyf-chrome.js" defer></script>
 */
(function () {
  var hdr = document.getElementById("fyf-header");
  var ftr = document.getElementById("fyf-footer");
  var base = (hdr && hdr.dataset.base) || (ftr && ftr.dataset.base) || "/fyf-ui";
  var active = (hdr && hdr.dataset.active) || "";

  var navItems = [
    { id: "main", label: "Home", url: "https://fundyourfreedom.in/" },
    { id: "learn", label: "Learn", url: "https://learn.fundyourfreedom.in/" },
    { id: "storybooks", label: "Storybooks", url: "https://storybooks.fundyourfreedom.in/" },
    { id: "tools", label: "Math & Tools", url: "https://math.fundyourfreedom.in/" },
    { id: "books", label: "Books", url: "https://books.fundyourfreedom.in/" },
    { id: "blog", label: "Blog", url: "https://blog.fundyourfreedom.in/" },
    { id: "library", label: "Library", url: "https://library.fundyourfreedom.in/" }
  ];

  if (hdr) {
    var navHtml = navItems.map(function (it) {
      var cur = it.id === active ? ' aria-current="page"' : "";
      return '<li><a href="' + it.url + '"' + cur + '>' + it.label + '</a></li>';
    }).join("");

    hdr.innerHTML =
      '<div class="fyf-strip"><div class="fyf-wrap">' +
        '<span><b>AMFI-registered Mutual Fund Distributor</b> · ARN-76668 · EUIN E-136766</span>' +
        '<span><a href="https://www.amfiindia.com/locate-distributor" target="_blank" rel="noopener">Verify ARN on AMFI ↗</a></span>' +
      '</div></div>' +
      '<header class="fyf-header"><div class="fyf-wrap fyf-bar">' +
        '<a class="fyf-brand" href="https://fundyourfreedom.in/">' +
          '<img src="' + base + '/assets/logo.webp" alt="Fund Your Freedom logo">' +
          '<span>Fund Your Freedom<span class="fyf-brand-sub">Win Back Your Tomorrows.</span></span>' +
        '</a>' +
        '<nav aria-label="Fund Your Freedom Ecosystem"><ul class="fyf-nav">' + navHtml + '</ul></nav>' +
      '</div></header>';
  }

  if (ftr) {
    ftr.innerHTML =
      '<footer class="fyf-footer"><div class="fyf-wrap">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">' +
          '<a class="fyf-brand" href="https://fundyourfreedom.in/" style="color:#fff">' +
            '<img src="' + base + '/assets/logo-light.webp" alt="Fund Your Freedom logo">' +
            '<span>Fund Your Freedom<span class="fyf-brand-sub" style="color:#9ee6da">Win Back Your Tomorrows.</span></span>' +
          '</a>' +
          '<div style="display:flex;gap:16px;flex-wrap:wrap;font-weight:600">' +
            '<a href="https://fundyourfreedom.in/legal/disclosures/">Disclosures</a>' +
            '<a href="https://fundyourfreedom.in/legal/disclaimer/">Disclaimer</a>' +
            '<a href="https://fundyourfreedom.in/legal/grievance/">Grievance Redressal</a>' +
            '<a href="https://fundyourfreedom.in/contact/">Contact</a>' +
          '</div>' +
        '</div>' +
        '<div class="fyf-footer-legal">' +
          '<p><strong>Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</strong></p>' +
          '<p>Akhilesh Gururani is an AMFI-registered Mutual Fund Distributor, ARN-76668 (valid till 14 January 2028), EUIN E-136766. ' +
          'Educational tools and illustrations do not constitute investment advice or assurance of returns. ' +
          'Investor grievances: <a href="https://scores.sebi.gov.in/" target="_blank" rel="noopener">SEBI SCORES</a> · ' +
          '<a href="https://smartodr.in/" target="_blank" rel="noopener">SEBI SMART ODR</a> · ' +
          '<a href="https://www.amfiindia.com/locate-distributor" target="_blank" rel="noopener">Verify ARN ↗</a></p>' +
          '<p>© 2026 Fund Your Freedom. All rights reserved.</p>' +
        '</div>' +
      '</div></footer>';
  }
})();
