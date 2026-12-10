/* ============================================================
   ORCHESTRATOR — Showcase (v2) · interações
   ============================================================ */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var CYAN = "#22d3ee";
  var VIOLET = "#a855f7";
  var GRID = "rgba(255,255,255,0.06)";
  var TICK = "#9aa7b8";

  /* ---------- Nav: scroll + mobile ---------- */
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  window.addEventListener("scroll", function () {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 20);
  });

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = mobileMenu.hasAttribute("hidden");
      if (open) { mobileMenu.removeAttribute("hidden"); }
      else { mobileMenu.setAttribute("hidden", ""); }
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.setAttribute("hidden", "");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          revObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll(".counter");
  if ("IntersectionObserver" in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCounter(e.target); cObs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cObs.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Speed bars ---------- */
  var speedFills = document.querySelectorAll(".speed__fill");
  if ("IntersectionObserver" in window) {
    var sObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var w = e.target.style.getPropertyValue("--w") || "0%";
          e.target.style.width = w;
          sObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    speedFills.forEach(function (el) { sObs.observe(el); });
  } else {
    speedFills.forEach(function (el) { el.style.width = el.style.getPropertyValue("--w"); });
  }

  /* ---------- Modal (detalhe dos cartões de trabalho) ---------- */
  var JOBS = {
    fullstack: { title: "Fullstack", desc: "Features ponta a ponta em React/Next.js + Node/Python, do wireframe à produção.", examples: ["SaaS multi-tenant em 3 dias (auth + billing + dashboards)", "Migração Pages Router → App Router sem downtime", "API REST + OpenAPI com 60 endpoints testados"] },
    frontend: { title: "Frontend", desc: "Componentes responsivos, acessíveis (WCAG 2.2) e animados.", examples: ["Design system com 40 componentes documentados", "Landing page convertendo 2x com A/B test", "Refactor de 120 botões para compound components"] },
    backend: { title: "Backend", desc: "APIs REST/GraphQL com contratos claros e OpenAPI.", examples: ["Gateway de pagamentos com Stripe + webhooks", "Worker de fila BullMQ para 1M jobs/mês", "Postgres com RLS para multi-tenant seguro"] },
    devops: { title: "DevOps / Cloud", desc: "IaC, deploy, GitOps e observabilidade de ponta a ponta.", examples: ["Pipeline CI/CD com rollback automático em 8 min", "Terraform: 12 serviços em AWS com custo -35%", "K8s: helm chart + HPA para picos de tráfego"] },
    seguranca: { title: "Segurança", desc: "Auditoria OWASP, hardening e relatórios acionáveis.", examples: ["Auditoria de 50 endpoints em 11 min (0 críticas)", "Hardening de 8 containers + CSP strict", "Pentest de API com correção automática"] },
    qa: { title: "Testes / QA", desc: "Suítes unit/integração/E2E e quality gates.", examples: ["132 testes automatizados, cobertura 92%", "40 testes E2E Playwright em pipeline", "Mutation testing subindo score de 64→88%"] },
    lgpd: { title: "LGPD", desc: "Conformidade ANPD, ROPA e bases legais mapeadas.", examples: ["Parecer de conformidade para 120k registros", "Banner de consentimento + revogação 1 clique", "ROPA completa com 14 categorias de dado"] },
    emag: { title: "Acessibilidade eMAG", desc: "Auditoria eMAG 3.1 / WCAG 2.2 para sites públicos.", examples: ["Auditoria de 30 telas com NVDA", "Correção de 45 contrastes e foco", "Modo alto contraste + navegação por teclado"] },
    bim: { title: "Engenharia BIM", desc: "Arquitetura paramétrica e export IFC interoperável.", examples: ["Prédio de 12 pavimentos em 23 min", "Quantitativo automático de 1.240 m² de paredes", "IFC4 validado para coordenação MEP"] },
    mecanica: { title: "Engenharia Mecânica", desc: "Peças paramétricas OpenSCAD → STL para manufatura.", examples: ["Engrenagem involuta Ø 80 mm em STL", "Flange ASME com furação paramétrica", "Suporte impresso em 3D com tensão validada"] },
    estrutural: { title: "Engenharia Estrutural", desc: "Análise FEM FreeCAD + CalculiX com validação analítica.", examples: ["Viga contínua: 98,7% de concordância", "Treliça metálica com fator 1,8", "Laje fungiforme com malha determinística"] },
    eletrica: { title: "Engenharia Elétrica", desc: "PCBs KiCad 10 → Gerbers de fabricação.", examples: ["Placa IoT 2 camadas em 9 min", "Gerbers + BOM com 42 componentes", "DFM check: 0 violações de folga"] },
    ia: { title: "IA / LLM", desc: "Integração, RAG, embeddings e chatbots de produção.", examples: ["RAG sobre 5k docs com reranking", "Chatbot de suporte com 92% de acerto", "Fine-tune de classificador de tickets"] },
    automacao: { title: "Automação n8n", desc: "Workflows, webhooks e integrações entre sistemas.", examples: ["Pipeline de lead → CRM → e-mail em 1 h", "Webhook Devin→n8n para posts diários", "Sincronização de 3 planilhas em tempo real"] },
    docs: { title: "Documentação", desc: "README, ADR, changelog e docs técnicas geradas.", examples: ["README + 12 ADRs para novo produto", "Changelog automático via conventional commits", "Doc de arquitetura com diagramas C4"] }
  };

  var modal = document.getElementById("jobModal");
  var modalTitle = document.getElementById("modalTitle");
  var modalDesc = document.getElementById("modalDesc");
  var modalList = document.getElementById("modalList");

  function openModal(key) {
    var job = JOBS[key];
    if (!job || !modal) return;
    modalTitle.textContent = job.title;
    modalDesc.textContent = job.desc;
    modalList.innerHTML = "";
    job.examples.forEach(function (ex) {
      var li = document.createElement("li");
      li.textContent = ex;
      modalList.appendChild(li);
    });
    modal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }
  if (modal) {
    document.querySelectorAll("#jobCards .card").forEach(function (card) {
      card.addEventListener("click", function () { openModal(card.getAttribute("data-job")); });
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(card.getAttribute("data-job")); }
      });
    });
    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hasAttribute("hidden")) closeModal();
    });
  }

  /* ---------- Hero particles ---------- */
  var canvas = document.getElementById("particles");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var W, H, pts, raf;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      var n = Math.min(70, Math.floor((W * H) / 16000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 1.8 + 0.6 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = "rgba(34,211,238,0.7)"; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(168,85,247," + (0.18 * (1 - d / 120)) + ")"; ctx.lineWidth = 1; ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize);
    if (!reduce) draw(); else { /* desenha um frame estático */ draw(); cancelAnimationFrame(raf); }
  }

  /* ---------- Dashboards (Chart.js) ---------- */
  function neonGradient(context, color) {
    var g = context.createLinearGradient(0, 0, 0, 240);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(34,211,238,0.05)");
    return g;
  }
  function baseOpts() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: TICK, font: { size: 11 } } } },
      scales: {
        x: { ticks: { color: TICK, font: { size: 10 } }, grid: { color: GRID } },
        y: { ticks: { color: TICK, font: { size: 10 } }, grid: { color: GRID } }
      }
    };
  }

  function buildCharts() {
    if (typeof Chart === "undefined") return; // offline: ignora graciosamente
    Chart.defaults.color = TICK;
    Chart.defaults.font.family = "Inter, system-ui, sans-serif";

    var d1 = document.getElementById("chart1");
    if (d1) new Chart(d1, { type: "pie", data: { labels: ["Fullstack","Frontend","Backend","DevOps","Segurança","QA","LGPD","eMAG","Engenharia","IA/LLM","Automação","Docs"], datasets: [{ data: [120,95,110,70,60,65,40,35,80,90,55,45], backgroundColor: ["#22d3ee","#7c3aed","#a855f7","#38bdf8","#f472b6","#34d399","#fbbf24","#fb7185","#60a5fa","#c084fc","#2dd4bf","#a3e635"], borderColor: "#05060a", borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { color: TICK, font: { size: 10 }, boxWidth: 12 } } } } });

    var d2 = document.getElementById("chart2");
    if (d2) { var t2 = []; for (var i = 0; i < 30; i++) t2.push(Math.round(12000 * (i / 29) * (0.6 + 0.4 * Math.random()))); new Chart(d2, { type: "line", data: { labels: t2.map(function (_, i) { return "D" + (i + 1); }), datasets: [{ label: "Tarefas/dia", data: t2, borderColor: CYAN, backgroundColor: neonGradient(d2.getContext("2d"), "rgba(34,211,238,0.35)"), fill: true, tension: 0.35, pointRadius: 0 }] }, options: baseOpts() }); }

    var d3 = document.getElementById("chart3");
    if (d3) new Chart(d3, { type: "bar", data: { labels: ["Equipe tradicional (dias)","Orchestrator (min)"], datasets: [{ label: "Tempo", data: [9.5, 0.08], backgroundColor: ["#ef4444","#22d3ee"], borderRadius: 8 }] }, options: baseOpts() });

    var d4 = document.getElementById("chart4");
    if (d4) new Chart(d4, { type: "bar", data: { labels: ["Equipe 12 pessoas / mês","Orchestrator / mês"], datasets: [{ label: "Custo (R$)", data: [180000, 4200], backgroundColor: ["#ef4444","#a855f7"], borderRadius: 8 }] }, options: baseOpts() });

    var d5 = document.getElementById("chart5");
    if (d5) new Chart(d5, { type: "doughnut", data: { labels: ["Aprovado no gate","Retrabalho"], datasets: [{ data: [98, 2], backgroundColor: ["#22d3ee","#f59e0b"], borderColor: "#05060a", borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { labels: { color: TICK, font: { size: 11 } } } } } });

    var d6 = document.getElementById("chart6");
    if (d6) { var t6 = []; for (var k = 0; k < 12; k++) t6.push(Math.round(20 + k * 9 + Math.random() * 8)); new Chart(d6, { type: "line", data: { labels: t6.map(function (_, i) { return "T" + (i + 1); }), datasets: [{ label: "Agentes simultâneos", data: t6, borderColor: VIOLET, backgroundColor: neonGradient(d6.getContext("2d"), "rgba(168,85,247,0.35)"), fill: true, tension: 0.35, pointRadius: 0 }] }, options: baseOpts() }); }

    var d7 = document.getElementById("chart7");
    if (d7) new Chart(d7, { type: "line", data: { labels: ["M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"], datasets: [{ label: "ROI acumulado (R$ mil)", data: [0,18,42,75,120,180,255,340,440,560,700,860], borderColor: CYAN, backgroundColor: neonGradient(d7.getContext("2d"), "rgba(34,211,238,0.35)"), fill: true, tension: 0.3, pointRadius: 2 }] }, options: baseOpts() });

    var d8 = document.getElementById("chart8");
    if (d8) new Chart(d8, { type: "radar", data: { labels: ["Dev","QA","DevOps","Design","Segurança","Conformidade"], datasets: [{ label: "Utilização %", data: [95,88,82,78,90,85], borderColor: VIOLET, backgroundColor: "rgba(168,85,247,0.25)", pointBackgroundColor: CYAN }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: TICK, font: { size: 11 } } } }, scales: { r: { ticks: { color: TICK, backdropColor: "transparent", font: { size: 9 } }, grid: { color: GRID }, angleLines: { color: GRID }, pointLabels: { color: TICK, font: { size: 10 } } } } } });

    var d9 = document.getElementById("chart9");
    if (d9) new Chart(d9, { type: "bar", data: { labels: ["Web","API","Engenharia","IA/LLM","Automação"], datasets: [{ label: "Latência (ms)", data: [120,90,200,350,60], backgroundColor: ["#22d3ee","#38bdf8","#a855f7","#c084fc","#2dd4bf"], borderRadius: 6 }] }, options: baseOpts() });

    var d10 = document.getElementById("chart10");
    if (d10) new Chart(d10, { type: "doughnut", data: { labels: ["Roteamento","Execução","Skills","Fallback","Observabilidade"], datasets: [{ data: [99,98,97,99,99], backgroundColor: ["#22d3ee","#7c3aed","#a855f7","#34d399","#fbbf24"], borderColor: "#05060a", borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: { position: "right", labels: { color: TICK, font: { size: 10 }, boxWidth: 12 } } } } });
  }

  var dashSection = document.getElementById("dashboards");
  if (dashSection && "IntersectionObserver" in window) {
    var dObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { buildCharts(); dObs.disconnect(); }
      });
    }, { threshold: 0.15 });
    dObs.observe(dashSection);
  } else {
    buildCharts();
  }

  /* Fallback: garante visibilidade caso o observer falhe */
  window.addEventListener("load", function () {
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) { el.classList.add("is-visible"); });
    }, 1800);
  });

  /* ---------- Cursor neon + rastro ---------- */
  (function () {
    if (window.matchMedia && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var dot = document.createElement("div"); dot.className = "cursor-dot";
    var ring = document.createElement("div"); ring.className = "cursor-ring";
    document.body.appendChild(dot); document.body.appendChild(ring);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      var t = document.createElement("div"); t.className = "cursor-trail";
      t.style.left = mx + "px"; t.style.top = my + "px";
      document.body.appendChild(t);
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 600);
    });
    document.addEventListener("mousedown", function () { ring.classList.add("is-down"); });
    document.addEventListener("mouseup", function () { ring.classList.remove("is-down"); });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
    document.documentElement.style.cursor = "none";
  })();

  /* Mermaid */
  if (window.mermaid) {
    mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "loose" });
    mermaid.run();
  }

  /* Prova real - roteamento ao vivo */
  (function () {
    var goals = [
      ["crie um componente react com typescript", "fullstack-engineer", "nodejs-backend"],
      ["faca uma auditoria owasp no login", "security-auditor", "general"],
      ["gere a planta bim de um predio", "engenharia-bim", "general"],
      ["configure deploy kubernetes com helm", "devops-engineer", "docker-environment"],
      ["implemente api fastapi com autenticacao", "python-fastapi", "nodejs-backend"],
      ["automatizar pipeline ci/cd github actions", "ci-cd-pipeline", "devops-engineer"],
      ["analise conformidade lgpd dos dados", "lgpd-compliance", "general"],
      ["projete uma engrenagem em stl", "engenharia-mecanica", "engenharia-bim"]
    ];
    var g = document.getElementById("pl-goal"), a = document.getElementById("pl-agentname"),
        f = document.getElementById("pl-fb"), ag = document.getElementById("pl-agent"),
        orch = document.getElementById("pl-orch"), user = document.getElementById("pl-user");
    if (!g) return;
    var i = 0;
    function tick() {
      var r = goals[i % goals.length]; i++;
      g.textContent = "Objetivo: " + r[0];
      a.textContent = r[1]; f.textContent = r[2]; ag.textContent = r[1];
      user.classList.add("is-active"); orch.classList.add("is-active"); ag.classList.remove("is-active");
      setTimeout(function () { user.classList.remove("is-active"); }, 600);
      setTimeout(function () { orch.classList.remove("is-active"); ag.classList.add("is-active"); }, 1300);
    }
    tick();
    setInterval(tick, 2600);
  })();

  /* Transcricao da narracao */
  var nt = document.getElementById("narrationToggle"), ntx = document.getElementById("narrationText");
  if (nt && ntx) {
    nt.addEventListener("click", function () {
      var open = !ntx.hidden;
      ntx.hidden = open;
      nt.textContent = open ? "Ver transcrição completa ▾" : "Ocultar transcrição ▴";
    });
  }

  /* Musica de fundo sincronizada com a narracao */
  var narr = document.querySelector(".hero__narration-audio"),
      mus = document.getElementById("musicaFundo");
  if (narr && mus) {
    mus.volume = 0.10;
    narr.addEventListener("play", function () { mus.play(); });
    narr.addEventListener("pause", function () { mus.pause(); });
    narr.addEventListener("ended", function () { mus.pause(); mus.currentTime = 0; });
  }
})();

// copiar comandos de instalação
document.querySelectorAll('.install__copy').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var code = btn.parentElement.querySelector('code');
    if (!code) return;
    navigator.clipboard.writeText(code.textContent).then(function () {
      btn.textContent = 'copiado ✓';
      btn.classList.add('copied');
      setTimeout(function () { btn.textContent = 'copiar'; btn.classList.remove('copied'); }, 1800);
    });
  });
});
