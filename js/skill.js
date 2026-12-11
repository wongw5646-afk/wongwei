/* =========================================================
   Skill pages (cad-renders.html, photoshop.html).
   The page's <body data-skill="..."> picks the skill from
   window.SKILLS in js/projects.js and fills in the gallery.
   The giant pink heading slides as you scroll, and pictures
   fade up into place. Click a picture to see it big.
   ========================================================= */
(function () {
  var id = document.body.getAttribute("data-skill");
  var s = (window.SKILLS || []).find(function (k) { return k.id === id; });
  if (!s) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("skTitle").textContent = s.title;
  document.getElementById("skWord").textContent = s.title.toLowerCase();
  document.getElementById("skTag").textContent = s.tagline || "";
  var pics = s.images.filter(function (im) { return im.src || (im.set && im.set.length); });
  document.getElementById("skCount").textContent = pics.length ? (pics.length < 10 ? "0" : "") + pics.length + " pieces" : "";

  var grid = document.getElementById("skGrid");
  if (!pics.length) {
    grid.outerHTML = '<p class="sk-empty">Work coming soon.</p>';
  } else {
    s.images.forEach(function (im) {
      if (im.label) {   // a small heading between groups, e.g. "From my projects"
        var h = document.createElement("h2");
        h.className = "sk-label";
        h.textContent = im.label;
        grid.appendChild(h);
        return;
      }
      if (im.set && im.set.length) {   // one card holding several photos; hover for arrows to flip through them
        grid.appendChild(makeSet(im));
        return;
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "zoom sk-item" + (im.wide ? " wide" : "");
      b.dataset.cap = im.caption || "";
      b.innerHTML = '<img loading="lazy" alt=""><span class="sk-cap"></span>';
      b.querySelector("img").src = "images-web/" + im.src;
      b.querySelector("img").alt = im.caption || s.title;
      if (im.fill) { b.querySelector("img").classList.add("sk-fill"); b.querySelector("img").style.objectPosition = im.fill; }
      b.querySelector(".sk-cap").textContent = im.caption || "";
      if (im.hover) {   // a second picture that shows while the mouse is over the tile
        var h2 = document.createElement("img");
        h2.className = "sk-hover"; h2.alt = ""; h2.src = "images-web/" + im.hover; h2.loading = "eager";   // load early so the first hover is smooth
        b.classList.add("has-hover");
        b.insertBefore(h2, b.querySelector(".sk-cap"));
      }
      grid.appendChild(b);
    });
  }

  // a card with several photos: shows one at a time, arrows appear on hover
  function makeSet(im) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "zoom sk-item sk-set";
    b.innerHTML = '<span class="sks-frame"></span><span class="sks-arrow sks-prev" role="button" aria-label="Previous photo">←</span>' +
      '<span class="sks-arrow sks-next" role="button" aria-label="Next photo">→</span><span class="sks-dots"></span><span class="sk-cap"></span>';
    var frame = b.querySelector(".sks-frame"), dots = b.querySelector(".sks-dots"), cap = b.querySelector(".sk-cap");
    var imgs = im.set.map(function (p, i) {
      var g = document.createElement("img");
      g.loading = i ? "lazy" : "eager"; g.src = "images-web/" + p.src; g.alt = p.caption || im.caption || s.title;
      g.dataset.cap = p.caption || im.caption || "";
      if (p.fill) { g.classList.add("sks-fill"); g.style.objectPosition = p.fill; }
      frame.appendChild(g);
      var d = document.createElement("i"); dots.appendChild(d);
      return g;
    });
    var cur = 0;
    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      imgs.forEach(function (g, k) { g.classList.toggle("is-on", k === cur); });
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("is-on", k === cur); });
      frame.insertBefore(imgs[cur], frame.firstChild);   // the big viewer opens the photo that's showing
      b.dataset.cap = imgs[cur].dataset.cap;
      cap.textContent = (im.caption ? im.caption + " · " : "") + (cur + 1) + "/" + imgs.length;
    }
    b.querySelector(".sks-prev").addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); show(cur - 1); });
    b.querySelector(".sks-next").addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); show(cur + 1); });
    if (imgs.length < 2) b.classList.add("sks-single");
    show(0);
    return b;
  }

  // together: true = all photos side by side on one white panel
  if (s.together) grid.classList.add("sk-together");

  // carousel (skills with carousel: true): one big photo in the middle, the others peeking at the sides
  if (s.carousel && pics.length > 1) {
    var slides = Array.prototype.slice.call(grid.querySelectorAll(".sk-item"));
    grid.classList.add("sk-carousel");
    var track = document.createElement("div");
    track.className = "skc-track";
    slides.forEach(function (sl) { track.appendChild(sl); });
    grid.appendChild(track);
    var prev = document.createElement("button"), next = document.createElement("button");
    prev.type = next.type = "button";
    prev.className = "skc-arrow skc-prev"; prev.setAttribute("aria-label", "Previous photo"); prev.textContent = "←";
    next.className = "skc-arrow skc-next"; next.setAttribute("aria-label", "Next photo"); next.textContent = "→";
    grid.appendChild(prev); grid.appendChild(next);
    var dots = document.createElement("div");
    dots.className = "skc-dots";
    slides.forEach(function (_, i) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("aria-label", "Photo " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dots.appendChild(d);
    });
    grid.parentNode.insertBefore(dots, grid.nextSibling);
    var cur = 0, timer;
    function go(i) {
      cur = (i + slides.length) % slides.length;
      var sl = slides[cur];
      var x = grid.clientWidth / 2 - (sl.offsetLeft + sl.offsetWidth / 2);
      track.style.transform = "translateX(" + x.toFixed(1) + "px)";
      slides.forEach(function (el, k) { el.classList.toggle("is-active", k === cur); });
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("is-active", k === cur); });
    }
    function play() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 4000); }
    prev.addEventListener("click", function () { go(cur - 1); play(); });
    next.addEventListener("click", function () { go(cur + 1); play(); });
    // clicking a side photo slides it to the middle; clicking the middle one opens it big
    track.addEventListener("click", function (e) {
      var sl = e.target.closest(".sk-item");
      if (sl && !sl.classList.contains("is-active")) { e.preventDefault(); e.stopPropagation(); go(slides.indexOf(sl)); play(); }
    }, true);
    grid.addEventListener("mouseenter", function () { clearInterval(timer); });
    grid.addEventListener("mouseleave", play);
    // swipe on phones
    var sx = null;
    track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); }
    });
    window.addEventListener("resize", function () { go(cur); });
    requestAnimationFrame(function () { go(0); play(); });
  }

  // pictures fade up into place
  if (!s.carousel && !reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".sk-item").forEach(function (el) { el.classList.add("mono-rise"); io.observe(el); });
  }

  // the giant word slides as you scroll
  var word = document.getElementById("skWord"), ticking = false;
  function frame() {
    ticking = false;
    if (reduce) return;
    var t = Math.min(1, window.scrollY / (window.innerHeight * 1.2));
    var over = Math.max(0, word.scrollWidth - window.innerWidth * 0.96);
    word.style.transform = "translateX(" + (-(over + window.innerWidth * 0.1) * t).toFixed(1) + "px)";
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
})();

/* fill the space around each picture with the colour of its own corner, so tiles look seamless */
document.querySelectorAll(".sk-item img").forEach(function (img) {
  function tint() {
    try {
      var c = document.createElement("canvas"); c.width = c.height = 1;
      var x = c.getContext("2d"); x.drawImage(img, 2, 2, 1, 1, 0, 0, 1, 1);
      var d = x.getImageData(0, 0, 1, 1).data;
      img.style.setProperty("--tile", "rgb(" + d[0] + "," + d[1] + "," + d[2] + ")");
    } catch (e) {}
  }
  if (img.complete && img.naturalWidth) tint(); else img.addEventListener("load", tint);
});
