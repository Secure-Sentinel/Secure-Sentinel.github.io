{
  "use strict";
  const C = window.CONTENT;
  const S = window.SCADA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const REPO = "https://github.com/Secure-Sentinel/powerbi-portfolio/tree/main/";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CATS = { uretim: ["lamp--alarm", "Üretim ve maliyet"], veri: ["lamp--steel", "Veri ve BI"], dijital: ["lamp--ok", "Dijitalleşme"], altyapi: ["lamp--warn", "Altyapı ve otomasyon"] };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- nav + progress ----------
  const tog = $(".nav__toggle"), links = $("#navlinks");
  tog.addEventListener("click", () => { const o = links.classList.toggle("is-open"); tog.setAttribute("aria-expanded", o); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") links.classList.remove("is-open"); });
  $("#yr").textContent = new Date().getFullYear();
  const prog = $("#progress");
  const onScroll = () => { const h = document.documentElement; prog.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100 + "%"; };
  document.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- dialogs ----------
  $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));

  // ---------- counters ----------
  if (!reduced) $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count, pre = el.dataset.pre || "", suf = el.dataset.suf || "", t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });

  // ---------- toasts ----------
  const toasts = $("#toasts");
  function toast(html, action, ok) {
    const el = document.createElement("div");
    el.className = "toast" + (ok ? " toast--ok" : "");
    el.innerHTML = `<p>${html}</p>` + (action ? `<button type="button">${esc(action.label)}</button>` : "");
    if (action) el.querySelector("button").addEventListener("click", () => { action.fn(); el.remove(); });
    toasts.appendChild(el);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => el.remove(), 6500);
  }
  function goMachine(kod) {
    if (!S) return;
    S.select(kod);
    $("#scada").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  // ---------- hero live strip ----------
  if (S) {
    const GROUPS = [["Pres", ["PRS"]], ["Kesim", ["KSM"]], ["Matbaa ve dijital", ["MTB", "DJT"]], ["Montaj", ["MNT"]]];
    $("#plantRows").innerHTML = GROUPS.map(([lab, ists]) => {
      const ms = S.M.filter((m) => ists.includes(m.ist));
      return `<div class="row"><div class="row__l"><b>${lab}</b> · ${ms.length}</div><div class="tiles">${ms.map((m) =>
        `<button class="tile" type="button" data-k="${m.kod}" title="${esc(m.kod + " · " + m.ad)}" aria-label="${esc(m.kod)}"></button>`).join("")}</div></div>`;
    }).join("");
    const tiles = $$("#plantRows .tile");
    const paint = () => {
      const cnt = { RUN: 0, FAULT: 0, SETUP: 0, IDLE: 0 };
      tiles.forEach((b) => { const m = S.M.find((x) => x.kod === b.dataset.k); cnt[m.st]++; b.style.background = S.ST[m.st].renk; b.classList.toggle("f", m.st === "FAULT"); b.title = `${m.kod} · ${S.ST[m.st].ad}${m.reason ? " · " + m.reason : ""}`; });
      const act = S.M.filter((m) => m.s.run + m.s.down + m.s.setup > 1);
      const avg = act.reduce((s, m) => s + S.oee(m).O, 0) / (act.length || 1);
      const d = (k) => `<i style="background:${S.ST[k].renk}"></i>`;
      $("#plantStats").innerHTML = `<span>${d("RUN")}<b>${cnt.RUN}</b> çalışıyor</span><span>${d("FAULT")}<b>${cnt.FAULT}</b> arıza</span><span>${d("SETUP")}<b>${cnt.SETUP}</b> ayar</span><span>Ort. OEE <b>%${Math.round(avg * 100)}</b></span>`;
    };
    paint(); S.onTick(paint);
    $("#plantRows").addEventListener("click", (e) => { const b = e.target.closest(".tile"); if (b) goMachine(b.dataset.k); });

    let lastToast = 0;
    S.onFault((m, injected) => {
      const now = Date.now();
      if (!injected && (!S.isVisible() || now - lastToast < 8000)) return;
      lastToast = now;
      toast(`<b>${esc(m.kod)}</b> ${esc(m.reason)}${injected ? " · tetiklendi" : ""}`, { label: "Göster", fn: () => goMachine(m.kod) });
    });
  }

  // ---------- before / after ----------
  const ba = $("#ba"), baR = $("#baRange");
  const setX = (v) => { ba.style.setProperty("--x", v + "%"); baR.value = v; };
  baR.addEventListener("input", () => setX(+baR.value));
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      const keys = [[0, 50], [700, 22], [1500, 78], [2300, 50]], t0 = performance.now();
      const f = (t) => {
        const e = t - t0; let i = keys.findIndex((k) => k[0] > e); if (i === -1) { setX(50); return; }
        const [ta, va] = keys[i - 1], [tb, vb] = keys[i], k = (e - ta) / (tb - ta), s = k * k * (3 - 2 * k);
        setX(Math.round(va + (vb - va) * s)); requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }, { threshold: 0.6 });
    io.observe(ba);
  }

  // ---------- noticed -> fixed rows ----------
  $("#fixes").innerHTML = C.fixes.map((f) => `<li><button class="fix" type="button" data-case="${f.case}">
      <div class="fix__side fix__side--a"><span><i class="lamp lamp--alarm"></i>Fark ettik</span><p>${esc(f.a)}</p></div>
      <div class="fix__arrow" aria-hidden="true">→</div>
      <div class="fix__side fix__side--b"><span><i class="lamp lamp--ok"></i>Düzelttik</span><p>${esc(f.b)}</p></div>
    </button></li>`).join("");
  $("#fixes").addEventListener("click", (e) => { const b = e.target.closest(".fix"); if (b) openCase(b.dataset.case); });

  // ---------- case cards ----------
  const cards = $("#cards");
  cards.innerHTML = C.cases.map((c) => `
    <button class="card" type="button" data-cat="${c.cat}" data-id="${c.id}" aria-haspopup="dialog">
      <div class="card__top"><i class="lamp ${CATS[c.cat][0]}"></i>${esc(c.where)}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.short)}</p>
      <div class="tags">${c.tags.slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="card__metric">${esc(c.metric)}</div>
    </button>`).join("");
  $$(".chip").forEach((ch) => ch.addEventListener("click", () => {
    $$(".chip").forEach((x) => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
    ch.classList.add("is-on"); ch.setAttribute("aria-selected", "true");
    const f = ch.dataset.filter;
    $$(".card", cards).forEach((cd) => cd.classList.toggle("is-hidden", f !== "all" && cd.dataset.cat !== f));
  }));
  cards.addEventListener("click", (e) => { const b = e.target.closest(".card"); if (b) openCase(b.dataset.id); });

  const modal = $("#caseModal");
  let curCase = 0;
  function openCase(id) {
    const order = C.cases;
    curCase = Math.max(0, order.findIndex((x) => x.id === id));
    const c = order[curCase], prev = order[(curCase - 1 + order.length) % order.length], next = order[(curCase + 1) % order.length];
    $("#caseBody").innerHTML = `
      <p class="case__where"><i class="lamp ${CATS[c.cat][0]}"></i>${esc(c.where)} · ${esc(CATS[c.cat][1])}</p>
      <h2 id="caseTitle">${esc(c.title)}</h2>
      <div class="flow">
        <div class="flow__box flow__box--a"><h4><i class="lamp lamp--alarm"></i>Fark ettik</h4><p>${esc(c.problem)}</p></div>
        <div class="flow__arr" aria-hidden="true">→</div>
        <div class="flow__box"><h4><i class="lamp lamp--steel"></i>Müdahale</h4><p>${esc(c.approach)}</p></div>
        <div class="flow__arr" aria-hidden="true">→</div>
        <div class="flow__box flow__box--c"><h4><i class="lamp lamp--ok"></i>Sonuç</h4><p>${esc(c.result)}</p></div>
      </div>
      <div class="case__meta">
        <div><h4>Benim rolüm</h4><p>${esc(c.role)}</p></div>
        <div><h4>Araçlar</h4><div class="tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
      </div>
      <div class="case__nav">
        <button class="btn btn--ghost btn--sm" type="button" data-go="${prev.id}">← ${esc(prev.title)}</button>
        ${c.id === "scada" ? '<a class="btn btn--sm" href="#scada" data-close>Canlı demoya git</a>' : ""}
        <button class="btn btn--ghost btn--sm" type="button" data-go="${next.id}">${esc(next.title)} →</button>
      </div>`;
    if (!modal.open) modal.showModal();
  }
  modal.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openCase(b.dataset.go); });
  modal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") openCase(C.cases[(curCase + 1) % C.cases.length].id);
    if (e.key === "ArrowLeft") openCase(C.cases[(curCase - 1 + C.cases.length) % C.cases.length].id);
  });

  // ---------- portfolio ----------
  const tabs = $("#pfTabs"), view = $("#pfView"), lb = $("#lightbox");
  tabs.innerHTML = C.portfolio.map((p, i) => `<button role="tab" data-i="${i}" class="${i ? "" : "is-on"}" aria-selected="${!i}">${esc(p.name)}</button>`).join("");
  function showPf(i) {
    const p = C.portfolio[i];
    view.innerHTML = `
      <div class="pf__meta">
        <h3>${esc(p.name)}</h3>
        <p class="muted">${esc(p.desc)}</p>
        <div class="pf__nums"><div><b>${p.pages}</b>sayfa</div><div><b>${p.visuals}</b>görsel</div><div><b>${p.measures}</b>DAX ölçüsü</div></div>
        <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <a class="btn btn--sm btn--ghost" href="${REPO + p.folder}" rel="noopener">GitHub'da incele</a>
      </div>
      <div class="gallery">${p.imgs.map(([f, cap]) =>
        `<button type="button" data-src="assets/img/portfolio/p${p.id}-${f}.webp" data-cap="${esc(p.name + " · " + cap)}">
           <img src="assets/img/portfolio/p${p.id}-${f}.webp" alt="${esc(cap)}" loading="lazy"></button>`).join("")}</div>`;
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", tabs).forEach((x) => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
    b.classList.add("is-on"); b.setAttribute("aria-selected", "true"); showPf(+b.dataset.i);
  });
  view.addEventListener("click", (e) => {
    const b = e.target.closest(".gallery button"); if (!b) return;
    $("#lbImg").src = b.dataset.src; $("#lbImg").alt = b.dataset.cap; $("#lbCap").textContent = b.dataset.cap; lb.showModal();
  });
  showPf(0);

  // ---------- skills + timeline ----------
  $("#skills").innerHTML = C.skills.map(([h, xs]) => `<div class="skill"><h3>${esc(h)}</h3><div class="tags">${xs.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>`).join("");
  $("#timeline").innerHTML = C.timeline.map((t) => `
    <li class="tl"><div class="tl__h"><h3>${esc(t.role)}</h3><span>${esc(t.date)}</span></div>
      <div class="tl__co">${esc(t.co)}</div><ul>${t.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("");

  // ---------- recruiter quick view ----------
  const rq = $("#rq");
  $("#rqProj").innerHTML = C.featured.map((id) => { const c = C.cases.find((x) => x.id === id); return `<button type="button" data-case="${id}"><span>${esc(c.title)}</span><em>${esc(c.metric)}</em></button>`; }).join("");
  $("#rqProj").addEventListener("click", (e) => { const b = e.target.closest("[data-case]"); if (b) { rq.close(); openCase(b.dataset.case); } });
  let nudgeEl = null;
  const closeNudge = () => { if (nudgeEl) { nudgeEl.remove(); nudgeEl = null; } };
  $$("[data-open-rq]").forEach((b) => b.addEventListener("click", () => { closeNudge(); store.set("rqSeen", "1"); rq.showModal(); }));
  $("#rqCopy").addEventListener("click", async (e) => {
    const url = location.origin + location.pathname;
    try { await navigator.clipboard.writeText(url); e.target.textContent = "Kopyalandı ✓"; } catch (err) { e.target.textContent = url; }
    setTimeout(() => { e.target.textContent = "Linki kopyala"; }, 2500);
  });
  if (!store.get("rqSeen")) setTimeout(() => {
    if (store.get("rqSeen") || document.querySelector("dialog[open]")) return;
    nudgeEl = document.createElement("div");
    nudgeEl.className = "nudge"; nudgeEl.setAttribute("role", "status");
    nudgeEl.innerHTML = `<b>İşe alımda mısınız?</b><br>Roller, konum, sonuçlar ve CV tek ekranda.<button type="button" aria-label="Kapat">×</button>`;
    nudgeEl.querySelector("button").addEventListener("click", () => { store.set("rqSeen", "1"); closeNudge(); });
    document.body.appendChild(nudgeEl);
    setTimeout(closeNudge, 11000);
  }, 9000);

  // ---------- SCADA: inject + guided tour ----------
  if (S) {
    $("#scInject").addEventListener("click", () => { const m = S.injectFault(); if (m) { S.select(m.kod); } });
    const STEPS = [
      { el: () => S.runFirstOnFloor(), t: "Makineyi inceleyin", d: "Bir makinenin üzerine gelin ya da dokunun: iş emri, ürün, ilerleme ve OEE görünür. Tıklayınca sağda ayrıntı açılır." },
      { el: () => $("#scFaultPanel"), t: "Arızalar öne çıkar", d: "Kırmızı yanıp sönen makineler arızada. Listeden birine tıklayınca ilgili kat açılır ve makine seçilir; süre dakika dakika işler." },
      { el: () => $("#scDetail"), t: "OEE kırılımı", d: "Kullanılabilirlik × performans × kalite. Son olaylar makinenin kalıp değişimi, arıza ve üretim geçmişini gösterir." },
      { el: () => $("#scInject"), t: "Siz deneyin", d: "Bir arıza tetikleyin: bildirim düşer, makine kırmızıya döner, KPI'lar ve olay akışı anında güncellenir." }
    ];
    let step = -1, coach = null, spot = null;
    const endTour = () => { step = -1; coach && coach.remove(); spot && spot.remove(); coach = spot = null; store.set("tourDone", "1"); window.removeEventListener("resize", place); };
    function place() {
      if (step < 0 || !coach) return;
      const el = STEPS[step].el(); if (!el) return;
      const r = el.getBoundingClientRect(), sx = window.scrollX, sy = window.scrollY, pad = 6;
      Object.assign(spot.style, { left: r.left + sx - pad + "px", top: r.top + sy - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
      const w = coach.offsetWidth, h = coach.offsetHeight, vw = document.documentElement.clientWidth;
      const below = r.bottom + h + 24 < window.innerHeight || r.top < h + 24;
      const left = Math.min(Math.max(16, r.left + sx + Math.min(r.width / 2, 120) - 40), vw - w - 16 + sx);
      coach.dataset.side = below ? "below" : "above";
      coach.style.left = left + "px";
      coach.style.top = (below ? r.bottom + sy + 14 : r.top + sy - h - 14) + "px";
      coach.style.setProperty("--ax", Math.min(w - 24, Math.max(12, r.left + sx + Math.min(r.width / 2, 120) - left - 7)) + "px");
    }
    function show(i) {
      step = i;
      const s = STEPS[i], el = s.el(); if (!el) { endTour(); return; }
      if (!spot) { spot = document.createElement("div"); spot.className = "spot"; document.body.appendChild(spot); }
      if (!coach) { coach = document.createElement("div"); coach.className = "coach"; coach.setAttribute("role", "dialog"); document.body.appendChild(coach); window.addEventListener("resize", place); }
      coach.innerHTML = `<h5>${esc(s.t)}</h5><p>${esc(s.d)}</p><div class="coach__foot"><small>${i + 1} / ${STEPS.length}</small><div>
        <button class="btn btn--ghost btn--sm" type="button" data-x>${i ? "Geri" : "Geç"}</button>
        <button class="btn btn--sm" type="button" data-n>${i === STEPS.length - 1 ? "Arıza tetikle" : "İleri"}</button></div></div>`;
      coach.querySelector("[data-n]").addEventListener("click", () => {
        if (i === STEPS.length - 1) { endTour(); const m = S.injectFault(); if (m) S.select(m.kod); }
        else { if (i === 0) { const k = el.closest(".m"); if (k) S.select(k.dataset.k); } show(i + 1); }
      });
      coach.querySelector("[data-x]").addEventListener("click", () => (i ? show(i - 1) : endTour()));
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      place(); setTimeout(place, 450);
    }
    $("#scTour").addEventListener("click", () => show(0));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && step >= 0) endTour(); });
    document.addEventListener("scroll", () => { if (step >= 0) place(); }, { passive: true });

    if (!store.get("tourDone") && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return; io.disconnect();
        setTimeout(() => {
          if (step >= 0 || document.querySelector("dialog[open]")) return;
          toast("<b>İlk kez mi?</b> 4 adımlık turla ekranı tanıyın.", { label: "Turu başlat", fn: () => show(0) }, true);
        }, 1200);
      }, { threshold: 0.35 });
      io.observe($("#scadaApp"));
    }
  }
}
