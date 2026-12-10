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
        score(Array.isArray(rows) ? rows : []);
        if (!Array.isArray(rows) || !rows.length) { list.innerHTML = '<p class="rv-empty">No reviews yet. Be the first to share yours.</p>'; return; }
        list.innerHTML = rows.map(function (r) {
          var d = new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
          return '<article class="rv-item' + (r.review.length > 140 ? " big" : "") + '"><strong>' + esc(r.name) + '</strong><span class="rv-stars" aria-label="' + r.rating + ' out of 5 stars">' +
            "★★★★★".slice(0, r.rating) + '<span style="color:#d7d3c4">' + "★★★★★".slice(r.rating) + '</span></span><p>' + esc(r.review) + "</p><small>" + d + "</small></article>";
        }).join("");
      })
      .catch(function () { list.innerHTML = '<p class="rv-empty">Reviews could not load right now. Please refresh.</p>'; });
  }
  function score(rows) {
    var avg = document.getElementById("sc-avg"); if (!avg) return;
    var n = rows.length, sum = 0, c = [0, 0, 0, 0, 0, 0];
    rows.forEach(function (r) { sum += r.rating; c[r.rating]++; });
    avg.textContent = n ? (sum / n).toFixed(1) : "–";
    document.getElementById("sc-count").textContent = n ? n + (n === 1 ? " review" : " reviews") : "No reviews yet. Be the first.";
    document.getElementById("sc-bars").innerHTML = [5, 4, 3, 2, 1].map(function (s) {
      return '<div class="sbar"><span>' + s + ' ★</span><i style="--w:' + (n ? Math.round(c[s] / n * 100) : 0) + '%"></i><span>' + c[s] + "</span></div>";
    }).join("");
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
  // drifting stars in the feedback hero
  var cv = document.querySelector(".fb-stars");
  if (cv && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), Wd, Ht, st = [];
    var size = function () { Wd = cv.clientWidth; Ht = cv.clientHeight; cv.width = Wd * dpr; cv.height = Ht * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener("resize", size);
    for (var i = 0; i < 34; i++) st.push({ x: Math.random(), y: Math.random(), s: 6 + Math.random() * 16, v: .1 + Math.random() * .3, a: Math.random() * 6.3, g: Math.random() < .3 });
    (function draw() {
      ctx.clearRect(0, 0, Wd, Ht);
      st.forEach(function (p) {
        p.y -= p.v / Ht; p.a += .01; if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); }
        var x = p.x * Wd + Math.sin(p.a) * 14, y = p.y * Ht, r = p.s;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.a * .4); ctx.beginPath();
        for (var k = 0; k < 10; k++) { var rr = k % 2 ? r * .45 : r, an = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        ctx.closePath(); ctx.fillStyle = p.g ? "rgba(245,179,1,.55)" : "rgba(150,235,100,.22)"; ctx.fill(); ctx.restore();
      });
      requestAnimationFrame(draw);
    })();
  }
})();
