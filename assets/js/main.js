{
  "use strict";
  const EN = window.LANG === "en";
  const C = EN && window.CONTENT_EN ? window.CONTENT_EN : window.CONTENT;
  const U = window.UI;
  const S = window.SCADA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const REPO = "https://github.com/Secure-Sentinel/powerbi-portfolio/tree/main/";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LOC = EN ? "en-US" : "tr-TR";
  const CATS = { uretim: "lamp--alarm", veri: "lamp--steel", dijital: "lamp--ok", altyapi: "lamp--warn" };
  const CATN = EN ? { uretim: "Production and cost", veri: "Data and BI", dijital: "Digitalization", altyapi: "Infrastructure and automation" }
                  : { uretim: "Üretim ve maliyet", veri: "Veri ve BI", dijital: "Dijitalleşme", altyapi: "Altyapı ve otomasyon" };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- nav, theme, language, progress ----------
  const tog = $(".nav__toggle"), links = $("#navlinks");
  tog.addEventListener("click", () => { const o = links.classList.toggle("is-open"); tog.setAttribute("aria-expanded", o); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") links.classList.remove("is-open"); });
  $("#yr").textContent = new Date().getFullYear();
  $("#langBtn").addEventListener("click", () => store.set("lang", EN ? "tr" : "en"));
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (document.documentElement.dataset.theme || (mq.matches ? "dark" : "light")) === "dark";
  const MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const SUN = '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>';
  const themeBtn = $("#themeBtn");
  const paintTheme = () => { const d = isDark(); themeBtn.querySelector("svg").innerHTML = d ? SUN : MOON; themeBtn.setAttribute("aria-label", d ? U.themeLight : U.themeDark); };
  themeBtn.addEventListener("click", () => { const t = isDark() ? "light" : "dark"; document.documentElement.dataset.theme = t; store.set("theme", t); paintTheme(); });
  mq.addEventListener && mq.addEventListener("change", paintTheme);
  paintTheme();
  const prog = $("#progress");
  const onScroll = () => { const h = document.documentElement; prog.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100 + "%"; };
  document.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));

  if (EN) $$(".figs b").forEach((b) => { if (b.textContent.trim() === "~%12") b.textContent = "~12%"; });
  if (EN) $$("[data-pre]").forEach((el) => { if (el.dataset.pre.includes("%")) { el.dataset.pre = el.dataset.pre.replace("%", ""); el.dataset.suf = "%" + (el.dataset.suf || ""); } });
  if (!reduced) $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count, pre = el.dataset.pre || "", suf = el.dataset.suf || "", t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });

  function goMachine(kod) {
    if (!S) return;
    S.select(kod);
    $("#scada").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  // ---------- hero live strip ----------
  if (S) {
    const GROUPS = [["PRS"], ["KSM"], ["MTB", "DJT"], ["MNT"]];
    $("#plantRows").innerHTML = GROUPS.map((ists, gi) => {
      const ms = S.M.filter((m) => ists.includes(m.ist));
      return `<div class="row"><div class="row__l"><b>${U.groups[gi]}</b> · ${ms.length}</div><div class="tiles">${ms.map((m) =>
        `<button class="tile" type="button" data-k="${m.kod}" aria-label="${esc(m.kod)}"></button>`).join("")}</div></div>`;
    }).join("");
    const tiles = $$("#plantRows .tile");
    const byK = Object.fromEntries(S.M.map((m) => [m.kod, m]));
    const paint = () => {
      const cnt = { RUN: 0, FAULT: 0, SETUP: 0, IDLE: 0 };
      tiles.forEach((b) => {
        const m = byK[b.dataset.k]; cnt[m.st]++;
        b.style.background = S.ST[m.st].renk; b.classList.toggle("f", m.st === "FAULT");
        b.title = `${m.kod} · ${S.tn(m.ad)} · ${S.ST[m.st].ad}${m.reason ? " · " + S.tf(m.reason) : ""}`;
      });
      const act = S.M.filter((m) => m.s.run + m.s.down + m.s.setup > 1);
      const avg = act.reduce((s, m) => s + S.oee(m).O, 0) / (act.length || 1);
      const d = (k) => `<i style="background:${S.ST[k].renk}"></i>`;
      $("#plantStats").innerHTML = `<span>${d("RUN")}<b>${cnt.RUN}</b> ${U.running}</span><span>${d("FAULT")}<b>${cnt.FAULT}</b> ${U.faults}</span><span>${d("SETUP")}<b>${cnt.SETUP}</b> ${U.setup}</span><span>${U.avgOee} <b>${Math.round(avg * 100)}%</b></span>`;
    };
    paint(); S.onTick(paint);
    $("#plantRows").addEventListener("click", (e) => { const b = e.target.closest(".tile"); if (b) goMachine(b.dataset.k); });
  }

  // ---------- before / after ----------
  const ba = $("#ba"), baR = $("#baRange");
  const setX = (v) => { ba.style.setProperty("--x", v + "%"); baR.value = v; };
  baR.addEventListener("input", () => setX(+baR.value));
  if (!reduced && "IntersectionObserver" in window) {
    const ioBa = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return; ioBa.disconnect();
      const keys = [[0, 50], [700, 22], [1500, 78], [2300, 50]], t0 = performance.now();
      const f = (t) => {
        const e = t - t0, i = keys.findIndex((k) => k[0] > e); if (i === -1) { setX(50); return; }
        const [ta, va] = keys[i - 1], [tb, vb] = keys[i], k = (e - ta) / (tb - ta), s = k * k * (3 - 2 * k);
        setX(Math.round(va + (vb - va) * s)); requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }, { threshold: 0.6 });
    ioBa.observe(ba);
  }

  // ---------- noticed -> fixed ----------
  $("#fixes").innerHTML = C.fixes.map((f) => `<li><button class="fix" type="button" data-case="${f.case}">
      <div class="fix__side fix__side--a"><span><i class="lamp lamp--alarm"></i>${U.noticed}</span><p>${esc(f.a)}</p></div>
      <div class="fix__arrow" aria-hidden="true">→</div>
      <div class="fix__side fix__side--b"><span><i class="lamp lamp--ok"></i>${U.fixed}</span><p>${esc(f.b)}</p></div>
    </button></li>`).join("");
  $("#fixes").addEventListener("click", (e) => { const b = e.target.closest(".fix"); if (b) openCase(b.dataset.case); });
  $$("[data-case-open]").forEach((b) => b.addEventListener("click", () => openCase(b.dataset.caseOpen)));

  // ---------- cases ----------
  const cards = $("#cards");
  cards.innerHTML = C.cases.map((c) => `
    <button class="card" type="button" data-cat="${c.cat}" data-id="${c.id}" aria-haspopup="dialog">
      <div class="card__top"><i class="lamp ${CATS[c.cat]}"></i>${esc(c.where)}</div>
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


  // ---------- core logic per case (simplified, shown in the case modal) ----------
  const LG = {
    enerji: { sql: `-- ${EN ? "kWh per furnace by shift and team, compared with the furnace's own median" : "Ocak başına vardiya ve ekip bazında kWh, ocağın kendi medyanıyla kıyas"}
WITH t AS (
  SELECT e.OcakNo, v.Vardiya, v.Ekip,
         SUM(e.kWh) / NULLIF(SUM(e.ErgitilenTon), 0) AS kWhTon
  FROM   dbo.ENERJI_OKUMA AS e          -- ${EN ? "PLC -> RS232 -> SQL, every minute" : "PLC -> RS232 -> SQL, dakikalık"}
  JOIN   dbo.VARDIYA_PLAN AS v
         ON e.Zaman BETWEEN v.Baslangic AND v.Bitis
  GROUP  BY e.OcakNo, v.Vardiya, v.Ekip
)
SELECT *, kWhTon / AVG(kWhTon) OVER (PARTITION BY OcakNo) AS Sapma
FROM   t
ORDER  BY Sapma DESC;   -- ${EN ? "a coil with persistently high deviation is suspect" : "sürekli yüksek sapan bobin şüpheli"}`,
      notes: EN ? ["Energy per tonne melted, not raw kWh: output changes would hide the fault otherwise.", "Shift and team are joined from the shift plan, so behaviour and equipment can be told apart."]
                : ["Ham kWh değil, ergitilen ton başına enerji: yoksa üretim değişimi arızayı gizler.", "Vardiya ve ekip, vardiya planından eşleşir; böylece davranış ile ekipman ayrılır."] },
    fiyat: { sql: `-- ${EN ? "Cost model I defined for the quotation tool (pseudocode)" : "Teklif aracı için tanımladığım maliyet modeli (sözde kod)"}
SacMaliyet   = AcinimM2(Kalip) * Kalinlik * Yogunluk * SacKgFiyat
BaskiMaliyet = RenkSayisi * RenkBirimMaliyet + Lak + Kabartma
Iscilik      = Sum(IstasyonSureDk * DkMaliyet)        -- ${EN ? "per station" : "istasyon bazında"}
FirePayi     = (SacMaliyet + BaskiMaliyet) * KalipFireOrani
BirimMaliyet = SacMaliyet + BaskiMaliyet + Iscilik + FirePayi + Opsiyonlar
Teklif       = BirimMaliyet * (1 + KarMarji) * AdetKademesi(Adet)`,
      notes: EN ? ["Every die's dimensions, volume and unit weight were entered once; quotes reuse them.", "I owned the model, the business rules and acceptance criteria; the code was written by the developer."]
                : ["Her kalıbın ölçü, hacim ve birim ağırlığı bir kez girildi; teklifler bunu kullanıyor.", "Model, iş kuralları ve kabul kriterleri bendeydi; kodu geliştirici yazdı."] },
    rs: { sql: `-- ${EN ? "One fact view replaces dozens of Excel queries (star schema)" : "Onlarca Excel sorgusunun yerini tek olgu görünümü aldı (yıldız şema)"}
CREATE VIEW dbo.F_SATIS AS
SELECT h.FATIRS_NO, h.TARIH, h.CARI_KOD, h.STOK_KOD,
       h.STHAR_GCMIK AS Miktar,
       h.STHAR_GCMIK * h.STHAR_NF AS NetTutar
FROM   dbo.TBLSTHAR AS h
WHERE  h.STHAR_GCKOD = 'C'           -- ${EN ? "outgoing = sales" : "çıkış = satış"}
  AND  h.STHAR_HTUR IN ('J', 'K');`,
      notes: EN ? ["Dimensions (customer, product, date) are separate tables; Power BI only joins keys.", "The report server refreshes on a schedule, so no one runs heavy queries in Excel."]
                : ["Boyutlar (cari, stok, tarih) ayrı tablolar; Power BI yalnızca anahtarları birleştirir.", "Report Server zamanlanmış yenileniyor; kimse Excel'de ağır sorgu çalıştırmıyor."] },
    firetakip: { sql: `-- ${EN ? "Entry is a choice, not free text: the app only offers valid combinations" : "Giriş serbest metin değil seçim: uygulama yalnızca geçerli kombinasyonları sunar"}
SELECT m.MakineKodu, s.SebepKodu, s.SebepAdi
FROM   dbo.MAKINE        AS m
JOIN   dbo.MAKINE_SEBEP  AS ms ON ms.MakineId = m.Id
JOIN   dbo.FIRE_SEBEP    AS s  ON s.Id = ms.SebepId
WHERE  m.HatKodu = @Hat AND s.Aktif = 1;
-- ${EN ? "saved row: date, shift, master, machine, cause, quantity" : "kaydedilen satır: tarih, vardiya, usta, makine, sebep, adet"}`,
      notes: EN ? ["The old Excel had the same machine written three ways; a pick list made it one source.", "Fewer fields means faster entry, which mattered most to the people using it."]
                : ["Eski Excel'de aynı makine üç farklı yazımla vardı; seçim listesi tek kaynak yaptı.", "Az alan, hızlı giriş demek; kullananlar için en önemli fark buydu."] },
    erp: { sql: `-- ${EN ? "ABC classification of dies by cumulative revenue share" : "Kalıpların kümülatif ciro payına göre ABC sınıflandırması"}
WITH c AS (
  SELECT KalipKodu, SUM(NetTutar) AS Ciro
  FROM   dbo.F_SATIS
  WHERE  TARIH >= DATEADD(MONTH, -12, GETDATE())
  GROUP  BY KalipKodu
)
SELECT KalipKodu, Ciro,
       SUM(Ciro) OVER (ORDER BY Ciro DESC) * 1.0 / SUM(Ciro) OVER () AS KumPay,
       CASE WHEN SUM(Ciro) OVER (ORDER BY Ciro DESC) * 1.0 / SUM(Ciro) OVER () <= 0.80 THEN 'A'
            WHEN SUM(Ciro) OVER (ORDER BY Ciro DESC) * 1.0 / SUM(Ciro) OVER () <= 0.95 THEN 'B'
            ELSE 'C' END AS Sinif
FROM   c;`,
      notes: EN ? ["Class A dies were candidates for the robot investment; dead dies fed the MOQ decision."]
                : ["A sınıfı kalıplar robot yatırımına aday oldu; ölü kalıplar minimum sipariş kararına girdi."] },
    fire: { link: "#fire-matrisi", notes: EN ? ["Product x week matrix of scrap rates, with cause, shift, team and machine on hover.", "Each week's planned products were ranked by a weighted average of their last six weeks; that ranking was the meeting agenda."]
                : ["Ürün x hafta fire oranı matrisi; üzerine gelince sebep, vardiya, ekip ve makine.", "Haftalık plandaki ürünler son 6 haftanın ağırlıklı ortalamasıyla sıralandı; bu sıralama toplantının gündemiydi."] },
    scada: { link: "#sql", notes: EN ? ["OEE = availability × performance × quality, computed from ERP work-order and fault entries."] : ["OEE = kullanılabilirlik × performans × kalite; ERP iş emri ve arıza kayıtlarından hesaplanır."] }
  };
  function logicHtml(id) {
    const g = LG[id]; if (!g) return "";
    const hlx = (t) => window.hlSQL(t);
    return `<div class="case__logic"><h4>${EN ? "Core logic" : "Ana mantık"}</h4>
      ${g.sql ? `<pre class="code">${hlx(g.sql)}</pre>` : ""}
      ${g.notes ? `<ul>${g.notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.link ? `<p style="margin:10px 0 0"><a class="btn btn--sm" href="${g.link}" data-close>${g.link === "#sql" ? (EN ? "See the SQL behind the screen" : "Ekranın arkasındaki SQL'e git") : (EN ? "Open the scrap matrix" : "Fire matrisini aç")}</a></p>` : ""}
    </div>`;
  }

  const modal = $("#caseModal");
  let curCase = 0;
  function openCase(id) {
    const L = C.cases;
    curCase = Math.max(0, L.findIndex((x) => x.id === id));
    const c = L[curCase], prev = L[(curCase - 1 + L.length) % L.length], next = L[(curCase + 1) % L.length];
    $("#caseBody").innerHTML = `
      <p class="case__where"><i class="lamp ${CATS[c.cat]}"></i>${esc(c.where)} · ${esc(CATN[c.cat])}</p>
      <h2 id="caseTitle">${esc(c.title)}</h2>
      <div class="flow">
        <div class="flow__box flow__box--a"><h4><i class="lamp lamp--alarm"></i>${U.noticed}</h4><p>${esc(c.problem)}</p></div>
        <div class="flow__arr" aria-hidden="true">→</div>
        <div class="flow__box"><h4><i class="lamp lamp--steel"></i>${U.intervention}</h4><p>${esc(c.approach)}</p></div>
        <div class="flow__arr" aria-hidden="true">→</div>
        <div class="flow__box flow__box--c"><h4><i class="lamp lamp--ok"></i>${U.result}</h4><p>${esc(c.result)}</p></div>
      </div>
      <div class="case__meta">
        <div><h4>${U.role}</h4><p>${esc(c.role)}</p></div>
        <div><h4>${U.tools}</h4><div class="tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
      </div>
      ${logicHtml(c.id)}
      <div class="case__nav">
        <button class="btn btn--ghost btn--sm" type="button" data-go="${prev.id}">← ${esc(prev.title)}</button>
        ${c.id === "scada" ? `<a class="btn btn--sm btn--ghost" href="#scada" data-close>${U.toDemo}</a>` : ""}
        <button class="btn btn--ghost btn--sm" type="button" data-go="${next.id}">${esc(next.title)} →</button>
      </div>`;
    if (!modal.open) modal.showModal();
  }
  modal.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openCase(b.dataset.go); });
  modal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") openCase(C.cases[(curCase + 1) % C.cases.length].id);
    if (e.key === "ArrowLeft") openCase(C.cases[(curCase - 1 + C.cases.length) % C.cases.length].id);
  });

  // ---------- SQL behind the screen ----------
  if (S) {
    const Q = [
      { id: "faults", tab: EN ? "Active faults" : "Aktif arızalar", sql:
`-- ${EN ? "Machines currently down, longest first" : "Şu an duran makineler, en uzun süre önce"}
SELECT m.MakineKodu,
       a.ArizaAdi,
       DATEDIFF(MINUTE, a.Baslangic, GETDATE()) AS SureDk
FROM   dbo.VW_ARIZA      AS a
JOIN   dbo.TBLMRPMAKINE  AS m ON m.INCKEYNO = a.MakineNo
WHERE  a.DevamEdiyor = 1
ORDER  BY SureDk DESC;`,
        run: () => {
          const now = S.now();
          return { cols: ["MakineKodu", "ArizaAdi", "SureDk"], num: [2],
            rows: S.M.filter((m) => m.st === "FAULT").sort((a, b) => a.since - b.since).map((m) => [m.kod, S.tf(m.reason), now - m.since]) };
        } },
      { id: "oee", tab: EN ? "Lowest OEE" : "En düşük OEE", sql:
`-- ${EN ? "OEE = availability x performance x quality, last 8 hours" : "OEE = kullanılabilirlik x performans x kalite, son 8 saat"}
WITH s AS (
  SELECT MakineKodu,
         SUM(CalismaDk)    * 1.0 / NULLIF(SUM(PlanliDk), 0)     AS Kul,
         SUM(UretilenAdet) * 1.0 / NULLIF(SUM(IdealAdet), 0)    AS Perf,
         SUM(SaglamAdet)   * 1.0 / NULLIF(SUM(UretilenAdet), 0) AS Kalite
  FROM   dbo.VW_URETIM_VERI_OEE
  WHERE  KayitZamani >= DATEADD(HOUR, -8, GETDATE())
  GROUP  BY MakineKodu
)
SELECT TOP (5) MakineKodu, Kul, Perf, Kalite,
       Kul * Perf * Kalite AS OEE
FROM   s
ORDER  BY OEE ASC;`,
        run: () => {
          const p = (x) => (x * 100).toFixed(1) + "%";
          const rows = S.M.filter((m) => m.s.run + m.s.down + m.s.setup > 5).map((m) => [m, S.oee(m)]).sort((a, b) => a[1].O - b[1].O).slice(0, 5)
            .map(([m, o]) => [m.kod, p(o.A), p(o.P), p(o.Q), p(o.O)]);
          return { cols: ["MakineKodu", "Kul", "Perf", "Kalite", "OEE"], num: [1, 2, 3, 4], rows };
        } },
      { id: "hourly", tab: EN ? "Hourly output" : "Saatlik üretim", sql:
`-- ${EN ? "Output and scrap rate per hour, last 6 hours" : "Saat bazında üretim ve fire oranı, son 6 saat"}
SELECT DATEPART(HOUR, KayitZamani)                 AS Saat,
       SUM(SaglamAdet)                             AS Uretim,
       SUM(FireAdet)                               AS Fire,
       CAST(100.0 * SUM(FireAdet)
            / NULLIF(SUM(SaglamAdet + FireAdet), 0)
            AS DECIMAL(5, 2))                      AS FireYuzde
FROM   dbo.VW_URETIM_SAATLIK
WHERE  KayitZamani >= DATEADD(HOUR, -6, GETDATE())
GROUP  BY DATEPART(HOUR, KayitZamani)
ORDER  BY Saat DESC;`,
        run: () => {
          const h = S.hourIdx(), rows = [];
          for (let i = h; i > h - 6; i--) {
            const b = S.hourly[i]; if (!b) continue;
            rows.push([String(new Date(i * 3600e3).getHours()).padStart(2, "0"), Math.round(b.good).toLocaleString(LOC), Math.round(b.scrap).toLocaleString(LOC),
              (b.good + b.scrap ? (100 * b.scrap / (b.good + b.scrap)) : 0).toFixed(2)]);
          }
          return { cols: ["Saat", "Uretim", "Fire", "FireYuzde"], num: [1, 2, 3], rows };
        } }
    ];
    const hl = window.hlSQL;
    let qi = 0;
    const tabs = $("#sqlTabs");
    tabs.innerHTML = Q.map((q, i) => `<button role="tab" data-i="${i}" class="${i ? "" : "is-on"}" aria-selected="${!i}">${esc(q.tab)}</button>`).join("");
    function runQ() {
      const t0 = performance.now(), r = Q[qi].run(), ms = (performance.now() - t0).toFixed(1);
      $("#sqlRes").innerHTML = `<thead><tr>${r.cols.map((c, j) => `<th class="${r.num.includes(j) ? "r" : ""}">${c}</th>`).join("")}</tr></thead><tbody>${
        r.rows.length ? r.rows.map((row) => `<tr>${row.map((v, j) => `<td class="${r.num.includes(j) ? "r" : ""}">${esc(v)}</td>`).join("")}</tr>`).join("")
        : `<tr><td colspan="${r.cols.length}">${EN ? "(0 rows) no active faults right now" : "(0 satır) şu an aktif arıza yok"}</td></tr>`}</tbody>`;
      $("#sqlRows").textContent = `${r.rows.length} ${EN ? "rows" : "satır"}`;
      $("#sqlTime").textContent = `${ms} ms`;
    }
    function showQ(i) { qi = i; $("#sqlCode").innerHTML = hl(Q[i].sql); runQ(); }
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", tabs).forEach((x) => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
      b.classList.add("is-on"); b.setAttribute("aria-selected", "true"); showQ(+b.dataset.i);
    });
    showQ(0);
    S.onTick(() => { if (S.isVisible()) runQ(); });
  }

  // ---------- calculator ----------
  {
    const money = new Intl.NumberFormat(LOC, { style: "currency", currency: "TRY", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
    const money2 = new Intl.NumberFormat(LOC, { style: "currency", currency: "TRY", currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2 });
    const num = new Intl.NumberFormat(LOC, { maximumFractionDigits: 1 });
    const F = [
      { id: "prod", l: EN ? "Monthly output (pcs)" : "Aylık üretim (adet)", min: 100000, max: 5000000, step: 50000, v: 1200000, f: (x) => num.format(x) },
      { id: "cost", l: EN ? "Unit cost" : "Birim maliyet", min: 1, max: 100, step: 0.5, v: 12, f: (x) => money2.format(x) },
      { id: "scrap", l: EN ? "Current scrap rate" : "Mevcut fire oranı", min: 0.5, max: 10, step: 0.1, v: 3.5, f: (x) => "%" + num.format(x) },
      { id: "red", l: EN ? "Scrap reduction target" : "Fireyi ne kadar azaltırız?", min: 5, max: 50, step: 1, v: 20, f: (x) => "%" + x, s: EN ? "relative; 20% means 3.5% becomes 2.8%" : "göreli; %20, %3,5'in %2,8'e inmesi demek" },
      { grp: EN ? "Energy" : "Enerji" },
      { id: "bill", l: EN ? "Monthly energy bill" : "Aylık enerji faturası", min: 100000, max: 10000000, step: 50000, v: 1500000, f: (x) => money.format(x) },
      { id: "save", l: EN ? "Energy saving" : "Enerji tasarrufu", min: 0, max: 20, step: 0.5, v: 8, f: (x) => "%" + num.format(x), s: EN ? "my energy project reached about 12%" : "enerji projemde yaklaşık %12'ye ulaşıldı" }
    ];
    if (EN) F.forEach((x) => { if (x.f && x.id !== "prod" && x.id !== "cost" && x.id !== "bill") { const g = x.f; x.f = (v) => g(v).replace(/^%(.*)$/, "$1%"); } });
    const box = $("#calcIn");
    box.innerHTML = `<div class="calc__grp" style="border:0;padding:0">${EN ? "Scrap" : "Fire"}</div>` + F.map((x) => x.grp ? `<div class="calc__grp">${x.grp}</div>` :
      `<div class="fld"><label for="c-${x.id}">${x.l}<output id="o-${x.id}" for="c-${x.id}"></output></label>
        <input type="range" id="c-${x.id}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}">${x.s ? `<small>${x.s}</small>` : ""}</div>`).join("");
    const val = (id) => +$("#c-" + id).value;
    function calc() {
      F.forEach((x) => { if (x.id) $("#o-" + x.id).textContent = x.f(val(x.id)); });
      const a = val("prod") * val("cost") * (val("scrap") / 100) * (val("red") / 100) * 12;
      const b = val("bill") * (val("save") / 100) * 12, tot = a + b;
      $("#cBig").textContent = money.format(tot);
      $("#cA").style.width = (tot ? (a / tot) * 100 : 0) + "%";
      $("#cB").style.width = (tot ? (b / tot) * 100 : 0) + "%";
      $("#cLeg").innerHTML = `<span><i style="background:var(--alarm)"></i>${EN ? "Scrap" : "Fire"} <b>${money.format(a)}</b></span><span><i style="background:var(--steel)"></i>${EN ? "Energy" : "Enerji"} <b>${money.format(b)}</b></span>`;
      const P = (x) => (EN ? num.format(x) + "%" : "%" + num.format(x));
      $("#cSum").innerHTML = `${EN ? "Scrap" : "Fire"}: ${num.format(val("prod"))} × ${money2.format(val("cost"))} × ${P(val("scrap"))} × ${P(val("red"))} × 12 = ${money.format(a)}<br>` +
        `${EN ? "Energy" : "Enerji"}: ${money.format(val("bill"))} × ${P(val("save"))} × 12 = ${money.format(b)}<br>` +
        `<span style="color:var(--muted)">${EN ? "Illustrative estimate; excludes tax and investment cost." : "Örnek hesap; vergi ve yatırım maliyeti dahil değildir."}</span>`;
    }
    box.addEventListener("input", calc); calc();
  }

  // ---------- portfolio ----------
  const tabs = $("#pfTabs"), view = $("#pfView"), lb = $("#lightbox");
  tabs.innerHTML = C.portfolio.map((p, i) => `<button role="tab" data-i="${i}" class="${i ? "" : "is-on"}" aria-selected="${!i}">${esc(p.name)}</button>`).join("");
  function showPf(i) {
    const p = C.portfolio[i];
    view.innerHTML = `
      <div class="pf__meta">
        <h3>${esc(p.name)}</h3>
        <p class="muted">${esc(p.desc)}</p>
        <div class="pf__nums"><div><b>${p.pages}</b>${U.pages}</div><div><b>${p.visuals}</b>${U.visuals}</div><div><b>${p.measures}</b>${U.measures}</div></div>
        <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <a class="btn btn--sm btn--ghost" href="${REPO + p.folder}" rel="noopener">${U.github}</a>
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

  $("#skills").innerHTML = C.skills.map(([h, xs]) => `<div class="skill"><h3>${esc(h)}</h3><div class="tags">${xs.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>`).join("");
  $("#timeline").innerHTML = C.timeline.map((t) => `
    <li class="tl"><div class="tl__h"><h3>${esc(t.role)}</h3><span>${esc(t.date)}</span></div>
      <div class="tl__co">${esc(t.co)}</div><ul>${t.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("");

  // ---------- section pager (one page per scroll) ----------
  {
    const secs = $$("main > section");
    const NAMES = EN ? ["Home", "Notice – Fix", "Projects", "Scrap matrix", "Web SCADA", "Calculator", "Power BI", "Experience", "Contact"]
                     : ["Giriş", "Fark Et – Düzelt", "Projeler", "Fire matrisi", "Web SCADA", "Hesaplayıcı", "Power BI", "Deneyim", "İletişim"];
    secs.forEach((s, i) => { if (!s.id) s.id = i ? "s" + i : "giris"; });
    const pg = document.createElement("nav");
    pg.className = "pager"; pg.setAttribute("aria-label", EN ? "Sections" : "Bölümler");
    pg.innerHTML = secs.map((s, i) => `<a href="#${s.id}"><span>${NAMES[i] || s.id}</span></a>`).join("");
    document.body.appendChild(pg);
    const dots = $$("a", pg);
    // wheel paging: native scroll inside a tall section, one jump at section edges
    const pageMq = window.matchMedia("(min-width: 901px) and (min-height: 640px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const NAV = 61;
    let lock = false, jumpT = 0, lastWheel = 0;
    window.addEventListener("wheel", (e) => {
      const t = performance.now(), gap = t - lastWheel; lastWheel = t;
      if (!pageMq.matches || e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || document.querySelector("dialog[open]")) return;
      if (lock) { if (t - jumpT > 650 && gap > 220) lock = false; else { e.preventDefault(); return; } }
      const dir = e.deltaY > 0 ? 1 : -1;
      const inner = e.target.closest && e.target.closest(".fm__scroll, .res, .log, .faults, .scada__side, .code");
      if (inner && inner.scrollHeight > inner.clientHeight + 1 && (dir > 0 ? inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1 : inner.scrollTop > 0)) return;
      const y = window.scrollY, vh = window.innerHeight;
      let cur = 0; secs.forEach((s, i) => { if (s.offsetTop - NAV <= y + 2) cur = i; });
      const s = secs[cur], sTop = s.offsetTop - NAV, sBot = s.offsetTop + s.offsetHeight - vh;
      let to;
      if (dir > 0) { if (y < sBot - 2) return; if (cur === secs.length - 1) return; to = secs[cur + 1].offsetTop - NAV; }
      else {
        if (y > sTop + 2) return; if (cur === 0) return;
        const p = secs[cur - 1], pBot = p.offsetTop + p.offsetHeight - vh;
        to = p.offsetHeight > vh - NAV + 4 ? pBot : p.offsetTop - NAV;
      }
      e.preventDefault(); lock = true; jumpT = t;
      window.scrollTo({ top: Math.max(0, to), behavior: "smooth" });
    }, { passive: false });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) dots.forEach((d, i) => d.classList.toggle("is-on", secs[i] === e.target));
      }), { rootMargin: "-45% 0px -45% 0px" });
      secs.forEach((s) => io.observe(s));
    }
  }

  // ---------- recruiter quick view ----------
  const rq = $("#rq");
  $("#rqProj").innerHTML = C.featured.map((id) => { const c = C.cases.find((x) => x.id === id); return `<button type="button" data-case="${id}"><span>${esc(c.title)}</span><em>${esc(c.metric)}</em></button>`; }).join("");
  $("#rqProj").addEventListener("click", (e) => { const b = e.target.closest("[data-case]"); if (b) { rq.close(); openCase(b.dataset.case); } });
  $$("[data-open-rq]").forEach((b) => b.addEventListener("click", () => rq.showModal()));
  $("#rqCopy").addEventListener("click", async (e) => {
    const url = location.origin + location.pathname + (EN ? "?lang=en" : "");
    try { await navigator.clipboard.writeText(url); e.target.textContent = U.copied; } catch (err) { e.target.textContent = url; }
    setTimeout(() => { e.target.textContent = U.copy; }, 2500);
  });

  // ---------- SCADA: inject + guided tour ----------
  if (S) {
    $("#scInject").addEventListener("click", () => { const m = S.injectFault(); if (m) S.select(m.kod); });
    const TARGETS = [() => S.runFirstOnFloor(), () => $("#scFaultPanel"), () => $("#scDetail"), () => $("#scInject")];
    let step = -1, coach = null, spot = null;
    const endTour = () => { step = -1; coach && coach.remove(); spot && spot.remove(); coach = spot = null; store.set("tourDone", "1"); window.removeEventListener("resize", place); };
    function place() {
      if (step < 0 || !coach) return;
      const el = TARGETS[step](); if (!el) return;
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
      const [title, desc] = U.tour[i], el = TARGETS[i](); if (!el) { endTour(); return; }
      if (!spot) { spot = document.createElement("div"); spot.className = "spot"; document.body.appendChild(spot); }
      if (!coach) { coach = document.createElement("div"); coach.className = "coach"; coach.setAttribute("role", "dialog"); document.body.appendChild(coach); window.addEventListener("resize", place); }
      const last = i === TARGETS.length - 1;
      coach.innerHTML = `<h5>${esc(title)}</h5><p>${esc(desc)}</p><div class="coach__foot"><small>${i + 1} / ${TARGETS.length}</small><div>
        <button class="btn btn--ghost btn--sm" type="button" data-x>${i ? U.back : U.skip}</button>
        <button class="btn btn--sm" type="button" data-n>${last ? $("#scInject").textContent : U.next}</button></div></div>`;
      coach.querySelector("[data-n]").addEventListener("click", () => {
        if (last) { endTour(); const m = S.injectFault(); if (m) S.select(m.kod); }
        else { if (i === 0) { const k = el.closest(".m"); if (k) S.select(k.dataset.k); } show(i + 1); }
      });
      coach.querySelector("[data-x]").addEventListener("click", () => (i ? show(i - 1) : endTour()));
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      place(); setTimeout(place, 450);
    }
    $("#scTour").addEventListener("click", () => show(0));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && step >= 0) endTour(); });
    document.addEventListener("scroll", () => { if (step >= 0) place(); }, { passive: true });
  }
}
