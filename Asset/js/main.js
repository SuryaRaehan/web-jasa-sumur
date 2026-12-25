const CONFIG = {
  businessName: "Tirta Jogja",
  turnstileSiteKey: "", // Isi site key Turnstile Cloudflare (public). Secret tetap di server.
  contactEndpoint: "/api/contact",
  whatsappNumber: "6287899386220",
  whatsappDisplay: "+62 878-9938-6220",
  website: "",
  googleMaps: "",
  baseArea: "Berbah, Sleman",
  serviceAreas: ["Kota Yogyakarta", "Sleman", "Bantul", "Kulon Progo", "Gunungkidul", "Solo", "Klaten"],
  businessHours: "Senin - Sabtu, 08.00 - 17.00 WIB",
  seedReviews: [
    {
      id: "s1",
      name: "Rina Wulandari",
      area: "Sleman",
      service: "Sumur Bor",
      rating: 5,
      comment: "Proses bor di halaman belakang rapi banget, teknisi datang tepat waktu dan area kerja dibersihkan setelah selesai. Air langsung lancar, debitnya juga sesuai yang dijanjikan.",
      date: "2026-11-18",
      helpful: 14,
      source: "sample"
    },
    {
      id: "s2",
      name: "Bambang Santoso",
      area: "Bantul",
      service: "Servis Pompa",
      rating: 5,
      comment: "Pompa yang sebelumnya berisik kasar sudah normal lagi setelah diservis. Penjelasannya jujur, tidak langsung menyuruh ganti unit baru. Pengerjaannya rapi dan jelas dari awal.",
      date: "2026-11-05",
      helpful: 11,
      source: "sample"
    },
    {
      id: "s3",
      name: "Dimas Pratama",
      area: "Kota Yogyakarta",
      service: "Perawatan Sumur",
      rating: 5,
      comment: "Sumur lama yang airnya sudah pelan jadi lancar lagi setelah dicuci. Dikasih juga saran perawatan berkala supaya pompa tidak cepat rusak. Pelayanan ramah dan cepat.",
      date: "2026-10-21",
      helpful: 8,
      source: "sample"
    },
    {
      id: "s4",
      name: "Siti Nurhaliza",
      area: "Sleman",
      service: "Instalasi Pipa",
      rating: 4,
      comment: "Hasil pemasangan pipa dan toren rapi, tidak ada kebocoran setelah dites. Jadwalnya sempat mundur satu hari karena hujan, tapi komunikasinya baik dan tetap diam-diam rapi.",
      date: "2026-10-09",
      helpful: 6,
      source: "sample"
    },
    {
      id: "s5",
      name: "Hendra Kusuma",
      area: "Kulon Progo",
      service: "Sumur Bor",
      rating: 5,
      comment: "Yang paling saya suka: penjelasannya jelas dari awal dan pengerjaannya rapi. Casing dipasang rapi dan hasil akhirnya dikirim lewat WhatsApp.",
      date: "2026-09-27",
      helpful: 12,
      source: "sample"
    },
    {
      id: "s6",
      name: "Arif Setiawan",
      area: "Gunungkidul",
      service: "Servis Pompa",
      rating: 5,
      comment: "Cek di lokasi cukup cepat, teknisi sabar menjelaskan penyebab pompa tidak menyala. Tips perawatannya berguna banget untuk rumah di daerah yang agak jauh.",
      date: "2026-09-12",
      helpful: 5,
      source: "sample"
    },
    {
      id: "s7",
      name: "Nadia Putri",
      area: "Kota Yogyakarta",
      service: "Servis Pompa",
      rating: 5,
      comment: "Pompa yang sempat mati mendadak langsung normal lagi setelah diperbaiki. Teknisi datang sesuai jadwal, membawa peralatan lengkap, dan menjelaskan kondisi pompa dengan jelas.",
      date: "2026-12-16",
      helpful: 9,
      source: "sample"
    },
    {
      id: "s8",
      name: "Agus Priyono",
      area: "Sleman",
      service: "Sumur Bor",
      rating: 5,
      comment: "Pengeboran selesai lebih cepat dari perkiraan, uji debit dilakukan bersama saya sampai hasilnya jelas. Halaman tetap bersih tanpa sisa lumpur.",
      date: "2026-12-03",
      helpful: 7,
      source: "sample"
    },
    {
      id: "s9",
      name: "Lestari Handayani",
      area: "Bantul",
      service: "Perawatan Sumur",
      rating: 5,
      comment: "Air yang sebelumnya keruh dan pelan jadi jernih lagi setelah sumur dicuci. Diberi catatan jadwal perawatan berikutnya tanpa dipaksa memesan layanan tambahan.",
      date: "2026-08-29",
      helpful: 4,
      source: "sample"
    },
    {
      id: "s10",
      name: "Rizky Mahendra",
      area: "Kulon Progo",
      service: "Instalasi Pipa",
      rating: 5,
      comment: "Jalur pipa ke toren dirapikan dengan rapi, sambungan diuji berulang kali sampai tidak ada rembes. Komunikasi lewat WhatsApp cepat dan jelas.",
      date: "2026-08-11",
      helpful: 6,
      source: "sample"
    }
  ]
};

const STORAGE_KEYS = {
  reviews: "tirta_jogja_reviews_v1",
  helpful: "tirta_jogja_helpful_v1",
  theme: "tirta_jogja_theme_v1"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function waUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}


function formatDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

function starsMarkup(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

let toastTimer = null;
function showToast(message, actionLabel, actionFn) {
  const toast = $("#toast");
  const text = $("#toastText");
  const action = $("#toastAction");
  clearTimeout(toastTimer);
  text.textContent = message;
  if (actionLabel && actionFn) {
    action.textContent = actionLabel;
    action.hidden = false;
    action.onclick = () => {
      actionFn();
      hideToast();
    };
  } else {
    action.hidden = true;
    action.onclick = null;
  }
  toast.hidden = false;
  toast.style.animation = "none";
  void toast.offsetWidth;
  toast.style.animation = "";
  toastTimer = setTimeout(hideToast, actionLabel ? 6500 : 3800);
}

function hideToast() {
  clearTimeout(toastTimer);
  $("#toast").hidden = true;
}

function loadUserReviews() {
  const stored = readStorage(STORAGE_KEYS.reviews, []);
  return Array.isArray(stored) ? stored.filter((item) => item && item.id && item.rating >= 1 && item.rating <= 5) : [];
}

function getAllReviews() {
  return [...CONFIG.seedReviews, ...loadUserReviews()];
}

function getHelpfulMap() {
  const stored = readStorage(STORAGE_KEYS.helpful, {});
  return stored && typeof stored === "object" ? stored : {};
}

function renderSummary(reviews) {
  const count = reviews.length;
  const avg = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  const avgText = avg.toFixed(1).replace(".", ",");

  $("#avgRating").textContent = avgText;
  $("#ratingCountText").textContent = `Berdasarkan ${count} ulasan`;
  $("#avgStars").textContent = starsMarkup(avg);
  $("#avgStars").setAttribute("aria-label", `Rata-rata ${avgText} dari 5 bintang`);

  const heroRating = $('[data-stat="rating"]');
  const heroCount = $('[data-stat="count"]');
  const heroStars = $('[data-stat="stars"]');
  if (heroRating) heroRating.textContent = avgText;
  if (heroCount) heroCount.textContent = String(count);
  if (heroStars) {
    heroStars.textContent = starsMarkup(avg);
    heroStars.setAttribute("aria-label", `${avgText} dari 5 bintang`);
  }

  $("#ratingBars").innerHTML = [5, 4, 3, 2, 1].map((star) => {
    const total = reviews.filter((r) => r.rating === star).length;
    const percent = count ? Math.round((total / count) * 100) : 0;
    return `<div class="rating-bar-row">
      <span>${star} ★</span>
      <div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div>
      <span>${total}</span>
    </div>`;
  }).join("");
}

function renderReviews() {
  const all = getAllReviews();
  renderSummary(all);

  const filterRating = Number($("#filterRating").value);
  const filterService = $("#filterService").value;
  const sort = $("#sortReviews").value;
  const helpfulMap = getHelpfulMap();

  let filtered = all.filter((r) => {
    if (filterRating && r.rating !== filterRating) return false;
    if (filterService !== "all" && r.service !== filterService) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "highest") return b.rating - a.rating || b.date.localeCompare(a.date);
    if (sort === "lowest") return a.rating - b.rating || b.date.localeCompare(a.date);
    return b.date.localeCompare(a.date);
  });

  const grid = $("#reviewsGrid");
  const empty = $("#emptyReviews");
  empty.hidden = filtered.length > 0;

  grid.innerHTML = filtered.map((review) => {
    const marked = Boolean(helpfulMap[review.id]);
    const helpfulCount = (Number(review.helpful) || 0) + (marked ? 1 : 0);
    const initials = review.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("");
    const badge = review.source === "sample"
      ? '<span class="tag tag-sample">Contoh</span>'
      : '<span class="tag tag-local">Ulasan Anda</span>';
    const deleteBtn = review.source === "local"
      ? `<button type="button" class="delete-review-btn" data-delete="${esc(review.id)}">Hapus</button>`
      : "";
    return `<article class="review-card" data-id="${esc(review.id)}">
      <div class="review-head">
        <div class="review-avatar" aria-hidden="true">${esc(initials)}</div>
        <div class="review-person">
          <strong>${esc(review.name)}</strong>
          <small>${esc(review.area)} &middot; ${esc(review.service)}</small>
        </div>
      </div>
      <div class="review-stars-row">
        <span class="review-stars" aria-label="${review.rating} dari 5 bintang">${starsMarkup(review.rating)}</span>
        <span class="review-date">${esc(formatDate(review.date))}</span>
      </div>
      <p class="review-text">${esc(review.comment)}</p>
      <div class="review-meta">${badge}</div>
      <div class="review-foot">
        <button type="button" class="helpful-btn ${marked ? "is-marked" : ""}" data-helpful="${esc(review.id)}" aria-pressed="${marked}">
          Membantu (${helpfulCount})
        </button>
        ${deleteBtn}
      </div>
    </article>`;
  }).join("");
}

function setupStarPicker() {
  const picker = $("#starPicker");
  const buttons = $$(".star-btn", picker);
  const hint = $("#ratingHint");
  const labels = ["", "Perlu diperbaiki", "Kurang memuaskan", "Cukup", "Bagus", "Sangat memuaskan"];
  let selected = 0;

  function paint(value, isPreview = false) {
    buttons.forEach((btn) => {
      const num = Number(btn.dataset.value);
      btn.classList.toggle("is-active", !isPreview && num <= selected);
      btn.classList.toggle("is-preview", isPreview && num <= value);
      btn.setAttribute("aria-checked", String(!isPreview && num === selected));
    });
  }

  function choose(value, animate = true) {
    selected = value;
    paint(value);
    hint.textContent = value ? `${value} dari 5 bintang - ${labels[value]}` : "Klik bintang untuk memberi nilai";
    if (animate && value) {
      const btn = buttons[value - 1];
      btn.classList.remove("is-pop");
      void btn.offsetWidth;
      btn.classList.add("is-pop");
    }
  }

  buttons.forEach((btn, index) => {
    btn.addEventListener("mouseenter", () => paint(Number(btn.dataset.value), true));
    btn.addEventListener("focus", () => paint(Number(btn.dataset.value), true));
    btn.addEventListener("click", () => choose(Number(btn.dataset.value)));
    btn.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(5, index + 1);
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(1, index - 1);
      if (event.key === "Home") next = 1;
      if (event.key === "End") next = 5;
      if (next !== null) {
        event.preventDefault();
        buttons[next - 1].focus();
        choose(next);
      } else if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        choose(Number(btn.dataset.value));
      }
    });
  });

  picker.addEventListener("mouseleave", () => paint(selected));
  picker.addEventListener("focusout", (event) => {
    if (!picker.contains(event.relatedTarget)) paint(selected);
  });

  return {
    get value() { return selected; },
    reset() { choose(0, false); }
  };
}

function setupReviewForm(starPicker) {
  const form = $("#reviewForm");
  const errorBox = $("#reviewError");
  const comment = $("#revComment");
  const charCount = $("#charCount");

  const showError = (message, field) => {
    errorBox.textContent = message;
    errorBox.hidden = false;
    if (field) field.focus();
  };

  comment.addEventListener("input", () => {
    charCount.textContent = `${comment.value.length} / 600`;
  });

  form.addEventListener("reset", () => {
    errorBox.hidden = true;
    charCount.textContent = "0 / 600";
    setTimeout(() => starPicker.reset(), 0);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const name = $("#revName").value.trim();
    const area = $("#revArea").value;
    const service = $("#revService").value;
    const text = comment.value.trim();
    const rating = starPicker.value;

    if (!name) return showError("Mohon isi nama Anda terlebih dahulu.", $("#revName"));
    if (!area) return showError("Mohon pilih area lokasi Anda.", $("#revArea"));
    if (!service) return showError("Mohon pilih layanan yang digunakan.", $("#revService"));
    if (!rating) return showError("Mohon beri nilai bintang untuk ulasan Anda.", $(".star-btn"));
    if (text.length < 10) return showError("Ceritakan pengalaman Anda minimal 10 karakter.", comment);

    const reviews = loadUserReviews();
    reviews.push({
      id: `u_${Date.now()}`,
      name,
      area,
      service,
      rating,
      comment: text,
      date: new Date().toISOString().slice(0, 10),
      helpful: 0,
      source: "local"
    });

    if (!writeStorage(STORAGE_KEYS.reviews, reviews)) {
      return showError("Browser ini tidak mengizinkan penyimpanan lokal. Silakan kirim ulasan lewat WhatsApp.", comment);
    }

    form.reset();
    renderReviews();
    showToast("Terima kasih! Ulasan Anda tersimpan di perangkat ini.");
  });
}

function setupReviewInteractions() {
  const grid = $("#reviewsGrid");
  grid.addEventListener("click", (event) => {
    const helpfulBtn = event.target.closest("[data-helpful]");
    if (helpfulBtn) {
      const id = helpfulBtn.dataset.helpful;
      const map = getHelpfulMap();
      if (map[id]) delete map[id];
      else map[id] = true;
      writeStorage(STORAGE_KEYS.helpful, map);
      renderReviews();
      return;
    }

    const deleteBtn = event.target.closest("[data-delete]");
    if (deleteBtn) {
      const id = deleteBtn.dataset.delete;
      const before = loadUserReviews();
      const after = before.filter((item) => item.id !== id);
      writeStorage(STORAGE_KEYS.reviews, after);
      renderReviews();
      showToast("Ulasan dihapus.", "Urungkan", () => {
        writeStorage(STORAGE_KEYS.reviews, before);
        renderReviews();
      });
    }
  });

  ["#filterRating", "#filterService", "#sortReviews"].forEach((selector) => {
    $(selector).addEventListener("change", renderReviews);
  });
}

function setupWaLinks() {
  $$("[data-wa]").forEach((element) => {
    const message = element.dataset.wa || "Halo, saya ingin menghubungi Tirta Jogja.";
    element.href = waUrl(message);
  });
}

function setupContactForm() {
  const form = $("#contactForm");
  if (!form) return;
  const errorBox = $("#contactError");
  const submitBtn = $("#contactSubmit");
  const turnstileBox = $("#cfTurnstile");
  let turnstileWidgetId = null;
  let turnstileToken = "";

  function showError(msg) { errorBox.textContent = msg; errorBox.hidden = false; }
  function clearError() { errorBox.textContent = ""; errorBox.hidden = true; }
  function setBusy(busy) {
    if (!submitBtn) return;
    submitBtn.disabled = busy;
    submitBtn.dataset.loading = busy ? "1" : "";
  }
  function getToken() {
    const input = form.querySelector('input[name="cf-turnstile-response"]');
    return (input && input.value) || turnstileToken || "";
  }
  function resetTurnstile() {
    turnstileToken = "";
    if (window.turnstile && turnstileWidgetId !== null) {
      try { window.turnstile.reset(turnstileWidgetId); } catch { /* noop */ }
    }
  }
  function loadTurnstile() {
    if (!turnstileBox || !CONFIG.turnstileSiteKey) {
      if (turnstileBox) turnstileBox.hidden = true;
      return;
    }
    const render = () => {
      if (!window.turnstile || turnstileWidgetId !== null) return;
      turnstileWidgetId = window.turnstile.render(turnstileBox, {
        sitekey: CONFIG.turnstileSiteKey,
        theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
        callback: (token) => { turnstileToken = token; clearError(); },
        "expired-callback": () => { turnstileToken = ""; },
        "error-callback": () => { turnstileToken = ""; }
      });
    };
    if (window.turnstile) { render(); return; }
    if (document.querySelector('script[data-turnstile="1"]')) {
      const wait = setInterval(() => { if (window.turnstile) { clearInterval(wait); render(); } }, 50);
      setTimeout(() => clearInterval(wait), 6000);
      return;
    }
    window.__tjTurnstileOnLoad = () => { render(); };
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__tjTurnstileOnLoad&render=explicit";
    s.async = true;
    s.defer = true;
    s.dataset.turnstile = "1";
    document.head.appendChild(s);
  }

  loadTurnstile();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const name = $("#cfName").value.trim();
    const area = $("#cfArea").value;
    const service = $("#cfNeed").value;
    const message = $("#cfMessage").value.trim();
    const company = ($("#cfCompany") && $("#cfCompany").value.trim()) || ""; // honeypot

    if (!name) { showError("Mohon isi nama Anda terlebih dahulu."); $("#cfName").focus(); return; }
    if (name.length < 2) { showError("Nama terlalu pendek."); $("#cfName").focus(); return; }
    if (!area) { showError("Mohon pilih area lokasi."); return; }
    if (!service) { showError("Mohon pilih kebutuhan."); return; }
    if (CONFIG.turnstileSiteKey && !getToken()) { showError("Mohon selesaikan verifikasi keamanan."); return; }

    const payload = { name, area, service, message, company, turnstileToken: getToken() };
    const fallbackWa = () => {
      const text = `Halo ${CONFIG.businessName}, saya ${name} dari area ${area}. Saya butuh layanan ${service}.` +
        (message ? ` Keterangan: ${message}` : "") + " Mohon info jadwal survei dan penanganannya.";
      window.open(waUrl(text), "_blank", "noopener,noreferrer");
    };

    setBusy(true);
    try {
      const endpoint = CONFIG.contactEndpoint || "/api/contact";
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error((data && data.error) || "Gagal mengirim");
      form.reset();
      resetTurnstile();
      showToast("Permintaan terkirim aman. Kami akan menghubungi Anda.");
    } catch (err) {
      resetTurnstile();
      showError("Pengiriman aman gagal. Anda bisa lanjut via WhatsApp.");
      showToast("Gagal kirim ke server. Buka WhatsApp?", "Buka WA", fallbackWa);
    } finally {
      setBusy(false);
    }
  });
}

function setupTheme() {
  const toggle = $("#themeToggle");
  const metaTheme = $('meta[name="theme-color"]');
  const saved = readStorage(STORAGE_KEYS.theme, null);
  const initial = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    toggle.setAttribute("aria-label", theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode malam");
    toggle.title = theme === "dark" ? "Mode terang" : "Mode malam";
    if (metaTheme) metaTheme.content = theme === "dark" ? "#171b19" : "#f7f4ee";
  }

  apply(initial);
  toggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    writeStorage(STORAGE_KEYS.theme, next);
  });
}

function setupNavigation() {
  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const floatingWa = $("#floatingWa");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    header.classList.toggle("is-scrolled", y > 12);
    backToTop.classList.toggle("is-visible", y > 500);
    floatingWa.style.opacity = y > 220 ? "1" : "0.9";
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  function closeMenu() {
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  }
  menuToggle.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  $$("a", mobileNav).forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileNav.hidden) closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024 && !mobileNav.hidden) closeMenu();
  });

  const navLinks = $$(".desktop-nav a");
  const sections = navLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach((section) => spy.observe(section));
  }
}

function setupReveal() {
  const elements = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  elements.forEach((el) => observer.observe(el));
}

function setupFaq() {
  const items = $$(".faq-item");
  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        items.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });
}

function setupCopyPhone() {
  const button = $("#copyPhone");
  button.addEventListener("click", async () => {
    const value = CONFIG.whatsappDisplay;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const helper = document.createElement("textarea");
        helper.value = value;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      showToast("Nomor WhatsApp disalin.");
    } catch {
      showToast(`Nomor WhatsApp: ${value}`);
    }
  });
}

function setupBrand() {
  $$("#brandName, #footerBrandName, #footerBrandCopy").forEach((el) => {
    el.textContent = CONFIG.businessName;
  });
  $$("#contactPhone, .footer-phone").forEach((el) => {
    el.textContent = CONFIG.whatsappDisplay;
  });
  $("#businessHours").textContent = CONFIG.businessHours;
  $("#currentYear").textContent = String(new Date().getFullYear());
  $$("[data-maps-link]").forEach((el) => {
    if (CONFIG.googleMaps) {
      el.href = CONFIG.googleMaps;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });
  const schema = $("#localBusinessSchema");
  if (schema && schema.textContent.trim()) {
    try {
      const data = JSON.parse(schema.textContent);
      data.name = CONFIG.businessName;
      data.telephone = CONFIG.whatsappDisplay;
      if (CONFIG.website) data.url = CONFIG.website;
      data.areaServed = CONFIG.serviceAreas.map((name, index) => ({
        "@type": index === 0 ? "City" : "AdministrativeArea",
        name
      }));
      schema.textContent = JSON.stringify(data, null, 2);
    } catch {
      console.warn("Schema LocalBusiness tidak dapat diperbarui.");
    }
  }
  document.title = `Jasa Sumur Bor & Servis Pompa Air Jogja Solo Klaten | ${CONFIG.businessName}`;
}

function init() {
  setupBrand();
  setupTheme();
  setupWaLinks();
  setupNavigation();
  setupReveal();
  setupFaq();
  setupCopyPhone();
  setupContactForm();
  const starPicker = setupStarPicker();
  setupReviewForm(starPicker);
  setupReviewInteractions();
  renderReviews();
}

init();

