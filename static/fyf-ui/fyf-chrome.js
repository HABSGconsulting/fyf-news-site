/* Fund Your Freedom: loads the one shared header and footer into #fyf-header and #fyf-footer.
   Holds no wording of its own; everything comes from fyf-main (docs/SHARED-HEADER-FOOTER.md).
   Pages should load header.js and footer.js directly. This file stays for any page still using the old name. */
(function () {
  ["header", "footer"].forEach(function (part) {
    var url = "https://fundyourfreedom.in/fyf-ui/" + part + ".js";
    if (!document.getElementById("fyf-" + part) || document.querySelector('script[src^="' + url + '"]')) return;
    var s = document.createElement("script");
    s.src = url;
    document.head.appendChild(s);
  });
})();
