/* Loki'S reviews + private feedback (Supabase REST, public key only allows reading reviews and adding rows). */
(function () {
  "use strict";
  var URL = "https://zuvrwguwrmckklpzhdfc.supabase.co/rest/v1/";
  var KEY = "sb_publishable_JlyQWtB4E9_EIKH0DREzzA_6BELXfTq";
  var H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
  var list = document.getElementById("rv-list");
  if (!list) return;
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function load() {
    fetch(URL + "lokis_reviews?select=name,rating,review,created_at&order=created_at.desc&limit=30", { headers: H })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) { list.innerHTML = '<p class="rv-empty">No reviews yet. Be the first to share yours.</p>'; return; }
        list.innerHTML = rows.map(function (r) {
          var d = new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
          return '<article class="rv-item"><strong>' + esc(r.name) + '</strong><span class="rv-stars" aria-label="' + r.rating + ' out of 5 stars">' +
            "★★★★★".slice(0, r.rating) + '<span style="color:#d7d3c4">' + "★★★★★".slice(r.rating) + '</span></span><p>' + esc(r.review) + "</p><small>" + d + "</small></article>";
        }).join("");
      })
      .catch(function () { list.innerHTML = '<p class="rv-empty">Reviews could not load right now. Please refresh.</p>'; });
  }
  function post(table, body, msg, form, ok) {
    msg.textContent = "Sending…";
    fetch(URL + table, { method: "POST", headers: Object.assign({ Prefer: "return=minimal" }, H), body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); msg.textContent = ok; if (table === "lokis_reviews") load(); })
      .catch(function () { msg.textContent = "Couldn't send. Check your internet and try again."; });
  }
  document.getElementById("rv-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, msg = document.getElementById("rv-msg"), r = f.querySelector("input[name=rating]:checked");
    if (!r) { msg.textContent = "Please tap a star rating."; return; }
    post("lokis_reviews", { name: document.getElementById("rv-name").value.trim(), rating: +r.value, review: document.getElementById("rv-text").value.trim() }, msg, f, "Thank you! Your review is live.");
  });
  document.getElementById("fb-form").addEventListener("submit", function (e) {
    e.preventDefault();
    post("lokis_feedback", { name: document.getElementById("fb-name").value.trim() || null, message: document.getElementById("fb-text").value.trim() },
      document.getElementById("fb-msg"), e.target, "Thanks! Lokesh will read this.");
  });
  load();
})();
