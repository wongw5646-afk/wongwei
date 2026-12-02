/* =========================================================
   Project pages: a slim tracker on the left that shows which
   section you're reading.
   - One number per section (01, 02, 03…), joined by a thin line
     that fills with pink as you scroll down the page.
   - The section you're on lights up pink and shows its name.
   - Hover the tracker to see every name; click one to jump there.
   It reads the section headings (h2.case-h) on its own, so new
   sections show up automatically.
   ========================================================= */
(function () {
  var secs = Array.prototype.slice.call(document.querySelectorAll(".case-section"))
    .map(function (s) { return { sec: s, h: s.querySelector("h2.case-h") }; })
    .filter(function (o) { return o.h && o.h.id; });
  if (secs.length < 2) return;

  var nav = document.createElement("nav");
  nav.className = "sec-rail";
  nav.setAttribute("aria-label", "Sections on this page");
  var track = document.createElement("span"); track.className = "sr-track"; track.setAttribute("aria-hidden", "true");
  var fill = document.createElement("span"); fill.className = "sr-fill"; track.appendChild(fill);
  nav.appendChild(track);
  var list = document.createElement("ol");
  nav.appendChild(list);

  secs.forEach(function (o, i) {
    var num = o.h.querySelector(".num");
    var name = o.h.textContent.replace(num ? num.textContent : "", "").trim();
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + o.h.id;
    a.innerHTML = '<span class="sr-num"></span><span class="sr-name"></span>';
    a.querySelector(".sr-num").textContent = num ? num.textContent.trim() : (i < 9 ? "0" : "") + (i + 1);
    a.querySelector(".sr-name").textContent = name;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var top = o.sec.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + o.h.id);
    });
    li.appendChild(a);
    list.appendChild(li);
    o.a = a;
  });
  document.body.appendChild(nav);

  var current = -1, tick = false;
  function update() {
    tick = false;
    var vh = window.innerHeight, line = vh * .4;
    var firstTop = secs[0].sec.getBoundingClientRect().top;
    var last = secs[secs.length - 1].sec.getBoundingClientRect();
    // show once the first section is coming up, hide after the last one ends
    nav.classList.toggle("on", firstTop < vh * .85 && last.bottom > vh * .3);

    var idx = 0;
    secs.forEach(function (o, i) { if (o.sec.getBoundingClientRect().top <= line) idx = i; });
    if (idx !== current) {
      secs.forEach(function (o, i) {
        o.a.classList.toggle("active", i === idx);
        o.a.classList.toggle("past", i < idx);
        if (i === idx) o.a.setAttribute("aria-current", "true"); else o.a.removeAttribute("aria-current");
      });
      current = idx;
    }
    // pink line: how far through all the sections you are
    var start = secs[0].sec.getBoundingClientRect().top + window.scrollY - line;
    var end = last.bottom + window.scrollY - vh;
    var p = Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)));
    fill.style.transform = "scaleY(" + p.toFixed(3) + ")";
  }
  function ask() { if (!tick) { tick = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  window.addEventListener("load", ask);
  update();
})();
