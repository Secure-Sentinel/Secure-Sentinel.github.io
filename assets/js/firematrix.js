/* Fire matrisi: ürün x hafta fire oranı, sebep kırılımı ve haftalık gündem. Tüm veri sentetiktir. */
(function () {
  "use strict";
  const EN = window.LANG === "en";
  const L = (tr, en) => (EN ? en : tr);
  const LOC = EN ? "en-US" : "tr-TR";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = (x, d = 1) => { const v = (x * 100).toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d }); return EN ? v + "%" : "%" + v; };
  const n0 = (x) => Math.round(x).toLocaleString(LOC);

  // ---------- shared SQL highlighter ----------
  const FN = "SUM|COUNT|AVG|DATEDIFF|GETDATE|NULLIF|ISNULL|DATEADD|DATEPART|CAST|DECIMAL|MINUTE|HOUR|WEEK|ISO_WEEK|ROUND|COALESCE|ROW_NUMBER|OVER";
  const KW = "SELECT|FROM|LEFT|JOIN|ON|WHERE|ORDER|BY|GROUP|AS|WITH|TOP|DESC|ASC|AND|OR|BETWEEN|CASE|WHEN|THEN|ELSE|END|IN|NOT|IS|NULL|PARTITION|HAVING";
  const RE = new RegExp(`(--[^\\n]*)|('(?:[^']|'')*')|\\b(${FN})\\b|\\b(${KW})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, "g");
  window.hlSQL = (sql) => esc(sql).replace(RE, (m, c, s, f, k, n) =>
    c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : f ? `<span class="f">${f}</span>` : k ? `<span class="k">${k}</span>` : `<span class="n">${n}</span>`);

  const root = document.getElementById("fm");
  if (!root) return;

  // ---------- seeded synthetic data ----------
  let seed = 20250311;
  const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const SRC = { D: L("Dökümhane", "Foundry"), T: L("Talaşlı imalat", "Machining") };
  const REASONS = {
    D: [[L("Gaz boşluğu", "Gas porosity"), L("Kalıp havalandırması ve döküm sıcaklığı kontrolü", "Check mould venting and pouring temperature")],
        [L("Kum kalıntısı", "Sand inclusion"), L("Kum hazırlama ve kalıp temizliği kontrolü", "Check sand preparation and mould cleaning")],
        [L("Çekinti", "Shrinkage"), L("Besleyici boyutu ve döküm sıcaklığı kontrolü", "Check riser size and pouring temperature")],
        [L("Soğuk birleşme", "Cold shut"), L("Döküm hızı ve metal sıcaklığı kontrolü", "Check pouring speed and metal temperature")],
        [L("Maça kayması", "Core shift"), L("Maça yerleştirme ve sabitleme kontrolü", "Check core placement and fixing")]],
    T: [[L("Ölçü dışı", "Out of tolerance"), L("İlk parça onayı ve takım ofset kontrolü", "First-article approval and tool offset check")],
        [L("Balans hatası", "Imbalance"), L("Balans tezgâhı kalibrasyonu ve et kalınlığı kontrolü", "Calibrate the balancer, check wall thickness")],
        [L("Salgı", "Runout"), L("Bağlama aparatı ve punta kontrolü", "Check the fixture and centring")],
        [L("Yüzey pürüzlülüğü", "Surface roughness"), L("Kesici ömrü ve ilerleme hızı kontrolü", "Check insert life and feed rate")],
        [L("Takım izi", "Tool marks"), L("Takım değişim periyodu kontrolü", "Review the tool change interval")]]
  };
  const MACH = { D: ["DKM-1", "DKM-2", "DKM-3"], T: Array.from({ length: 14 }, (_, i) => "CNC-" + String(i + 1).padStart(2, "0")) };
  const SHIFTS = ["A", "B", "C"];
  const TEAMS = [1, 2, 3, 4];
  const TYPES = { K: L("Kampana", "Brake drum"), D: L("Fren diski", "Brake disc") };

  // product codes: 4-5 digits, unique, the two real-looking examples first
  const codes = new Set(["3915", "8760"]);
  while (codes.size < 54) codes.add(String(rnd() < 0.6 ? 1000 + Math.floor(rnd() * 8999) : 10000 + Math.floor(rnd() * 79999)));
  const P = Array.from(codes).map((code, i) => {
    const r = rnd();
    const base = r < 0.68 ? 0.003 + rnd() * 0.013 : r < 0.9 ? 0.016 + rnd() * 0.016 : 0.035 + rnd() * 0.03;
    const type = i % 7 < 4 ? "K" : "D";
    const dSrc = type === "K" ? 0.62 : 0.45;
    const domSrc = rnd() < dSrc ? "D" : "T";
    return { code, type, kg: type === "K" ? 18 + Math.round(rnd() * 30) : 6 + Math.round(rnd() * 12), base, dSrc,
      domSrc, domReason: Math.floor(rnd() * 5), domMach: pick(MACH[domSrc]), domShift: pick(SHIFTS), freq: 0.45 + rnd() * 0.4, weeks: [] };
  });

  // weeks: last 12 ISO weeks + this week's plan
  const isoWeek = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };
  const now = new Date();
  const W = [];
  for (let i = 12; i >= 1; i--) W.push(isoWeek(new Date(now.getTime() - i * 7 * 864e5)));
  const PLAN_W = isoWeek(now);
  const WL = (w) => (EN ? "W" : "H") + w;

  P.forEach((p) => {
    for (let wi = 0; wi < W.length; wi++) {
      if (rnd() > p.freq) { p.weeks.push(null); continue; }
      const qty = Math.round((80 + rnd() * 820) / 10) * 10;
      let rate = p.base * Math.exp(gauss() * 0.45);
      if (rnd() < (p.base < 0.01 ? 0.35 : 0.12)) rate = 0;
      const scrap = Math.round(qty * rate);
      const ev = [];
      if (scrap > 0) {
        const k = Math.min(scrap, 1 + Math.floor(rnd() * 4));
        const wts = Array.from({ length: k }, () => 0.3 + rnd());
        const tot = wts.reduce((a, b) => a + b, 0);
        let left = scrap;
        wts.forEach((w, j) => {
          const c = j === k - 1 ? left : Math.max(1, Math.min(left - (k - 1 - j), Math.round((scrap * w) / tot)));
          left -= c;
          const src = rnd() < 0.55 ? p.domSrc : rnd() < p.dSrc ? "D" : "T";
          const ri = src === p.domSrc && rnd() < 0.55 ? p.domReason : Math.floor(rnd() * 5);
          ev.push({ src, ri, n: c, mach: src === p.domSrc && rnd() < 0.5 ? p.domMach : pick(MACH[src]), shift: rnd() < 0.45 ? p.domShift : pick(SHIFTS), team: pick(TEAMS) });
        });
      }
      p.weeks.push({ qty, ev: ev.filter((e) => e.n > 0) });
    }
    p.plan = null;
  });
  // this week's plan: ~18 products, biased to frequent ones
  P.slice().sort((a, b) => b.freq * (0.6 + rnd()) - a.freq * (0.6 + rnd())).slice(0, 18).forEach((p) => { p.plan = Math.round((150 + rnd() * 750) / 10) * 10; });

  // ---------- state + computations ----------
  const st = { src: "all", target: 0.025, planOnly: false, sort: "risk", pinned: null };
  const scrapOf = (w) => (w ? w.ev.reduce((s, e) => s + (st.src === "all" || e.src === st.src ? e.n : 0), 0) : 0);
  const rateOf = (w) => (w ? scrapOf(w) / w.qty : null);
  // risk = weighted mean of the last 6 produced weeks, recent weeks weigh more (w = 7 - weeks ago)
  function risk(p) {
    let s = 0, ws = 0;
    for (let ago = 1; ago <= 6; ago++) { const w = p.weeks[W.length - ago]; if (!w) continue; const wt = 7 - ago; s += rateOf(w) * wt; ws += wt; }
    if (!ws) { const xs = p.weeks.filter(Boolean); return xs.length ? xs.reduce((a, w) => a + rateOf(w), 0) / xs.length : 0; }
    return s / ws;
  }
  const avg = (p) => { const xs = p.weeks.filter(Boolean); const q = xs.reduce((a, w) => a + w.qty, 0); return q ? xs.reduce((a, w) => a + scrapOf(w), 0) / q : 0; };
  const cls = (r) => (r == null ? "n" : r === 0 ? "z" : r <= st.target ? "l" : "h");
  function topCause(p) {
    const m = new Map();
    p.weeks.forEach((w) => w && w.ev.forEach((e) => {
      if (st.src !== "all" && e.src !== st.src) return;
      const k = e.src + e.ri; const o = m.get(k) || { src: e.src, ri: e.ri, n: 0, mach: {}, shift: {} };
      o.n += e.n; o.mach[e.mach] = (o.mach[e.mach] || 0) + e.n; o.shift[e.shift] = (o.shift[e.shift] || 0) + e.n; m.set(k, o);
    }));
    const top = [...m.values()].sort((a, b) => b.n - a.n)[0];
    if (!top) return null;
    const mx = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0][0];
    return { ...top, mach: mx(top.mach), shift: mx(top.shift) };
  }

  // ---------- render ----------
  const bar = document.getElementById("fmBar"), table = document.getElementById("fmTable"), side = document.getElementById("fmSide");
  const tip = document.getElementById("fmTip"), scroll = document.getElementById("fmScroll");
  const tgtFmt = (v) => pct(v, 1);
  bar.innerHTML = `
    <div class="seg seg--light" role="group" aria-label="${L("Kaynak", "Source")}" id="fmSrc">
      <button data-v="all" class="is-on">${L("Tümü", "All")}</button><button data-v="D">${SRC.D}</button><button data-v="T">${SRC.T}</button>
    </div>
    <label class="fm__tgt">${L("Hedef fire", "Scrap target")} <input type="range" id="fmTgt" min="0.5" max="5" step="0.1" value="2.5"><output id="fmTgtO">${tgtFmt(0.025)}</output></label>
    <label class="fm__chk"><input type="checkbox" id="fmPlan"> ${L("Yalnızca bu hafta üretilecekler", "Only this week's production")}</label>
    <label class="fm__chk">${L("Sırala", "Sort")}
      <select id="fmSort"><option value="risk">${L("Bu haftanın riski", "This week's risk")}</option><option value="avg">${L("12 haftalık ortalama", "12-week average")}</option><option value="code">${L("Ürün kodu", "Product code")}</option></select></label>
    <div class="fm__leg">
      <span><i class="c-n"></i>${L("Üretim yok", "No production")}</span><span><i class="c-z"></i>${L("Firesiz", "Zero scrap")}</span>
      <span><i class="c-l"></i>${L("Hedefin altında", "Below target")}</span><span><i class="c-h"></i>${L("Hedefin üstünde", "Above target")}</span>
    </div>`;

  function sorted() {
    let xs = P.slice();
    if (st.planOnly) xs = xs.filter((p) => p.plan);
    const key = { risk: (p) => -(p.plan ? 1 : 0) * 10 - risk(p), avg: (p) => -avg(p), code: (p) => +p.code }[st.sort];
    return xs.sort((a, b) => key(a) - key(b));
  }
  function renderTable() {
    const rows = sorted();
    table.innerHTML = `<thead><tr><th class="fm__p">${L("Ürün", "Product")}</th>${W.map((w) => `<th>${WL(w)}</th>`).join("")}<th class="fm__plan">${WL(PLAN_W)}<small>${L("plan · risk", "plan · risk")}</small></th></tr></thead><tbody>${
      rows.map((p) => {
        const pi = P.indexOf(p);
        return `<tr data-p="${pi}"><th class="fm__p"><b>${p.code}</b><small>${TYPES[p.type]}</small></th>${p.weeks.map((w, wi) => {
          const r = rateOf(w), c = cls(r);
          return `<td class="c-${c}" data-w="${wi}">${r == null ? "" : r === 0 ? "0" : (r * 100).toLocaleString(LOC, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>`;
        }).join("")}${p.plan ? (() => { const r = risk(p); return `<td class="fm__plan c-${cls(r)}" data-w="plan"><b>${n0(p.plan)}</b> · ${(r * 100).toLocaleString(LOC, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>`; })() : `<td class="fm__plan c-n"></td>`}</tr>`;
      }).join("")}</tbody>`;
  }
  function renderSide() {
    const plan = P.filter((p) => p.plan).map((p) => ({ p, r: risk(p) })).sort((a, b) => b.r - a.r);
    const over = plan.filter((x) => x.r > st.target);
    const exp = plan.reduce((s, x) => s + x.r * x.p.plan, 0);
    side.innerHTML = `
      <p class="kicker">${L("Bu haftanın gündemi", "This week's agenda")} · ${WL(PLAN_W)}</p>
      <div class="fm__sum">
        <div><b>${plan.length}</b><span>${L("ürün planlandı", "products planned")}</span></div>
        <div><b class="${over.length ? "al" : ""}">${over.length}</b><span>${L("hedef üstü risk", "above-target risk")}</span></div>
        <div><b>≈${n0(exp)}</b><span>${L("beklenen fire (adet)", "expected scrap (pcs)")}</span></div>
      </div>
      <ol class="fm__agenda">${plan.slice(0, 6).map(({ p, r }) => {
        const t = topCause(p);
        return `<li><button type="button" data-p="${P.indexOf(p)}">
          <span class="fm__ah"><b>${p.code}</b> ${TYPES[p.type]} <em class="c-${cls(r)}">${pct(r)}</em></span>
          ${t ? `<span class="fm__ac">${L("Geçmişte en sık", "Most frequent")}: ${esc(REASONS[t.src][t.ri][0])} · ${t.mach} · ${L("vardiya", "shift")} ${t.shift}</span>
          <span class="fm__aa">→ ${esc(REASONS[t.src][t.ri][1])}</span>` : `<span class="fm__ac">${L("Geçmişte fire kaydı yok", "No scrap on record")}</span>`}
        </button></li>`;
      }).join("")}</ol>
      <p class="fm__note">${L("Gündem, haftalık önleyici faaliyet toplantısının girdisiydi: üretilecek ürünün geçmiş fire sebebi, makinesi ve vardiyası masaya önceden konuyordu.",
        "The agenda fed the weekly corrective action meeting: each planned product's past scrap cause, machine and shift were on the table before production started.")}</p>`;
  }
  function render() { renderTable(); renderSide(); hideTip(); }

  // ---------- tooltip ----------
  function tipHtml(p, wi) {
    if (wi === "plan") {
      const r = risk(p), t = topCause(p);
      return `<h5>${p.code} · ${TYPES[p.type]} · ${WL(PLAN_W)}</h5>
        <p>${L("Plan", "Plan")} ${n0(p.plan)} ${L("adet", "pcs")} · ${L("risk", "risk")} <b>${pct(r, 2)}</b> · ${L("beklenen fire", "expected scrap")} ≈ ${n0(r * p.plan)}</p>
        <p class="fm__muted">${L("Son 6 haftanın ağırlıklı ortalaması; yakın haftalar daha ağır.", "Weighted mean of the last 6 weeks; recent weeks weigh more.")}</p>
        ${t ? `<p>→ ${esc(REASONS[t.src][t.ri][1])}</p>` : ""}`;
    }
    const w = p.weeks[wi];
    if (!w) return `<h5>${p.code} · ${WL(W[wi])}</h5><p>${L("Bu hafta üretim yok.", "No production this week.")}</p>`;
    const sc = scrapOf(w), r = sc / w.qty;
    const ev = w.ev.filter((e) => st.src === "all" || e.src === st.src).sort((a, b) => b.n - a.n);
    return `<h5>${p.code} · ${TYPES[p.type]} · ${WL(W[wi])}</h5>
      <p>${L("Üretim", "Output")} ${n0(w.qty)} · ${L("Fire", "Scrap")} ${n0(sc)} · <b>${pct(r, 2)}</b> <span class="fm__muted">(${L("hedef", "target")} ${tgtFmt(st.target)})</span></p>
      ${ev.length ? `<table><tr><th>${L("Sebep", "Cause")}</th><th>${L("Adet", "Pcs")}</th><th>${L("Vardiya", "Shift")}</th><th>${L("Ekip", "Team")}</th><th>${L("Makine", "Machine")}</th></tr>${
        ev.map((e) => `<tr><td>${esc(REASONS[e.src][e.ri][0])}<small>${SRC[e.src]}</small></td><td>${e.n}</td><td>${e.shift}</td><td>${e.team}</td><td>${e.mach}</td></tr>`).join("")}</table>`
        : `<p class="fm__ok">${L("Firesiz üretim.", "Zero-scrap production.")}</p>`}`;
  }
  function showTip(td) {
    const tr = td.closest("tr"); if (!tr || td.dataset.w == null) return;
    const p = P[+tr.dataset.p], wi = td.dataset.w === "plan" ? "plan" : +td.dataset.w;
    tip.innerHTML = tipHtml(p, wi); tip.hidden = false;
    const rb = root.getBoundingClientRect(), r = td.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = r.left - rb.left + r.width / 2 - tw / 2; x = Math.max(8, Math.min(x, rb.width - tw - 8));
    let y = r.top - rb.top - th - 10; if (y < 8) y = r.bottom - rb.top + 10;
    tip.style.left = x + "px"; tip.style.top = y + "px";
    table.querySelectorAll(".is-hl").forEach((x) => x.classList.remove("is-hl")); td.classList.add("is-hl");
  }
  function hideTip() { tip.hidden = true; st.pinned = null; table.querySelectorAll(".is-hl").forEach((x) => x.classList.remove("is-hl")); }
  table.addEventListener("mouseover", (e) => { if (st.pinned) return; const td = e.target.closest("td"); if (td) showTip(td); });
  table.addEventListener("mouseleave", () => { if (!st.pinned) hideTip(); });
  table.addEventListener("click", (e) => {
    const td = e.target.closest("td"); if (!td) return;
    if (st.pinned === td) { hideTip(); return; }
    st.pinned = null; showTip(td); st.pinned = td;
  });
  document.addEventListener("click", (e) => { if (st.pinned && !root.contains(e.target)) hideTip(); });
  scroll.addEventListener("scroll", () => { if (st.pinned) hideTip(); else tip.hidden = true; }, { passive: true });

  // ---------- controls ----------
  document.getElementById("fmSrc").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll("#fmSrc button").forEach((x) => x.classList.toggle("is-on", x === b));
    st.src = b.dataset.v; render();
  });
  document.getElementById("fmTgt").addEventListener("input", (e) => { st.target = +e.target.value / 100; document.getElementById("fmTgtO").textContent = tgtFmt(st.target); render(); });
  document.getElementById("fmPlan").addEventListener("change", (e) => { st.planOnly = e.target.checked; render(); });
  document.getElementById("fmSort").addEventListener("change", (e) => { st.sort = e.target.value; render(); });
  side.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    const row = table.querySelector(`tr[data-p="${b.dataset.p}"]`); if (!row) return;
    scroll.scrollTo({ top: row.offsetTop - table.tHead.offsetHeight - 8, behavior: "smooth" });
    row.classList.remove("is-flash"); void row.offsetWidth; row.classList.add("is-flash");
    const td = row.querySelector("td.fm__plan"); if (td) setTimeout(() => { showTip(td); st.pinned = td; }, 420);
  });

  // ---------- logic panel ----------
  const SQL1 = `-- ${L("Ürün x hafta fire oranı (matrisin kaynağı)", "Product x week scrap rate (source of the matrix)")}
WITH u AS (
  SELECT UrunKodu, DATEPART(ISO_WEEK, Tarih) AS Hafta, SUM(Adet) AS Uretim
  FROM   dbo.URETIM
  WHERE  Tarih >= DATEADD(WEEK, -12, GETDATE())
  GROUP  BY UrunKodu, DATEPART(ISO_WEEK, Tarih)
), f AS (
  SELECT UrunKodu, DATEPART(ISO_WEEK, Tarih) AS Hafta, SUM(Adet) AS Fire
  FROM   dbo.FIRE_KAYIT            -- ${L("sebep, kaynak, vardiya, ekip, makine", "cause, source, shift, team, machine")}
  WHERE  Tarih >= DATEADD(WEEK, -12, GETDATE())
  GROUP  BY UrunKodu, DATEPART(ISO_WEEK, Tarih)
)
SELECT u.UrunKodu, u.Hafta, u.Uretim,
       ISNULL(f.Fire, 0) AS Fire,
       CAST(100.0 * ISNULL(f.Fire, 0) / NULLIF(u.Uretim, 0) AS DECIMAL(5, 2)) AS FireYuzde
FROM   u
LEFT JOIN f ON f.UrunKodu = u.UrunKodu AND f.Hafta = u.Hafta;`;
  const SQL2 = `-- ${L("Bu hafta üretilecekler: son 6 haftanın ağırlıklı fire oranı", "This week's plan: weighted scrap rate of the last 6 weeks")}
SELECT p.UrunKodu, p.PlanAdet,
       SUM(h.FireYuzde * (7 - h.HaftaFarki)) / SUM(7 - h.HaftaFarki) AS RiskYuzde
FROM   dbo.HAFTALIK_PLAN AS p
JOIN   dbo.VW_FIRE_HAFTALIK AS h
       ON h.UrunKodu = p.UrunKodu AND h.HaftaFarki BETWEEN 1 AND 6
GROUP  BY p.UrunKodu, p.PlanAdet
ORDER  BY RiskYuzde DESC;`;
  document.getElementById("fmLogicBody").innerHTML = `
    <div class="logic__grid">
      <pre class="code">${window.hlSQL(SQL1)}</pre>
      <div>
        <pre class="code">${window.hlSQL(SQL2)}</pre>
        <ul class="logic__rules">
          <li><i class="c-n"></i>${L("Üretim yok: hücre boş", "No production: empty cell")}</li>
          <li><i class="c-z"></i>${L("Fire = 0: yeşil", "Scrap = 0: green")}</li>
          <li><i class="c-l"></i>${L("0 < oran ≤ hedef: açık kırmızı", "0 < rate ≤ target: light red")}</li>
          <li><i class="c-h"></i>${L("Oran > hedef: canlı kırmızı", "Rate > target: vivid red")}</li>
          <li>${L("Risk = Σ(oran × ağırlık) / Σ ağırlık; ağırlık = 7 − hafta farkı", "Risk = Σ(rate × weight) / Σ weight; weight = 7 − weeks ago")}</li>
        </ul>
      </div>
    </div>`;

  render();
})();
