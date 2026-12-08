/* Web SCADA demosu: tamamen tarayıcıda çalışan üretim simülasyonu (sentetik veri). */
(function () {
  "use strict";
  const SEED = window.SCADA_SEED;
  const root = document.getElementById("scadaApp");
  if (!SEED || !root) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const EN = window.LANG === "en";
  const L = (tr, en) => (EN ? en : tr);
  const fmt = (n) => Math.round(n).toLocaleString(EN ? "en-US" : "tr-TR");
  // display translations (data stays Turkish, as in the ERP)
  const FN = { "Mekanik Arıza": "Mechanical fault", "Malzeme Bekleme": "Waiting for material", "Elektrik Arızası": "Electrical fault",
    "Sac Sıkışması": "Sheet jam", "Kalite Duruşu": "Quality stop", "Hidrolik Kaçak": "Hydraulic leak", "Personel Yetersizliği": "Staff shortage",
    "Enerji Kesintisi": "Power outage", "Kalıp Değişimi": "Die change", "Ayar / Numune Onayı": "Setup / sample approval",
    "Planlı Bakım": "Planned maintenance", "Vardiya Devri": "Shift handover" };
  const tf = (x) => (EN && FN[x]) || x;
  const WORDS = [["YARI OTOMATİK", "SEMI-AUTO"], ["OTOMATİK", "AUTOMATIC"], ["MONTAJ HATTI", "ASSEMBLY LINE"], ["KESİM HATTI", "CUTTING LINE"],
    ["PVC KAPLAMA HATTI", "PVC COATING LINE"], ["OFSET BASKI", "OFFSET PRESS"], ["DİJİTAL BASKI", "DIGITAL PRINT"], ["MANUEL SARIM", "MANUAL WRAP"],
    ["EKSANTRİK", "ECCENTRIC"], ["DERİN ÇEKME", "DEEP DRAW"], ["ÇOK KADEMELİ", "PROGRESSIVE"], ["SIVAMA", "DRAWING"], ["KAPAK", "LID"],
    ["DİP", "BOTTOM"], ["KULP", "HANDLE"], ["HALKA", "RING"], ["GİYOTİN", "GUILLOTINE"], ["DİLİMLEME", "SLITTING"], ["KÖŞE KESME", "CORNER CUT"],
    ["ÖZEL ŞEKİL", "SPECIAL SHAPE"], ["RENK", "COLOUR"], ["VERNİK", "VARNISH"], ["PRES", "PRESS"],
    ["YUVARLAK-SIVAMA KUTU", "ROUND DRAWN TIN"], ["KOSELI SIVAMA KUTU", "CORNERED DRAWN TIN"], ["YUVARLAK KUTU", "ROUND TIN"], ["KARE KUTU", "SQUARE TIN"],
    ["DIKDORTGEN KUTU", "RECTANGULAR TIN"], ["OVAL KUTU", "OVAL TIN"], ["ALTIGEN KUTU", "HEXAGONAL TIN"], ["SEKIZGEN KUTU", "OCTAGONAL TIN"],
    ["SEKILLI KUTU", "SHAPED TIN"], ["KALP KUTU", "HEART TIN"], ["TEL MEKANIZMALI KUTU", "WIRE-HINGED TIN"], ["PLAKA-BARDAK ALTI", "COASTER PLATE"],
    ["SADECE DIP", "BOTTOM ONLY"], ["SADECE KAPAK", "LID ONLY"], ["TEPSI", "TRAY"], ["VERNIKLI", "VARNISHED"], ["LITOGRAFI", "LITHO"],
    ["HAM TENEKE", "PLAIN TINPLATE"], ["MAT LAK", "MATT LACQUER"], ["PARÇA", "PC"]];
  const tn = (x) => { if (!EN) return x; let y = x; for (const [a, b] of WORDS) y = y.split(a).join(b); return y; };
  const pct = (x) => (isFinite(x) ? Math.round(x * 100) : 0) + "%";

  const ST = {
    RUN:   { ad: L("Çalışıyor", "Running"), renk: "#22c55e" },
    FAULT: { ad: L("Arıza / Duruş", "Fault / stop"), renk: "#ef4444" },
    SETUP: { ad: L("Ayar / Kalıp", "Setup / die"), renk: "#f59e0b" },
    IDLE:  { ad: L("Boşta", "Idle"), renk: "#64748b" }
  };
  // ideal output per minute, order quantity range
  const IST = {
    PRS: { hiz: 38, hedef: [2000, 12000], kisi: [1, 2] },
    KSM: { hiz: 24, hedef: [800, 3000], kisi: [1, 2] },
    MTB: { hiz: 55, hedef: [3000, 9000], kisi: [2, 3] },
    DJT: { hiz: 14, hedef: [300, 1200], kisi: [1, 1] },
    MNT: { hiz: 30, hedef: [1500, 6000], kisi: [3, 6] }
  };
  // fault taxonomy from the synthetic data
  const SETUP_TYPES = ["Kalıp Değişimi", "Ayar / Numune Onayı"];
  const IDLE_TYPES = ["Planlı Bakım", "Vardiya Devri"];
  const FAULTS = SEED.arizalar.filter(([n]) => !SETUP_TYPES.includes(n) && !IDLE_TYPES.includes(n));
  const faultTotal = FAULTS.reduce((s, [, w]) => s + w, 0);
  function pickFault() {
    let r = Math.random() * faultTotal;
    for (const [n, w] of FAULTS) { if ((r -= w) <= 0) return n; }
    return FAULTS[0][0];
  }

  // ---------- floor layouts (viewBox 1000 x 600) ----------
  const FLOORS = [
    { id: "zemin", ad: L("Zemin Kat", "Ground floor"), alt: L("Pres & Kesim", "Press & cutting") },
    { id: "kat1", ad: L("1. Kat", "1st floor"), alt: L("Matbaa & Dijital", "Print & digital") },
    { id: "kat2", ad: L("2. Kat", "2nd floor"), alt: L("Montaj", "Assembly") }
  ];
  const pos = {};
  (function layout() {
    // zemin: 4 pres columns + PVC line + cutting area
    const colX = [70, 290, 510, 730];
    for (let i = 1; i <= 22; i++) {
      const c = Math.floor((i - 1) / 6), r = (i - 1) % 6;
      pos["PRS-" + String(i).padStart(2, "0")] = { f: "zemin", x: colX[c], y: 48 + r * 66, w: 150, h: 54 };
    }
    pos["PRS-23"] = { f: "zemin", x: 910, y: 48, w: 56, h: 384, v: true };
    for (let i = 1; i <= 6; i++) pos["KSM-0" + i] = { f: "zemin", x: 70 + (i - 1) * 140, y: 488, w: 120, h: 70 };
    // kat1: printing lines + digital
    for (let i = 1; i <= 3; i++) pos["MTB-0" + i] = { f: "kat1", x: 70, y: 70 + (i - 1) * 130, w: 560, h: 82 };
    pos["DJT-01"] = { f: "kat1", x: 720, y: 80, w: 200, h: 110 };
    pos["DJT-02"] = { f: "kat1", x: 720, y: 250, w: 200, h: 110 };
    // kat2: 14 assembly lines in two rows
    for (let i = 1; i <= 14; i++) {
      const r = Math.floor((i - 1) / 7), c = (i - 1) % 7;
      pos["MNT-" + String(i).padStart(2, "0")] = { f: "kat2", x: 64 + c * 130, y: r ? 330 : 50, w: 96, h: 220 };
    }
  })();

  // ---------- state ----------
  let jobNo = 901200;
  const M = SEED.makineler.filter((m) => pos[m.kod]).map((m) => ({
    ...m, ...pos[m.kod],
    perf: rnd(0.78, 0.97), scrapRate: rnd(0.006, 0.035),
    st: "IDLE", left: 0, since: 0, reason: "", job: null, kisi: 0,
    s: { run: 0, down: 0, setup: 0, good: 0, scrap: 0, made: 0 },
    ev: []
  }));
  const byKod = Object.fromEntries(M.map((m) => [m.kod, m]));
  let t = 0;                                  // simulated minutes since start
  const start = new Date(); start.setSeconds(0, 0);
  const T0 = start.getTime() - 12 * 3600e3;   // warm-up covers the last 12 hours
  const hourly = {};                          // hourIndex -> {good, scrap}
  const log = [];
  let warm = true;
  const newFaults = [];

  const simDate = () => new Date(T0 + t * 60e3);
  const hhmm = (d) => d.toTimeString().slice(0, 5);
  const hourIdx = () => Math.floor((T0 + t * 60e3) / 3600e3);

  function event(m, cls, text) {
    const e = { t, cls, text };
    m.ev.unshift(e); if (m.ev.length > 6) m.ev.pop();
    if (!warm || t > 12 * 60 - 90) { log.unshift({ ...e, kod: m.kod }); if (log.length > 40) log.pop(); }
  }
  function newJob(m) {
    const cfg = IST[m.ist];
    const urunler = SEED.urunler[m.ist] || SEED.urunler.PRS;
    m.job = { no: "IE26" + (jobNo++), urun: pick(urunler), hedef: Math.round(ri(...cfg.hedef) / 50) * 50, done: 0, fire: 0, t0: t };
    m.kisi = ri(...cfg.kisi);
  }
  function setState(m, st, left, reason) {
    m.st = st; m.left = left; m.reason = reason || ""; m.since = t;
  }

  // initial mix
  M.forEach((m) => {
    newJob(m);
    m.job.done = Math.round(m.job.hedef * rnd(0, 0.85));
    const r = Math.random();
    if (r < 0.72) setState(m, "RUN", 0);
    else if (r < 0.77) setState(m, "FAULT", ri(5, 30), pickFault());
    else if (r < 0.92) setState(m, "SETUP", ri(5, 30), pick(SETUP_TYPES));
    else setState(m, "IDLE", ri(10, 60), pick(IDLE_TYPES));
  });

  const DECAY = 0.9985; // rolling window (~8 h) for OEE
  function step() {
    t++;
    const h = hourIdx();
    const hb = hourly[h] || (hourly[h] = { good: 0, scrap: 0 });
    for (const m of M) {
      const s = m.s;
      for (const k in s) s[k] *= DECAY;
      const cfg = IST[m.ist];
      if (m.st === "RUN") {
        s.run++;
        const n = Math.max(0, Math.round(cfg.hiz * m.perf * rnd(0.88, 1.08)));
        const sc = Math.random() < n * m.scrapRate ? Math.max(1, Math.round(n * m.scrapRate * rnd(0.5, 2))) : 0;
        m.job.done += n - sc; m.job.fire += sc;
        s.made += n; s.good += n - sc; s.scrap += sc;
        hb.good += n - sc; hb.scrap += sc;
        if (m.job.done >= m.job.hedef) {
          event(m, "ok", `${m.kod} · ${m.job.no} ${L("tamamlandı", "completed")} (${fmt(m.job.done)} ${L("adet", "pcs")})`);
          m.job = null;
          setState(m, "SETUP", ri(12, 45), "Kalıp Değişimi");
          event(m, "s", `${m.kod} · ${L("kalıp değişimi başladı", "die change started")}`);
        } else if (Math.random() < 0.003) {
          const f = pickFault();
          setState(m, "FAULT", ri(5, 35), f);
          event(m, "f", `${m.kod} · ${tf(f)}`);
          if (!warm) newFaults.push(m);
        } else if (Math.random() < 0.0006) {
          setState(m, "IDLE", ri(20, 70), pick(IDLE_TYPES));
          event(m, "s", `${m.kod} · ${tf(m.reason)}`);
        }
      } else {
        if (m.st === "FAULT") s.down++; else if (m.st === "SETUP") s.setup++;
        if (--m.left <= 0) {
          const dur = t - m.since;
          if (m.st === "FAULT") event(m, "ok", `${m.kod} · ${tf(m.reason)} ${L("giderildi", "cleared")} (${dur} ${L("dk", "min")})`);
          if (!m.job) newJob(m);
          if (m.st === "IDLE") { setState(m, "SETUP", ri(8, 25), "Ayar / Numune Onayı"); event(m, "s", `${m.kod} · ${L("ayar / numune onayı", "setup / sample approval")}`); }
          else { setState(m, "RUN", 0); event(m, "ok", `${m.kod} · ${L("üretimde", "producing")} · ${m.job.no}`); }
        }
      }
    }
  }
  // warm up 12 simulated hours
  for (let i = 0; i < 12 * 60; i++) step();
  warm = false;

  function oee(m) {
    const s = m.s, planned = s.run + s.down + s.setup;
    const A = planned > 0.5 ? s.run / planned : 0;
    const P = s.run > 0.5 ? Math.min(1, s.made / (s.run * IST[m.ist].hiz)) : 0;
    const Q = s.made > 0.5 ? s.good / s.made : 0;
    return { A, P, Q, O: A * P * Q };
  }

  // ---------- rendering ----------
  let floor = "zemin", sel = null;
  const hidden = new Set();
  const plan = $("scPlan"), tip = $("scTip");

  function floorSvg(fid) {
    const ms = M.filter((m) => m.f === fid);
    const crosses = [];
    for (let x = 60; x < 960; x += 60) for (let y = 50; y < 580; y += 60) crosses.push(`M${x - 3} ${y}h6M${x} ${y - 3}v6`);
    let deco = "";
    if (fid === "zemin") {
      deco = `<line x1="24" y1="462" x2="976" y2="462" stroke="#2c3e58" stroke-width="3"/>
        <text x="455" y="250" class="cor" transform="rotate(-90 455 250)">${L("ANA KORİDOR", "MAIN AISLE")}</text>
        <text x="675" y="250" class="cor" transform="rotate(-90 675 250)">${L("SERVİS KORİDORU", "SERVICE AISLE")}</text>
        <text x="938" y="452" class="area" text-anchor="middle">PVC</text>
        <text x="935" y="540" class="area" text-anchor="middle">${L("KESİM", "CUTTING")}</text><text x="935" y="556" class="area" text-anchor="middle">${L("BÖLÜMÜ", "AREA")}</text>`;
    } else if (fid === "kat1") {
      deco = `<line x1="670" y1="24" x2="670" y2="576" stroke="#2c3e58" stroke-width="3"/>
        <text x="350" y="500" class="area" text-anchor="middle">${L("OFSET BASKI · KURUTMA FIRINLARI", "OFFSET PRINT · DRYING OVENS")}</text>
        <text x="820" y="420" class="area" text-anchor="middle">${L("DİJİTAL BASKI", "DIGITAL PRINT")}</text>
        <rect x="700" y="450" width="240" height="100" rx="4" class="zone"/><text x="820" y="505" class="area" text-anchor="middle">${L("MÜREKKEP · LAK DEPO", "INK · LACQUER STORE")}</text>`;
    } else {
      deco = `<text x="500" y="303" class="cor" text-anchor="middle">${L("MONTAJ KORİDORU · PAKETLEME ÇIKIŞI →", "ASSEMBLY AISLE · PACKING EXIT →")}</text>`;
    }
    const fl = FLOORS.find((f) => f.id === fid);
    return `<svg viewBox="0 0 1000 600" role="img" aria-label="${fl.ad} ${L("yerleşim planı", "floor plan")}">
      <style>
        .cor{fill:#3b5272;font:700 15px var(--font);letter-spacing:.18em}
        .area{fill:#4d6587;font:600 12px var(--font);letter-spacing:.12em}
        .zone{fill:none;stroke:#2c3e58;stroke-dasharray:5 5}
        .lbl{fill:#fff;font:700 13px var(--font)}
        .sub{fill:#cbd5e1;font:500 11px var(--mono)}
      </style>
      <rect x="20" y="20" width="960" height="560" fill="#0b1422" stroke="#3a4f6e" stroke-width="5"/>
      <path d="${crosses.join("")}" stroke="#18263a" stroke-width="1.2"/>
      ${deco}
      <text x="30" y="595" class="area" style="font-size:10px">TEST FİRMA A.Ş. · ${fl.ad.toUpperCase()} · ${fl.alt.toUpperCase()} · ${L("KURGUSAL ÇİZİM", "FICTIONAL DRAWING")}</text>
      ${ms.map((m) => {
        const cx = m.w / 2;
        const ly = m.v ? m.h / 2 - 4 : m.h / 2 - 2;
        const lbl = m.v ? `<text class="lbl" x="${cx}" y="${ly}" text-anchor="middle" transform="rotate(-90 ${cx} ${ly})">${m.kod}</text>`
          : `<text class="lbl" x="${cx}" y="${ly}" text-anchor="middle">${m.kod}</text>
             <text class="sub" x="${cx}" y="${ly + 15}" text-anchor="middle" data-sub></text>`;
        return `<g class="m" data-k="${m.kod}" transform="translate(${m.x} ${m.y})" tabindex="0" role="button" aria-label="${esc(tn(m.ad))}">
          <rect class="body" width="${m.w}" height="${m.h}" rx="6" stroke-width="1.4"/>
          <rect class="stripe" width="${m.w}" height="5" rx="2"/>
          ${lbl}
          <rect x="8" y="${m.h - 11}" width="${m.w - 16}" height="5" rx="2.5" fill="#0a121e"/>
          <rect x="8" y="${m.h - 11}" width="0" height="5" rx="2.5" fill="#93c5fd" data-prog/>
        </g>`;
      }).join("")}
    </svg>`;
  }

  function drawFloor() {
    plan.innerHTML = floorSvg(floor);
    renderFloor();
  }

  function renderFloor() {
    plan.querySelectorAll(".m").forEach((g) => {
      const m = byKod[g.dataset.k], c = ST[m.st].renk;
      const body = g.querySelector(".body");
      body.setAttribute("fill", c + "26"); body.setAttribute("stroke", c);
      g.querySelector(".stripe").setAttribute("fill", c);
      g.classList.toggle("fault", m.st === "FAULT");
      g.classList.toggle("is-sel", sel === m.kod);
      g.classList.toggle("is-dim", hidden.has(m.st));
      const prog = m.job ? Math.min(1, m.job.done / m.job.hedef) : 0;
      g.querySelector("[data-prog]").setAttribute("width", ((m.w - 16) * prog).toFixed(1));
      const sub = g.querySelector("[data-sub]");
      if (sub) sub.textContent = m.st === "RUN" ? `${L("%" + Math.round(prog * 100), Math.round(prog * 100) + "%")} · OEE ${pct(oee(m).O)}`
        : m.st === "FAULT" ? `${t - m.since} ${L("dk duruş", "min down")}` : m.st === "SETUP" ? L("ayar", "setup") : L("boşta", "idle");
    });
  }

  function renderFloors() {
    $("scFloors").innerHTML = FLOORS.map((f) => {
      const ms = M.filter((m) => m.f === f.id);
      const nf = ms.filter((m) => m.st === "FAULT").length;
      return `<button role="tab" data-f="${f.id}" class="${f.id === floor ? "is-on" : ""}" aria-selected="${f.id === floor}">
        ${f.ad} · ${f.alt}<small>${ms.length} ${L("makine", "machines")}</small>${nf ? ` <span style="color:#fca5a5">● ${nf}</span>` : ""}</button>`;
    }).join("");
  }

  function renderLegend() {
    $("scLegend").innerHTML = Object.entries(ST).map(([k, v]) =>
      `<button data-st="${k}" class="${hidden.has(k) ? "is-off" : ""}" aria-pressed="${!hidden.has(k)}"><i style="background:${v.renk}"></i>${v.ad}</button>`).join("");
  }

  function renderKpis() {
    const cnt = { RUN: 0, FAULT: 0, SETUP: 0, IDLE: 0 };
    M.forEach((m) => cnt[m.st]++);
    const act = M.filter((m) => m.s.run + m.s.down + m.s.setup > 1);
    const avgO = act.reduce((s, m) => s + oee(m).O, 0) / (act.length || 1);
    const h = hourIdx();
    let g = 0, sc = 0;
    for (let i = h - 11; i <= h; i++) if (hourly[i]) { g += hourly[i].good; sc += hourly[i].scrap; }
    const k = (lab, val, col) => `<div class="kpi"><span>${col ? `<i style="background:${col}"></i>` : ""}${lab}</span><b>${val}</b></div>`;
    $("scKpis").innerHTML =
      k(L("Çalışan", "Running"), cnt.RUN, ST.RUN.renk) + k(L("Arıza", "Faults"), cnt.FAULT, ST.FAULT.renk) + k(L("Ayar / kalıp", "Setup / die"), cnt.SETUP, ST.SETUP.renk) +
      k(L("Boşta", "Idle"), cnt.IDLE, ST.IDLE.renk) + k(L("Ort. OEE", "Avg. OEE"), pct(avgO)) + k(L("Üretim (12 sa)", "Output (12 h)"), fmt(g)) + k(L("Fire oranı", "Scrap rate"), (g + sc ? (sc / (g + sc) * 100).toFixed(1) : "0") + "%");
  }

  function renderHourly() {
    const h = hourIdx(), bars = [];
    let max = 1, tot = 0;
    for (let i = h - 11; i <= h; i++) { const v = hourly[i] ? hourly[i].good : 0; bars.push([i, v]); max = Math.max(max, v); tot += v; }
    const w = 600 / 12;
    $("scHourly").innerHTML = bars.map(([i, v], j) => {
      const bh = (v / max) * 68, x = j * w + 4, lab = String(new Date(i * 3600e3).getHours()).padStart(2, "0");
      return `<rect x="${x}" y="${72 - bh}" width="${w - 8}" height="${bh}" rx="3" fill="${j === 11 ? "#e8a33d" : "#3b82f6"}" opacity="${j === 11 ? 1 : 0.75}"><title>${lab}:00 · ${fmt(v)} ${L("adet", "pcs")}</title></rect>
        <text x="${x + (w - 8) / 2}" y="86" text-anchor="middle" fill="#93a3b8" style="font:10px var(--mono)">${lab}</text>`;
    }).join("");
    $("scHourlyTotal").textContent = L("toplam ", "total ") + fmt(tot);
  }

  function renderFaults() {
    const fs = M.filter((m) => m.st === "FAULT").sort((a, b) => a.since - b.since);
    $("scFaults").innerHTML = fs.length ? fs.map((m) =>
      `<li data-k="${m.kod}"><span><b>${m.kod}</b> ${esc(tf(m.reason))}</span><span>${t - m.since} ${L("dk", "min")}</span></li>`).join("")
      : `<li class="empty">${L("Aktif arıza yok", "No active faults")}</li>`;
  }

  function renderLog() {
    $("scLog").innerHTML = log.length ? log.slice(0, 25).map((e) =>
      `<li class="${e.cls}"><time>${hhmm(new Date(T0 + e.t * 60e3))}</time>${esc(e.text)}</li>`).join("") : `<li class="empty">${L("Henüz olay yok", "No events yet")}</li>`;
  }

  function renderDetail() {
    const box = $("scDetail");
    if (!sel) { box.innerHTML = `<p class="muted">${L("Ayrıntı için plandaki bir makineye tıklayın.", "Click a machine on the plan for details.")}</p>`; return; }
    const m = byKod[sel], o = oee(m), st = ST[m.st];
    const prog = m.job ? Math.min(1, m.job.done / m.job.hedef) : 0;
    const row = (l, v, c) => `<span>${l}</span><div class="bar"><i style="width:${Math.round(v * 100)}%;background:${c}"></i></div><b>${pct(v)}</b>`;
    box.innerHTML = `<div class="det">
      <div class="det__h"><div><h3>${m.kod}</h3><small>${esc(tn(m.ad))}</small></div>
        <span class="badge" style="background:${st.renk}">${st.ad.toUpperCase()}</span></div>
      <dl>
        <dt>${L("Durum", "Status")}</dt><dd>${m.reason ? esc(tf(m.reason)) + " · " : ""}${t - m.since} ${L("dk", "min")}</dd>
        <dt>${L("İş emri", "Work order")}</dt><dd>${m.job ? m.job.no : "—"}</dd>
        <dt>${L("Ürün", "Product")}</dt><dd>${m.job ? esc(tn(m.job.urun)) : "—"}</dd>
        <dt>${L("İlerleme", "Progress")}</dt><dd>${m.job ? `${fmt(m.job.done)} / ${fmt(m.job.hedef)}` : "—"}</dd>
        <dt>${L("Fire", "Scrap")}</dt><dd>${m.job ? fmt(m.job.fire) + L(" adet", " pcs") : "—"}</dd>
        <dt>${L("Çalışan", "Crew")}</dt><dd>${m.kisi} ${L("kişi", "people")}</dd>
      </dl>
      <div class="bar"><i style="width:${Math.round(prog * 100)}%;background:#93c5fd"></i></div>
      <div class="oee">${row(L("Kullanılabilirlik", "Availability"), o.A, "#38bdf8")}${row(L("Performans", "Performance"), o.P, "#a78bfa")}${row(L("Kalite", "Quality"), o.Q, "#34d399")}${row("OEE", o.O, "#e8a33d")}</div>
      <h4 style="margin-top:12px">${L("Son olaylar", "Recent events")}</h4>
      <ul class="log">${m.ev.map((e) => `<li class="${e.cls}"><time>${hhmm(new Date(T0 + e.t * 60e3))}</time>${esc(e.text.replace(m.kod + " · ", ""))}</li>`).join("") || '<li class="empty">—</li>'}</ul>
    </div>`;
  }

  function showTip(m, cx, cy) {
    const o = oee(m), st = ST[m.st];
    const prog = m.job ? Math.min(1, m.job.done / m.job.hedef) : 0;
    tip.innerHTML = `<h5>${m.kod} <span style="color:${st.renk}">● ${st.ad}</span></h5>
      <div style="display:block;color:#93a3b8;margin-bottom:6px">${esc(tn(m.ad))}</div>
      ${m.job ? `<div><span>${L("İş emri", "Work order")}</span>${m.job.no}</div><div><span>${L("Ürün", "Product")}</span></div><div style="display:block;color:#fff;margin-bottom:4px">${esc(tn(m.job.urun))}</div>
      <div><span>${L("İlerleme", "Progress")}</span>${fmt(m.job.done)} / ${fmt(m.job.hedef)} (${L("%" + Math.round(prog * 100), Math.round(prog * 100) + "%")})</div>` : ""}
      ${m.reason ? `<div><span>${L("Sebep", "Reason")}</span>${esc(tf(m.reason))}</div>` : ""}
      <div><span>${L("Süre", "Duration")}</span>${t - m.since} ${L("dk", "min")}</div><div><span>OEE</span>${pct(o.O)}</div>`;
    tip.hidden = false;
    const rr = root.getBoundingClientRect();
    let x = cx - rr.left + 14, y = cy - rr.top + 14;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    if (x + tw > rr.width - 8) x = cx - rr.left - tw - 14;
    if (y + th > rr.height - 8) y = cy - rr.top - th - 14;
    tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
  }

  function select(kod) {
    sel = kod;
    const m = byKod[kod];
    if (m && m.f !== floor) { floor = m.f; renderFloors(); drawFloor(); }
    renderFloor(); renderDetail();
  }

  // ---------- events ----------
  $("scFloors").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    floor = b.dataset.f; renderFloors(); drawFloor(); tip.hidden = true;
  });
  $("scLegend").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const k = b.dataset.st; hidden.has(k) ? hidden.delete(k) : hidden.add(k);
    renderLegend(); renderFloor();
  });
  plan.addEventListener("pointermove", (e) => {
    const g = e.target.closest(".m");
    if (!g) { tip.hidden = true; return; }
    showTip(byKod[g.dataset.k], e.clientX, e.clientY);
  });
  plan.addEventListener("pointerleave", () => { tip.hidden = true; });
  plan.addEventListener("click", (e) => {
    const g = e.target.closest(".m"); if (!g) return;
    select(g.dataset.k);
    if (e.pointerType === "touch" || e.pointerType === "pen") showTip(byKod[g.dataset.k], e.clientX, e.clientY);
  });
  plan.addEventListener("keydown", (e) => {
    const g = e.target.closest(".m");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(g.dataset.k); }
  });
  $("scFaults").addEventListener("click", (e) => { const li = e.target.closest("li[data-k]"); if (li) select(li.dataset.k); });

  let speed = 1, paused = false, visible = true;
  root.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
    root.querySelectorAll(".seg button").forEach((x) => x.classList.remove("is-on"));
    b.classList.add("is-on"); speed = +b.dataset.speed;
  }));
  const pauseBtn = $("scPause");
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "▶" : "❚❚";
    pauseBtn.setAttribute("aria-label", paused ? L("Devam et", "Resume") : L("Duraklat", "Pause"));
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: "200px" }).observe(root);
  }

  function renderAll() {
    $("scClock").textContent = hhmm(simDate());
    renderKpis(); renderFloors(); renderFloor(); renderHourly(); renderFaults(); renderLog(); renderDetail();
  }

  // ---------- public engine (hero strip, tour, toasts) ----------
  const tickers = [], faultSubs = [];
  function injectFault() {
    let pool = M.filter((m) => m.f === floor && m.st === "RUN");
    if (!pool.length) pool = M.filter((m) => m.st === "RUN");
    if (!pool.length) return null;
    const m = pick(pool), f = pickFault();
    setState(m, "FAULT", ri(15, 30), f);
    event(m, "f", `${m.kod} · ${tf(f)} (${L("tetiklendi", "triggered")})`);
    renderAll();
    faultSubs.forEach((fn) => fn(m, true));
    tickers.forEach((fn) => fn());
    return m;
  }
  window.SCADA = {
    M, ST, oee, select, injectFault, tf, tn, hourly, hourIdx, log, now: () => t, T0,
    isVisible: () => visible,
    onTick: (fn) => tickers.push(fn),
    onFault: (fn) => faultSubs.push(fn),
    runFirstOnFloor: () => plan.querySelector(".m:not(.is-dim)")
  };

  renderLegend(); drawFloor(); renderAll();
  setInterval(() => {
    if (paused || document.hidden) return;
    for (let i = 0; i < speed; i++) step();
    if (visible) renderAll();
    tickers.forEach((fn) => fn());
    while (newFaults.length) { const m = newFaults.shift(); faultSubs.forEach((fn) => fn(m, false)); }
  }, 1000);
})();
