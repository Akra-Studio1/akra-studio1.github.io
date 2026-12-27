{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, N = PROJECTS.length;
  const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

  /* ---------- Разметка из config.js ---------- */
  $(".slats").innerHTML = PROJECTS.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p.name}"><picture><source media="(max-width: 640px)" srcset="img/${p.id}-phone.webp"><img src="img/${p.id}-hero.webp" width="1200" height="750" alt=""></picture></button>`).join("");
  // Планеты стоят по кругу через 360/N градусов, 0 внизу. Подписи идут по дуге: внизу и вверху круга текст повёрнут так, чтобы читаться
  $(".points").innerHTML = PROJECTS.map((p, i) => `<button type="button" data-i="${i}" style="--a:${i * 360 / N}deg" aria-label="${p.name}"><i><img src="img/${p.id}-planet.webp" width="240" height="240" alt=""></i></button>`).join("")
    + `<svg viewBox="-500 -500 1000 1000" aria-hidden="true"><defs><path id="arc-low" d="M-504 0A504 504 0 0 0 504 0"/><path id="arc-up" d="M478 0A478 478 0 0 1-478 0"/></defs>${PROJECTS.map((p, i) => `<g data-name="${i}" transform="rotate(${i * 360 / N})">${["low", "up"].map((k) => `<text class="${k}"><textPath href="#arc-${k}" startOffset="50%">${p.short || p.name}</textPath></text>`).join("")}</g>`).join("")}</svg>`;
  $(".filter").innerHTML = Object.entries(GROUPS).map(([k, v]) => `<button type="button" data-g="${k}" aria-pressed="${k === "all"}">${v}</button>`).join("");
  $(".cards").innerHTML = PROJECTS.map((p) => `
    <article class="card" id="work-${p.id}" data-g="${p.group}">
      <a class="shots" href="${p.url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" style="background:${p.bg}">
        <img class="page" src="img/${p.id}.webp" loading="lazy" alt="">
        <img class="phone" src="img/${p.id}-phone.webp" width="520" height="1125" loading="lazy" alt="">
      </a>
      <div class="info">
        <h3>${p.name}</h3>
        <p class="kind">${p.kind}</p>
        <ul>${p.facts.map((f) => `<li>${f}</li>`).join("")}</ul>
        ${p.mark ? `<p class="mark">${p.mark}</p>` : ""}
        <a class="btn" href="${p.url}" target="_blank" rel="noopener" aria-label="Открыть сайт ${p.name}">Открыть сайт</a>
      </div>
    </article>`).join("");
  $(".services ul").innerHTML = SERVICES.map((s) => `<li><h3>${s.name}</h3>${s.see.length ? `<p>${s.see.map((id) => `<a href="#work-${id}">${byId[id].name}</a>`).join("")}</p>` : ""}</li>`).join("");

  /* ---------- Контакты: пустые поля не превращаются в мёртвые кнопки ---------- */
  const phone = CONFIG.whatsapp.replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, "+$1 $2 $3 $4 $5");
  const text = encodeURIComponent("Здравствуйте! Хочу обсудить сайт."), links = [
    CONFIG.whatsapp && ["Написать в WhatsApp", `https://wa.me/${CONFIG.whatsapp}?text=${text}`],
    CONFIG.tiktok && [`TikTok: @${CONFIG.tiktok}`, `https://www.tiktok.com/@${CONFIG.tiktok}`],
    CONFIG.instagram && [`Instagram: @${CONFIG.instagram}`, `https://instagram.com/${CONFIG.instagram}`],
    CONFIG.email && [CONFIG.email, `mailto:${CONFIG.email}`],
  ].filter(Boolean);
  $(".reach").innerHTML = links.length
    ? `<p>Расскажите, чем занимается компания и какой сайт нужен.</p><div class="actions">${links.map(([t, h], i) => `<a class="btn${i ? " ghost" : ""}" href="${h}" target="_blank" rel="noopener">${t}</a>`).join("")}</div>${CONFIG.whatsapp ? `<p class="phone-text">WhatsApp: ${phone}</p>` : ""}`
    : `<p>Ответьте на сообщение, в котором пришла эта ссылка: расскажите, чем занимается компания и какой сайт нужен.</p>`;
  $(".year").textContent = new Date().getFullYear();

  /* ---------- Первый экран: активная работа общая для обоих стилей ---------- */
  let cur = 0, timer, turn = 0;
  const show = (i) => {
    const half = N >> 1; turn -= ((i - cur + N + half) % N - half) * 360 / N; cur = i;   // кратчайшим путём
    $$("[data-i]").forEach((b) => b.toggleAttribute("data-on", +b.dataset.i === i));
    $(".points").style.setProperty("--t", `${turn}deg`);
    $$("[data-name]").forEach((g) => { const d = Math.abs((+g.dataset.name - i + N + half) % N - half); g.setAttribute("class", d === 0 ? "on" : d * 360 / N < 90 ? "is-low" : "is-up"); });
    const n = $(".now"); n.href = `#work-${PROJECTS[i].id}`; n.innerHTML = `<b>${PROJECTS[i].name}</b> <span>${PROJECTS[i].kind}</span>`;
  };
  const play = () => { clearInterval(timer); if (!calm) timer = setInterval(() => document.hidden || show((cur + 1) % N), 3200); };
  $$("[data-i]").forEach((b) => b.addEventListener("click", () => { +b.dataset.i === cur ? $(`#work-${PROJECTS[cur].id}`).scrollIntoView() : show(+b.dataset.i); play(); }));
  $(".slats").addEventListener("pointerover", (e) => { const b = e.target.closest("[data-i]"); if (b && e.pointerType === "mouse") { show(+b.dataset.i); clearInterval(timer); } });
  $(".stage").addEventListener("pointerleave", play);
  $(".stage").addEventListener("focusin", () => clearInterval(timer));
  // Орбиту можно крутить пальцем
  let sx = null; const orbit = $(".orbit");
  orbit.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  addEventListener("pointerup", (e) => { const d = sx === null ? 0 : e.clientX - sx; sx = null; if (Math.abs(d) > 30) { show((cur + (d > 0 ? 1 : -1) + N) % N); play(); } });
  addEventListener("pointercancel", () => { sx = null; });
  show(0); play();

  /* ---------- Переключение стиля: место на странице сохраняется ---------- */
  const paint = () => {
    const s = root.dataset.style;
    $$("[data-set]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.set === s));
    $('meta[name="theme-color"]').content = s === "blue" ? "#040a1c" : "#121213";
    if (s === "blue") stars();
  };
  const setStyle = (s) => {
    if (s === root.dataset.style) return;
    const mid = innerHeight / 3, el = $$(".card:not([hidden]), section").filter((e) => { const r = e.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }).pop(), r0 = el?.getBoundingClientRect(), k = r0 ? (mid - r0.top) / r0.height : 0;
    const run = () => {
      root.dataset.style = s; paint();
      if (el && scrollY > 10) { const r = el.getBoundingClientRect(); scrollBy({ top: r.top + r.height * k - mid, behavior: "instant" }); }
      pan();
    };
    document.startViewTransition && !calm ? document.startViewTransition(run) : run();
    try { localStorage.setItem("akra-style", s); } catch { /* хранилище закрыто: стиль просто не запомнится */ }
  };
  if (CONFIG.showSwitch) $$("[data-set]").forEach((b) => b.addEventListener("click", () => setStyle(b.dataset.set))); else $(".switch").remove();
  if (CONFIG.whatsapp && !CONFIG.showSwitch) $(".top").insertAdjacentHTML("beforeend", `<a class="btn mini" href="${links[0][1]}" target="_blank" rel="noopener">WhatsApp</a>`);

  /* ---------- Фильтр портфолио ---------- */
  $(".filter").addEventListener("click", (e) => {
    const g = e.target.dataset.g; if (!g) return;
    $$(".filter button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === g));
    $$(".card").forEach((c) => (c.hidden = g !== "all" && c.dataset.g !== g)); pan();
  });
  // Ссылка на работу, скрытую фильтром, сначала возвращает полный список
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#work-"]'); if (a && $(a.getAttribute("href"))?.hidden) $('[data-g="all"]').click(); }, true);

  /* ---------- Скриншот прокручивается вместе со страницей ---------- */
  const pan = () => {
    if (!calm) for (const s of $$(".card:not([hidden]) .shots")) {
      const r = s.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) continue;
      const img = $(".page", s), extra = img.offsetHeight - r.height, k = Math.min(1, Math.max(0, (innerHeight * .45 - r.top) / (innerHeight * .75)));
      img.style.transform = `translate3d(0,${-Math.max(0, Math.min(extra, r.height * 2.6)) * k}px,0)`;
    }
    const p = $(".process ol").getBoundingClientRect(); $(".process ol").style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * .75 - p.top) / Math.max(p.height, innerHeight * .4))));
  };
  let busy = false;
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(() => { busy = false; pan(); }); } }, { passive: true });
  addEventListener("resize", () => { pan(); if (root.dataset.style === "blue") stars(); });
  $$(".page").forEach((i) => i.addEventListener("load", pan));

  /* ---------- Звёзды: рисуются один раз, без постоянной анимации ---------- */
  let drawn = 0;
  function stars() {
    const c = $(".stars"), d = Math.min(2, devicePixelRatio), w = innerWidth, h = innerHeight; if (drawn === w) return; drawn = w;
    c.width = w * d; c.height = h * d; const x = c.getContext("2d"); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < w * h / 5200; i++) { const a = r(); x.fillStyle = `rgba(${a > .8 ? "140,195,255" : "215,230,255"},${.12 + r() * .55})`; x.beginPath(); x.arc(r() * w * d, r() * h * d, (.4 + a * a * .9) * d, 0, 7); x.fill(); }
  }

  /* ---------- Появление (Anime.js). Без библиотеки страница просто видна сразу ---------- */
  if (window.anime && !calm) {
    const { animate, stagger } = anime;
    animate(".hero h1 span", { translateY: ["18%", "0%"], opacity: [0, 1], delay: stagger(110), duration: 850, ease: "outExpo" });
    animate(".slats button", { translateY: [70, 0], opacity: [0, 1], delay: stagger(45), duration: 800, ease: "outExpo" });
    animate(".points img", { scale: [0, 1], delay: stagger(60, { start: 250 }), duration: 600, ease: "outBack" });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); animate(e.target, { translateY: [36, 0], opacity: [0, 1], duration: 700, ease: "outQuart", onComplete: () => { e.target.style.transform = ""; } }); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".card .info, .services li, .process li").forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) io.observe(e); });
  }
  paint(); pan();
}
