(function () {
  "use strict";
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const REPO = "https://github.com/Secure-Sentinel/powerbi-portfolio/tree/main/";

  // nav
  const tog = $(".nav__toggle"), links = $("#navlinks");
  tog.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    tog.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") links.classList.remove("is-open"); });
  $("#yr").textContent = new Date().getFullYear();

  // dialogs
  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.hasAttribute("data-close")) d.close(); });
  });

  // case cards
  const cards = $("#cards");
  cards.innerHTML = C.cases.map((c) => `
    <button class="card" data-cat="${c.cat}" data-id="${c.id}" aria-haspopup="dialog">
      <div class="card__top"><span class="card__ico" aria-hidden="true">${c.ico}</span><span class="card__where">${esc(c.where)}</span></div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.short)}</p>
      <div class="tags">${c.tags.slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="card__metric">${esc(c.metric)}</div>
    </button>`).join("");

  document.querySelectorAll(".chip").forEach((ch) => ch.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((x) => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
    ch.classList.add("is-on"); ch.setAttribute("aria-selected", "true");
    const f = ch.dataset.filter;
    cards.querySelectorAll(".card").forEach((cd) => cd.classList.toggle("is-hidden", f !== "all" && cd.dataset.cat !== f));
  }));

  const modal = $("#caseModal");
  cards.addEventListener("click", (e) => {
    const b = e.target.closest(".card"); if (!b) return;
    const c = C.cases.find((x) => x.id === b.dataset.id);
    $("#caseBody").innerHTML = `
      <p class="case__where">${c.ico} ${esc(c.where)}</p>
      <h2 id="caseTitle">${esc(c.title)}</h2>
      <div class="case__result"><b>Sonuç:</b> ${esc(c.result)}</div>
      <div class="case__grid">
        <div><h4>Problem</h4><p>${esc(c.problem)}</p></div>
        <div><h4>Yaklaşım</h4><p>${esc(c.approach)}</p></div>
        <div><h4>Benim rolüm</h4><p>${esc(c.role)}</p></div>
        <div><h4>Araçlar</h4><div class="tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
      </div>
      ${c.id === "scada" ? '<a class="btn btn--sm" href="#scada" data-close>Canlı demoya git →</a>' : ""}`;
    modal.showModal();
  });

  // portfolio
  const tabs = $("#pfTabs"), view = $("#pfView"), lb = $("#lightbox");
  tabs.innerHTML = C.portfolio.map((p, i) =>
    `<button role="tab" data-i="${i}" class="${i ? "" : "is-on"}" aria-selected="${!i}">${p.id} · ${esc(p.name)}</button>`).join("");
  function showPf(i) {
    const p = C.portfolio[i];
    view.innerHTML = `
      <div class="pf__meta">
        <h3>${esc(p.name)}</h3>
        <p class="muted">${esc(p.desc)}</p>
        <div class="pf__nums"><div><b>${p.pages}</b>sayfa</div><div><b>${p.visuals}</b>görsel</div><div><b>${p.measures}</b>DAX ölçüsü</div></div>
        <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <a class="btn btn--sm btn--ghost" href="${REPO + p.folder}" rel="noopener">GitHub'da incele →</a>
      </div>
      <div class="gallery">${p.imgs.map(([f, cap]) =>
        `<button data-src="assets/img/portfolio/p${p.id}-${f}.webp" data-cap="${esc(p.name + " · " + cap)}">
           <img src="assets/img/portfolio/p${p.id}-${f}.webp" alt="${esc(cap)}" loading="lazy"></button>`).join("")}</div>`;
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    tabs.querySelectorAll("button").forEach((x) => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
    b.classList.add("is-on"); b.setAttribute("aria-selected", "true");
    showPf(+b.dataset.i);
  });
  view.addEventListener("click", (e) => {
    const b = e.target.closest(".gallery button"); if (!b) return;
    $("#lbImg").src = b.dataset.src; $("#lbImg").alt = b.dataset.cap; $("#lbCap").textContent = b.dataset.cap;
    lb.showModal();
  });
  showPf(0);

  // skills
  $("#skills").innerHTML = C.skills.map(([h, xs]) =>
    `<div class="skill"><h3>${esc(h)}</h3><div class="tags">${xs.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>`).join("");

  // timeline
  $("#timeline").innerHTML = C.timeline.map((t) => `
    <li class="tl"><div class="tl__h"><h3>${esc(t.role)}</h3><span>${esc(t.date)}</span></div>
      <div class="tl__co">${esc(t.co)}</div><ul>${t.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("");
})();
