/* The distributor view of a story. Nothing private is in the page: the notes are fetched from
   /api/desk, which answers only a signed-in distributor. */
window.FYFDesk = (function () {
  var SIGN_IN = "https://accounts.fundyourfreedom.in/signin?return=";
  var status = null;
  var wantDesk = false;
  try { wantDesk = localStorage.getItem("fyf_view") === "desk"; } catch (e) {}

  function who() {
    if (!status) status = fetch("/api/desk", { credentials: "same-origin" })
      .then(function (r) { return r.status; }, function () { return 0; });
    return status;
  }
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function block(title, body) { return body ? '<section class="dk-sec"><h3>' + title + "</h3>" + body + "</section>" : ""; }

  function ticks(id) {
    try { return JSON.parse(localStorage.getItem("fyf_done_" + id)) || {}; } catch (e) { return {}; }
  }

  function render(note, id) {
    var done = ticks(id);
    var q = note.client_question || {};
    var calls = (note.call_these || []).map(function (c) {
      return '<li><b>' + esc(c.who) + "</b><span>" + esc(c.why) + "</span></li>";
    }).join("");
    var actions = (note.actions || []).map(function (a, i) {
      return '<li><label><input type="checkbox" data-tick="' + i + '"' + (done[i] ? " checked" : "") + "><em>" +
        esc(a.when) + "</em><span>" + esc(a.do) + "</span></label></li>";
    }).join("");
    var ask = (note.ask || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
    var message = note.message_en || note.message_hi;
    return '<div class="dk">' +
      '<div class="dk-top"><span>Distributor desk · private</span><p>' + esc(note.angle) + "</p>" +
        (note.why_now ? '<small><b>Why now</b> ' + esc(note.why_now) + "</small>" : "") + "</div>" +
      block("Do this", actions && '<ul class="dk-do">' + actions + "</ul>") +
      block("Call these people", calls && '<ul class="dk-calls">' + calls + "</ul>") +
      block("Open the conversation", (note.opener ? '<p class="dk-quote">' + esc(note.opener) + "</p>" : "") +
        (ask ? '<ul class="dk-ask">' + ask + "</ul>" : "")) +
      block("If the client asks", q.q ? '<p class="dk-q">' + esc(q.q) + "</p><p>" + esc(q.a) + "</p>" : "") +
      block("Message ready to send", message ?
        '<div class="dk-msg-bar">' +
          (note.message_en && note.message_hi ? '<button type="button" data-msg="en" class="is-on">English</button><button type="button" data-msg="hi">हिंदी</button>' : "") +
        "</div>" +
        '<textarea class="dk-msg" rows="6" aria-label="Message to client">' + esc(message) + "</textarea>" +
        '<div class="dk-actions"><button type="button" class="dk-send">Send on WhatsApp</button>' +
        '<button type="button" class="dk-copy">Copy</button><span class="dk-said" aria-live="polite"></span></div>' : "") +
      (note.avoid ? '<p class="dk-avoid"><b>Careful:</b> ' + esc(note.avoid) + "</p>" : "") +
      "</div>";
  }

  function wire(box, note, id) {
    box.querySelectorAll("[data-tick]").forEach(function (input) {
      input.addEventListener("change", function () {
        var done = ticks(id);
        done[input.getAttribute("data-tick")] = input.checked;
        try { localStorage.setItem("fyf_done_" + id, JSON.stringify(done)); } catch (e) {}
      });
    });
    var area = box.querySelector(".dk-msg");
    if (!area) return;
    box.querySelectorAll("[data-msg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        area.value = note["message_" + btn.getAttribute("data-msg")];
        box.querySelectorAll("[data-msg]").forEach(function (b) { b.classList.toggle("is-on", b === btn); });
      });
    });
    box.querySelector(".dk-send").addEventListener("click", function () {
      window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(area.value), "_blank", "noopener");
    });
    box.querySelector(".dk-copy").addEventListener("click", function () {
      navigator.clipboard.writeText(area.value).then(function () { box.querySelector(".dk-said").textContent = "Copied"; });
    });
  }

  /* host: empty element for the switch; story: the public story element; id: story slug */
  function attach(host, story, id) {
    id = decodeURIComponent(id);
    host.innerHTML = "";
    host.setAttribute("data-story", id);
    who().then(function (code) {
      if (host.getAttribute("data-story") !== id) return;
      if (code === 401) {
        var back = location.origin + location.pathname;
        host.innerHTML = '<a class="dk-signin" href="' + SIGN_IN + encodeURIComponent(back) + '">Distributor sign-in</a>';
      }
      if (code !== 200) return;
      host.innerHTML = '<div class="dk-switch" role="tablist">' +
        '<button type="button" role="tab" data-view="story">What investors read</button>' +
        '<button type="button" role="tab" data-view="desk">My distributor desk</button></div><div class="dk-body"></div>';
      var body = host.querySelector(".dk-body");
      var loaded = false;
      function show(desk) {
        wantDesk = desk;
        try { localStorage.setItem("fyf_view", desk ? "desk" : "story"); } catch (e) {}
        story.hidden = desk;
        body.hidden = !desk;
        host.querySelectorAll("[data-view]").forEach(function (b) {
          var on = (b.getAttribute("data-view") === "desk") === desk;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-selected", on);
        });
        if (!desk || loaded) return;
        loaded = true;
        body.innerHTML = '<p class="dk-wait">Opening your notes…</p>';
        fetch("/api/desk?id=" + encodeURIComponent(id), { credentials: "same-origin" })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (data) {
            if (!data.note) {
              body.innerHTML = '<p class="dk-wait">No distributor notes for this story. Notes are written for stories published from now on, and may arrive on the next run.</p>';
              return;
            }
            body.innerHTML = render(data.note, id);
            wire(body, data.note, id);
          })
          .catch(function () { loaded = false; body.innerHTML = '<p class="dk-wait">Your notes could not be opened. Switch tabs to try again.</p>'; });
      }
      host.querySelectorAll("[data-view]").forEach(function (b) {
        b.addEventListener("click", function () { show(b.getAttribute("data-view") === "desk"); });
      });
      show(wantDesk);
    });
  }

  return { attach: attach };
})();
