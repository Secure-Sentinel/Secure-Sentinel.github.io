/* English strings for the static page. Turkish is the HTML default. */
{
  const EN = {
    skip: "Skip to content", brandSub: "Industrial Engineer", navFix: "Notice – Fix", navFm: "Scrap matrix", navProj: "Projects", navCalc: "Calculator",
    navExp: "Experience", cvDl: "Download CV", menu: "Menu",
    heroKicker: "Digital transformation and business intelligence · Kocaeli / Istanbul",
    heroTitle: "I turn factory data into tools people use every day.",
    heroLead: "I model ERP and machine data in SQL and turn processes scattered across paper and Excel into monitoring screens, tracking apps and management reports. On scrap, energy, cost and pricing, I find the problem on the shop floor and get the fix into daily use.",
    figsLabel: "Key results", fig1: "lower energy bill, despite tariff increases", fig2: "machines on one monitoring screen",
    fig3: "users on license-free reporting", fig4b: "days→min", fig4: "time to prepare a quotation",
    plantTitle: "Live: 48-machine production simulation", openScada: "Open the web SCADA demo", rqBtn: "30-second summary for recruiters",
    plantHint: "Click a tile to open that machine in the SCADA screen",
    nfKicker: "How I work", nfTitle: "I notice it on the shop floor first, then I fix it for good",
    nfLead: "Drag the slider: on the left, scrap tracking as I found it; on the right, the app I built. The rows on the right show what I noticed and fixed in other projects. Click a row to open the case.",
    baApp: "Scrap tracking · line / machine / operator", baK1: "Scrap rate today", baK2: "Missing records", baK3: "Entry time",
    baP1: "Sheet jam", baP2: "Die setup", baP3: "Material", baP4: "Other", baP5: "Operator",
    xlDate: "Date", xlMac: "Machine", xlScrap: "Scrap", xlReason: "Reason", baNote: "\"Why don't the scrap totals add up?\"",
    before: "Before", after: "After",
    baCap: "Illustrative view, sample data. The real difference: the same machine was recorded under three spellings; selection-based entry made the app the single source.",
    r1: "Go to the floor", r1d: "Watch the process where it happens, collect the paper and the Excel files, see who loses time on what.",
    r2: "Find the data", r2d: "Map the ERP tables, spot missing records, agree on one source of truth.",
    r3: "Fix it fast", r3d: "A SQL model, a report or an app. A working first version within days, with AI tools.",
    r4: "Adopt and measure", r4d: "Refine it with the users, train them on the floor, measure before and after.",
    pKicker: "Case studies", pTitle: "12 projects: problem, intervention, result",
    pLead: "Commercial figures are given as percentages or scope. Click a card to open the case step by step; use the arrows to move between cases.",
    fAll: "All", fU: "Production and cost", fV: "Data and BI", fD: "Digitalization", fA: "Infrastructure and automation",
    sKicker: "Live demo · synthetic data", sTitle: "Web SCADA: production monitoring screen",
    sLead: "A web rebuild of the monitoring screen I built in Power BI at work: 48 machines on 3 floors. Hover over a machine to see its work order, progress and OEE. Trigger a fault yourself and watch how the screen reacts.",
    sBar: "TEST FİRMA A.Ş. · Production monitoring", sim: "SIMULATION", tour: "Guided tour", inject: "Trigger a fault",
    hourly: "Last 12 hours · hourly output (pcs)", activeFaults: "Active faults", eventLog: "Event log",
    sqlTitle: "The SQL behind the screen", sqlLead: "Simplified versions of the queries in the real setup. The result table on the right is recalculated every second from the live simulation above.",
    sNote: "In the real setup, data is read with SQL from the job-start and fault records operators enter into the ERP (Netsis); there is no PLC link. This demo brings the same logic to life in the browser with a synthetic data generator.",
    cKicker: "Calculator", cTitle: "What does a small improvement in scrap and energy save in a year?",
    cLead: "Slide in your own plant's numbers. In real projects my first job is to make these two items measurable; savings start where measurement starts.",
    cOut: "Estimated annual saving", cFire: "Read the scrap case", cEnergy: "Read the energy case",
    pfKicker: "Power BI portfolio", pfTitle: "Four reports, 23 pages, 130 DAX measures",
    pfLead: "Star schema, time intelligence, hierarchy-aware measures and version control with .pbip. All data is synthetic; clone the repo and refresh the reports yourself.",
    eKicker: "Experience", eTitle: "Career path", uni: "Balıkesir University", deg: "B.Sc. Industrial Engineering", miuul: "Data Analytics & AI Bootcamp",
    skKicker: "Skills", skTitle: "Toolbox",
    ctKicker: "Contact", ctTitle: "Let's work together on your next digital transformation project",
    ctLead: "Open to roles in manufacturing digital transformation, business intelligence and ERP. Kocaeli (Gebze, Çayırova, Dilovası) and Istanbul's Anatolian side; on-site, hybrid or remote.",
    email: "Email", foot: "All company, production and report data on this site is synthetic.",
    fabL: "Recruiter ", fab: "30-sec summary", rqTitle: "Berk Yıldırım in 30 seconds",
    rqSub: "Industrial engineer · Production BI Analyst · 3+ years in manufacturing", rqRoles: "Target roles",
    rqRolesList: "<li>Production BI / business intelligence specialist</li><li>Digital transformation specialist</li><li>ERP process engineer</li><li>Data analyst (manufacturing)</li>",
    rqLog: "Logistics", rqLogList: "<li>Based in Çayırova, Kocaeli; easy commute to Gebze and Istanbul's Anatolian side</li><li>On-site, hybrid or remote</li><li>Military service completed · English B1+</li>",
    rqF1: "lower energy bill", rqF2: "machines on one screen", rqF3: "license-free report users", rqF4: "quotation time",
    rqTop: "Three strongest cases", copy: "Copy link",
    fmKicker: "Scrap matrix · synthetic data", fmTitle: "What happened before tells you what to watch this week",
    fmLead: "From my scrap work at a brake drum and brake disc manufacturer: 50+ products in rows, weeks in columns, scrap rate in each cell. Hover over a cell to see the causes with shift, team and machine. The agenda on the right lists the products planned for this week, ranked by their past scrap.",
    fmLogic: "The logic behind it: SQL and risk score",
    showLabel: "Featured work", sh1: "Scrap matrix", sh1d: "50+ products × 12 weeks; cause, shift, machine and this week's risk",
    sh2: "Web SCADA + SQL", sh2d: "Live 48-machine monitoring screen and the queries behind it",
    sh3: "Savings calculator", sh3d: "What a small gain in scrap and energy is worth per year",
    sh4: "Power BI portfolio", sh4d: "4 reports, 23 pages, 130 DAX measures"
  };
  const UI = {
    tr: { noticed: "Fark Et", fixed: "Düzelt", intervention: "Müdahale", result: "Sonuç", role: "Benim rolüm", tools: "Araçlar", toDemo: "Canlı demoya git",
      pages: "sayfa", visuals: "görsel", measures: "DAX ölçüsü", github: "GitHub'da incele", running: "çalışıyor", faults: "arıza", setup: "ayar", avgOee: "Ort. OEE",
      groups: ["Pres", "Kesim", "Matbaa ve dijital", "Montaj"], show: "Göster", triggered: "tetiklendi", copied: "Kopyalandı ✓", copy: "Linki kopyala",
      firstTime: "<b>İlk kez mi?</b> 4 adımlık turla ekranı tanıyın.", startTour: "Turu başlat",
      nudge: "<b>İşe alımda mısınız?</b><br>Roller, konum, sonuçlar ve CV tek ekranda.", close: "Kapat", skip: "Geç", back: "Geri", next: "İleri",
      tour: [["Makineyi inceleyin", "Bir makinenin üzerine gelin ya da dokunun: iş emri, ürün, ilerleme ve OEE görünür. Tıklayınca sağda ayrıntı açılır."],
        ["Arızalar öne çıkar", "Kırmızı yanıp sönen makineler arızada. Listeden birine tıklayınca ilgili kat açılır ve makine seçilir; süre dakika dakika işler."],
        ["OEE kırılımı", "Kullanılabilirlik × performans × kalite. Son olaylar makinenin kalıp değişimi, arıza ve üretim geçmişini gösterir."],
        ["Siz deneyin", "Bir arıza tetikleyin: makine kırmızıya döner, KPI'lar ve olay akışı anında güncellenir."]],
      themeDark: "Koyu temaya geç", themeLight: "Açık temaya geç" },
    en: { noticed: "Notice", fixed: "Fix", intervention: "Intervention", result: "Result", role: "My role", tools: "Tools", toDemo: "Go to the live demo",
      pages: "pages", visuals: "visuals", measures: "DAX measures", github: "View on GitHub", running: "running", faults: "faults", setup: "setup", avgOee: "Avg. OEE",
      groups: ["Press", "Cutting", "Print and digital", "Assembly"], show: "Show", triggered: "triggered", copied: "Copied ✓", copy: "Copy link",
      firstTime: "<b>First time here?</b> Take a 4-step tour of the screen.", startTour: "Start tour",
      nudge: "<b>Hiring?</b><br>Roles, location, results and CV on one screen.", close: "Close", skip: "Skip", back: "Back", next: "Next",
      tour: [["Inspect a machine", "Hover over or tap a machine to see its work order, product, progress and OEE. Click it to open the details on the right."],
        ["Faults stand out", "Machines blinking red are down. Click one in the list to jump to its floor and select it; the downtime counts up minute by minute."],
        ["OEE breakdown", "Availability × performance × quality. Recent events show the machine's die changes, faults and production history."],
        ["Try it yourself", "Trigger a fault: the machine turns red and the KPIs and event log update instantly."]],
      themeDark: "Switch to dark theme", themeLight: "Switch to light theme" }
  };
  window.UI = UI[window.LANG] || UI.tr;
  if (window.LANG === "en") {
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = EN[el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    document.querySelectorAll("[data-i18n-label]").forEach((el) => { const v = EN[el.dataset.i18nLabel]; if (v != null) el.setAttribute("aria-label", v); });
    document.querySelectorAll("[data-cv]").forEach((a) => { a.href = "cv/Berk_Yildirim_CV_EN.pdf"; if (a.textContent.trim() === "CV (TR)") a.textContent = "CV (EN)"; });
    document.querySelectorAll("[data-cv-alt]").forEach((a) => { a.href = "cv/Berk_Yildirim_CV_TR.pdf"; a.textContent = "CV (TR)"; });
    document.title = "Berk Yıldırım";
    const lb = document.getElementById("langBtn");
    if (lb) { lb.textContent = "TR"; lb.href = "?lang=tr"; lb.hreflang = "tr"; lb.setAttribute("aria-label", "Türkçe"); }
  }
}
