/* FelviStart — SPA prototype */

(() => {
  const { FelviData, FelviStore } = window;
  const app = document.getElementById("app");
  const toastEl = document.getElementById("xp-toast");

  let route = "landing";
  let subjectFilter = "all";
  let activePaperId = null;
  let practiceTimer = null;
  let remainingSeconds = 0;
  let practiceAnswers = {};
  let lastResult = null;
  let authMode = "register";
  let authRole = "student";

  const $ = (sel, root = document) => root.querySelector(sel);

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  function navigate(name, opts = {}) {
    if (practiceTimer && name !== "practice") {
      clearInterval(practiceTimer);
      practiceTimer = null;
    }
    route = name;
    if (opts.paperId) activePaperId = opts.paperId;
    if (opts.subject) subjectFilter = opts.subject;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function requireUser() {
    const user = FelviStore.currentUser();
    if (!user) {
      navigate("auth");
      return null;
    }
    return user;
  }

  function topbar(user) {
    const links = user
      ? `
        <button class="btn btn-ghost btn-sm" data-go="dashboard">Főoldal</button>
        <button class="btn btn-ghost btn-sm" data-go="catalog">Feladatsorok</button>
        <button class="btn btn-ghost btn-sm" data-go="settings">Beállítások</button>
        ${user.role === "parent" ? `<button class="btn btn-ghost btn-sm" data-go="parent">Szülői</button>` : ""}
        <button class="btn btn-mint btn-sm" data-action="logout">Kijelentkezés</button>
      `
      : `
        <button class="btn btn-ghost btn-sm" data-go="pricing">Csomagok</button>
        <button class="btn btn-ghost btn-sm" data-go="auth">Belépés</button>
        <button class="btn btn-primary btn-sm" data-action="start">Kezdjük</button>
      `;

    return `
      <header class="topbar" id="topbar">
        <div class="brand" data-go="${user ? "dashboard" : "landing"}">
          <span class="brand-mark">F</span>
          FelviStart
        </div>
        <div class="nav-actions">${links}</div>
      </header>
    `;
  }

  function landingView() {
    const thumbs = [
      ...Array.from({ length: 5 }, (_, i) => `assets/2026/math/scans/math-${String(i + 1).padStart(2, "0")}.webp`),
      ...Array.from({ length: 5 }, (_, i) => `assets/2026/hun/scans/hun-${String(i + 1).padStart(2, "0")}.webp`),
    ];

    return `
      ${topbar(null)}
      <main class="main">
        <section class="hero-bleed">
          <div class="hero">
            <div class="hero-copy">
              <h1 class="brand-hero">FelviStart</h1>
              <h2>Írásbeli felvételi — gyakorlat, ami tényleg számít</h2>
              <p class="lead">Matek és magyar, időzítve, magyarázattal. A te sávodra szabva.</p>
              <div class="cta-row">
                <button class="btn btn-primary btn-lg" data-action="start">Ingyenes próba</button>
                <button class="btn btn-ghost btn-lg" data-go="pricing">Csomagok</button>
              </div>
              <p class="hero-note">4–8. osztály · XP · szülői követés</p>
            </div>
          </div>
        </section>

        <section class="section" id="tracks">
          <div class="section-head">
            <h2>Melyik felvételire készülsz?</h2>
            <p>Az onboardingban kiválasztod a sávot — a katalógus mindig ehhez igazodik.</p>
          </div>
          <div class="track-grid">
            ${FelviData.TRACKS.map(
              (t) => `
              <article class="track-pick" data-action="start-track" data-track="${t.id}">
                <div class="emoji">${t.emoji}</div>
                <h3>${t.title}</h3>
                <p>${t.blurb}</p>
              </article>`
            ).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <h2>Úgy gyakorolsz, ahogy a vizsgán</h2>
            <p>Interaktív kitöltés elsődleges — a hivatalos OH anyagokra link, magyarázat a hibákhoz.</p>
          </div>
          <div class="feature-grid">
            <article class="feature-item">
              <div class="feature-icon">⏱️</div>
              <div>
                <h3>Időzített szimuláció</h3>
                <p>Countdown a feladatsor idejére. Megszakítás után folytatható.</p>
              </div>
            </article>
            <article class="feature-item">
              <div class="feature-icon">📊</div>
              <div>
                <h3>Témakör-statisztika</h3>
                <p>Látod, hol vagy erős, és hol kell még gyakorolni.</p>
              </div>
            </article>
            <article class="feature-item">
              <div class="feature-icon">✨</div>
              <div>
                <h3>XP & napi kihívás</h3>
                <p>Értelmezhető szintek: Kezdő → Gyakorlott felvételiző → Magabiztos vizsgázó.</p>
              </div>
            </article>
            <article class="feature-item">
              <div class="feature-icon">👨‍👩‍👧</div>
              <div>
                <h3>Szülői nézet</h3>
                <p>Meghívó kóddal összekapcsolás, több gyermek támogatása.</p>
              </div>
            </article>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <h2>Valós 2026-os oldalak</h2>
            <p>A prototípus a helyi asset mappa szkennjeivel és PDF-jeivel működik.</p>
          </div>
          <div class="asset-strip">
            ${thumbs
              .map(
                (src) => `
              <div class="asset-thumb"><img src="${src}" alt="Feladatsor oldal" loading="lazy" /></div>`
              )
              .join("")}
          </div>
        </section>

        <section class="section" id="pricing-section">
          <div class="section-head">
            <h2>Freemium, átláthatóan</h2>
            <p>Egy próba-feladatsor tárgyanként ingyen. Előfizetéssel a teljes archívum a sávodon.</p>
          </div>
          ${pricingCards(false)}
        </section>

        <p class="footer-lite">
          Forrásreferencia:
          <a href="${FelviData.OH_SOURCE}" target="_blank" rel="noopener">Oktatási Hivatal — központi feladatsorok</a>
          · Prototípus · FelviStart
        </p>
      </main>
    `;
  }

  function pricingCards(compact) {
    return `
      <div class="pricing-grid">
        <article class="price-card">
          <h3>Basic</h3>
          <p class="amount">Ingyenes</p>
          <p class="muted">Regisztráció után azonnal</p>
          <ul>
            <li>1 próba-feladatsor / tárgy</li>
            <li>Alap XP és napi kihívás</li>
            <li>Korlátozott magyarázat</li>
          </ul>
          <button class="btn btn-ghost" data-action="start">Regisztráció</button>
        </article>
        <article class="price-card featured">
          <span class="tag">Ajánlott</span>
          <h3>Advanced</h3>
          <p class="amount">Előfizetés</p>
          <p class="muted">Prototípusban egy kattintással „aktiválható”</p>
          <ul>
            <li>Teljes archívum a választott sávon</li>
            <li>Magyarázatok + témakör-statisztika</li>
            <li>Szülői nézet</li>
          </ul>
          <button class="btn btn-primary" data-action="${compact ? "upgrade" : "start"}">
            ${compact ? "Csomag váltása" : "Kezdd Advanced-del"}
          </button>
        </article>
      </div>
    `;
  }

  function authView() {
    const isLogin = authMode === "login";
    return `
      ${topbar(FelviStore.currentUser())}
      <main class="main">
        <div class="auth-wrap panel">
          <h1>${isLogin ? "Belépés" : "Regisztráció"}</h1>
          <p class="sub">${isLogin ? "Üdv újra — folytasd a gyakorlást." : "Hozd létre a fiókodat. Progress a böngészőben mentődik."}</p>
          ${
            !isLogin
              ? `
            <div class="role-toggle">
              <button type="button" class="${authRole === "student" ? "btn btn-ghost active" : "btn btn-ghost"}" data-action="role" data-role="student">Diák</button>
              <button type="button" class="${authRole === "parent" ? "btn btn-ghost active" : "btn btn-ghost"}" data-action="role" data-role="parent">Szülő</button>
            </div>`
              : ""
          }
          <form class="form-stack" id="auth-form">
            ${
              !isLogin
                ? `<label>Név<input name="name" type="text" required placeholder="Pl. Anna" autocomplete="name" /></label>`
                : ""
            }
            <label>E-mail<input name="email" type="email" required placeholder="te@email.hu" autocomplete="email" /></label>
            <label>Jelszó<input name="password" type="password" required minlength="4" placeholder="min. 4 karakter" autocomplete="${isLogin ? "current-password" : "new-password"}" /></label>
            <p class="form-error" id="auth-error"></p>
            <button class="btn btn-primary" type="submit">${isLogin ? "Belépés" : "Fiók létrehozása"}</button>
          </form>
          <p class="muted" style="margin-top:1rem">
            ${
              isLogin
                ? `Nincs fiókod? <button class="btn btn-ghost btn-sm" data-action="auth-mode" data-mode="register">Regisztráció</button>`
                : `Már van fiókod? <button class="btn btn-ghost btn-sm" data-action="auth-mode" data-mode="login">Belépés</button>`
            }
          </p>
        </div>
      </main>
    `;
  }

  function onboardingView(user) {
    return `
      ${topbar(user)}
      <main class="main">
        <div class="panel" style="max-width:720px;margin:1rem auto">
          <h1>Melyik felvételire készülsz?</h1>
          <p class="sub">Később a Beállításokban módosítható. A feladatsorok ehhez a sávhoz szűrődnek.</p>
          <div class="option-grid" style="margin-bottom:1.25rem">
            ${FelviData.TRACKS.map(
              (t) => `
              <button type="button" class="option-card" data-action="pick-track" data-track="${t.id}">
                <div class="emoji">${t.emoji}</div>
                <h3>${t.title}</h3>
                <p>${t.blurb}</p>
              </button>`
            ).join("")}
          </div>
          <form class="form-stack" id="onboard-extra">
            <label>Aktuális évfolyam (opcionális)
              <input name="grade" type="text" placeholder="Pl. 6." />
            </label>
            <label>Cél vizsgadátum (opcionális)
              <input name="examDate" type="date" />
            </label>
            <input type="hidden" name="track" id="track-input" value="" />
            <p class="form-error" id="onboard-error"></p>
            <button class="btn btn-mint" type="submit">Tovább a főoldalra</button>
          </form>
        </div>
      </main>
    `;
  }

  function countdownText(user) {
    if (!user.examDate) return "Állíts be vizsgadátumot a Beállításokban";
    const diff = new Date(user.examDate) - new Date();
    if (diff < 0) return "A vizsga napja elmúlt — állíts új dátumot";
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} nap a vizsgáig`;
  }

  function dashboardView(user) {
    const level = FelviData.levelForXp(user.xp || 0);
    const track = FelviData.TRACKS.find((t) => t.id === user.examTrack);
    const completed = Object.keys(user.completedPapers || {}).length;
    const today = new Date().toISOString().slice(0, 10);
    const challengeDone = user.dailyChallengeDone === today;

    return `
      ${topbar(user)}
      <main class="main">
        <div class="dash-head">
          <div>
            <h1>Szia, ${escapeHtml(user.name)}!</h1>
            <p>${track?.emoji || ""} ${track?.title || ""} · ${level.name}</p>
          </div>
          <button class="btn btn-primary" data-go="catalog">Gyakorlás kezdése</button>
        </div>

        <div class="stats-row">
          <div class="stat-tile"><div class="label">XP</div><div class="value">${user.xp || 0}</div></div>
          <div class="stat-tile"><div class="label">Szint</div><div class="value" style="font-size:1.15rem">${level.name}</div></div>
          <div class="stat-tile"><div class="label">Kész</div><div class="value">${completed}</div></div>
          <div class="stat-tile"><div class="label">Countdown</div><div class="value" style="font-size:1.05rem">${countdownText(user)}</div></div>
        </div>

        <div class="challenge-banner">
          <div>
            <h3>Napi kihívás</h3>
            <p>${challengeDone ? "Kész — +20 XP bónusz megszerezve ma." : "Oldj meg ma legalább egy feladatsort — +20 XP."}</p>
          </div>
          ${
            challengeDone
              ? `<span class="badge free">Kész ✓</span>`
              : `<button class="btn btn-mint" data-go="catalog">Indítom</button>`
          }
        </div>

        <div class="panel">
          <h2 style="margin:0 0 0.5rem">Meghívó kód szülőnek</h2>
          <p class="muted" style="margin:0 0 0.75rem">Add meg a szülőnek ezt a kódot a Szülői nézetben:</p>
          <p style="font-family:var(--font-display);font-size:1.6rem;margin:0;letter-spacing:0.12em">${user.inviteCode}</p>
        </div>
      </main>
    `;
  }

  function catalogView(user) {
    const papers = FelviData.papersForTrack(user.examTrack).filter((p) => {
      if (subjectFilter === "all") return true;
      return p.subject === subjectFilter;
    });

    return `
      ${topbar(user)}
      <main class="main">
        <div class="dash-head">
          <div>
            <h1>Feladatsorok</h1>
            <p>Szűrés a választott sáv szerint · ${user.plan === "advanced" ? "Advanced" : "Basic (1 próba / tárgy)"}</p>
          </div>
        </div>
        <div class="toolbar">
          <button class="chip ${subjectFilter === "all" ? "active" : ""}" data-action="filter" data-filter="all">Mind</button>
          <button class="chip ${subjectFilter === "math" ? "active" : ""}" data-action="filter" data-filter="math">Matek</button>
          <button class="chip ${subjectFilter === "hungarian" ? "active" : ""}" data-action="filter" data-filter="hungarian">Magyar</button>
        </div>
        <div class="papers-grid">
          ${papers
            .map((p) => {
              const locked = !FelviStore.canAccessPaper(user, p);
              const freeAccess = p.isFreeTrial;
              const done = user.completedPapers?.[p.id];
              const progress = user.inProgress?.[p.id];
              return `
                <article class="paper-card">
                  <div class="meta">
                    <span class="badge ${p.subject === "math" ? "math" : "hun"}">${p.subject === "math" ? "Matek" : "Magyar"}</span>
                    <span class="badge">${p.year}</span>
                    ${freeAccess ? `<span class="badge free">Próba</span>` : ""}
                    ${locked ? `<span class="badge lock">🔒 Advanced</span>` : ""}
                    ${done ? `<span class="badge free">${done.score}/${done.maxScore} pont</span>` : ""}
                  </div>
                  <h3>${escapeHtml(p.title)}</h3>
                  <p class="desc">${escapeHtml(p.description)}</p>
                  <p class="desc">${p.durationMinutes} perc · max ${p.maxScore} pont · ${p.licenseStatus === "own" ? "interaktív" : "OH szken"}</p>
                  <div class="paper-actions">
                    ${
                      locked
                        ? `<button class="btn btn-primary btn-sm" data-go="settings">Feloldás</button>`
                        : `<button class="btn btn-mint btn-sm" data-action="start-paper" data-id="${p.id}">${progress ? "Folytatás" : "Kitöltés"}</button>`
                    }
                    ${p.pdfUrl ? `<a class="btn btn-ghost btn-sm" href="${p.pdfUrl}" target="_blank" rel="noopener">PDF</a>` : ""}
                    ${p.sourceUrl ? `<a class="btn btn-ghost btn-sm" href="${p.sourceUrl}" target="_blank" rel="noopener">OH</a>` : ""}
                  </div>
                </article>`;
            })
            .join("")}
        </div>
      </main>
    `;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function practiceView(user) {
    const paper = FelviData.getPaper(activePaperId);
    if (!paper) {
      navigate("catalog");
      return "";
    }
    if (!FelviStore.canAccessPaper(user, paper) && !paper.isFreeTrial) {
      return `
        ${topbar(user)}
        <main class="main">
          <div class="panel lock-overlay">
            <h2>Ez a feladatsor Advanced</h2>
            <p class="muted">A Basic csomagban tárgyanként 1 próba-feladatsor érhető el.</p>
            <button class="btn btn-primary" data-action="upgrade">Advanced aktiválása</button>
          </div>
        </main>`;
    }

    const saved = user.inProgress?.[paper.id];
    if (saved?.answers && Object.keys(practiceAnswers).length === 0) {
      practiceAnswers = { ...saved.answers };
    }
    if (!practiceTimer) {
      remainingSeconds =
        saved?.remainingSeconds ?? paper.durationMinutes * 60;
      startTimer(paper.id);
    }

    return `
      ${topbar(user)}
      <main class="main">
        <div class="practice-top">
          <div>
            <strong>${escapeHtml(paper.title)}</strong>
            <div class="muted" style="font-size:0.88rem">Mentés automatikus · megszakítható</div>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
            <div class="timer ${remainingSeconds < 120 ? "warn" : ""}" id="timer">${formatTime(remainingSeconds)}</div>
            <button class="btn btn-ghost btn-sm" data-action="save-exit">Mentés & ki</button>
            <button class="btn btn-primary btn-sm" data-action="submit-paper">Értékelés</button>
          </div>
        </div>

        <div class="task-list">
          ${paper.tasks
            .map((task) => {
              return `
              <article class="task-card" data-task="${task.id}">
                <div class="task-head">
                  <strong>${task.order}. feladat</strong>
                  <span class="points">${task.maxPoints ? `${task.maxPoints} pont` : "jegyzet"}</span>
                </div>
                <p class="prompt">${escapeHtml(task.prompt)}</p>
                <div class="sub-answers">
                  ${task.fields
                    .map((f) => {
                      const key = `${task.id}.${f.id}`;
                      const val = practiceAnswers[key] ?? "";
                      if (f.type === "textarea") {
                        return `
                          <div class="sub-row">
                            <label for="${key}">${escapeHtml(f.label)}</label>
                            <textarea id="${key}" data-answer="${key}" rows="4">${escapeHtml(val)}</textarea>
                          </div>`;
                      }
                      return `
                        <div class="sub-row inline">
                          <label for="${key}">${escapeHtml(f.label)}</label>
                          <input id="${key}" data-answer="${key}" type="text" value="${escapeHtml(val)}" autocomplete="off" />
                        </div>`;
                    })
                    .join("")}
                </div>
              </article>`;
            })
            .join("")}
        </div>

        ${
          paper.scans?.length
            ? `
          <section class="scan-viewer">
            <h3>Szkennelt oldalak</h3>
            <div class="scan-pages">
              ${paper.scans
                .map(
                  (src, i) =>
                    `<img src="${src}" alt="Oldal ${i + 1}" loading="lazy" />`
                )
                .join("")}
            </div>
          </section>`
            : ""
        }
      </main>
    `;
  }

  function startTimer(paperId) {
    clearInterval(practiceTimer);
    practiceTimer = setInterval(() => {
      remainingSeconds -= 1;
      const el = document.getElementById("timer");
      if (el) {
        el.textContent = formatTime(Math.max(0, remainingSeconds));
        el.classList.toggle("warn", remainingSeconds < 120);
      }
      if (remainingSeconds % 15 === 0) {
        persistPractice(paperId);
      }
      if (remainingSeconds <= 0) {
        clearInterval(practiceTimer);
        practiceTimer = null;
        showToast("Lejárt az idő — értékelés…");
        submitPaper(true);
      }
    }, 1000);
  }

  function persistPractice(paperId) {
    collectAnswersFromDom();
    FelviStore.saveProgress(paperId, {
      answers: practiceAnswers,
      remainingSeconds,
    });
  }

  function collectAnswersFromDom() {
    document.querySelectorAll("[data-answer]").forEach((el) => {
      practiceAnswers[el.getAttribute("data-answer")] = el.value;
    });
  }

  function submitPaper(auto = false) {
    const user = FelviStore.currentUser();
    const paper = FelviData.getPaper(activePaperId);
    if (!user || !paper) return;
    collectAnswersFromDom();
    const result = FelviData.gradePaper(paper, practiceAnswers);
    result.autoSubmitted = auto;
    lastResult = { paperId: paper.id, ...result };
    const updated = FelviStore.completePaper(paper.id, result);
    const xp = updated.completedPapers[paper.id].xpGain;
    practiceAnswers = {};
    clearInterval(practiceTimer);
    practiceTimer = null;
    showToast(`+${xp} XP`);
    navigate("results");
  }

  function resultsView(user) {
    if (!lastResult) {
      navigate("dashboard");
      return "";
    }
    const paper = FelviData.getPaper(lastResult.paperId);
    const pct =
      lastResult.maxScore > 0
        ? Math.round((lastResult.score / lastResult.maxScore) * 100)
        : 0;

    const topics = Object.entries(lastResult.topicStats || {}).map(
      ([id, s]) => {
        const ratio = s.max ? Math.round((s.earned / s.max) * 100) : 0;
        return { id, label: FelviData.TOPIC_LABELS[id] || id, ratio, ...s };
      }
    );

    const weak = topics.filter((t) => t.ratio < 70);

    return `
      ${topbar(user)}
      <main class="main">
        <div class="score-hero">
          <div class="muted">${escapeHtml(paper?.title || "Eredmény")}</div>
          <p class="big">${lastResult.score} / ${lastResult.maxScore}</p>
          <p>${pct}% · ${lastResult.autoSubmitted ? "Idő lejárt" : "Beküldve"}</p>
        </div>

        <div class="panel">
          <h2 style="margin-top:0">Témakörök</h2>
          <div class="topic-bars">
            ${
              topics.length
                ? topics
                    .map(
                      (t) => `
                  <div class="topic-row">
                    <div class="top"><span>${t.label}</span><span>${t.ratio}%</span></div>
                    <div class="bar"><span style="width:${t.ratio}%"></span></div>
                  </div>`
                    )
                    .join("")
                : `<p class="muted">Ehhez a feladatsorhoz nincs pontozott témakör (jegyzet mód).</p>`
            }
          </div>
          ${
            weak.length
              ? `<p class="muted">Gyenge témák: <strong>${weak.map((w) => w.label).join(", ")}</strong> — személyre szabott generálás v2-ben jön.</p>
                 <button class="btn btn-ghost" disabled title="Post-MVP">Gyenge témák gyakorlása (v2)</button>`
              : `<p class="muted">Szép munka — nincs kiemelkedően gyenge témakör.</p>`
          }
        </div>

        <div class="panel" style="margin-top:1rem">
          <h2 style="margin-top:0">Magyarázatok</h2>
          <div class="explain-list">
            ${lastResult.details
              .flatMap((d) =>
                d.fieldResults
                  .filter((fr) => fr.correct !== null)
                  .map((fr) => {
                    const cls = fr.correct ? "ok" : "bad";
                    return `
                      <div class="explain-item ${cls}">
                        <h4>${escapeHtml(fr.field.label)} ${fr.correct ? "✓" : "✗"}</h4>
                        <p>A te válaszod: <strong>${escapeHtml(fr.user || "—")}</strong></p>
                        <p>Helyes: <strong>${escapeHtml(
                          [].concat(fr.field.answerKey).join(" / ")
                        )}</strong></p>
                        ${
                          user.plan === "advanced" || paper.isFreeTrial
                            ? `<p>${escapeHtml(fr.field.explanation || "")}</p>`
                            : `<p class="muted">Teljes magyarázat: Advanced csomag.</p>`
                        }
                      </div>`;
                  })
              )
              .join("") || `<p class="muted">Nincs értékelhető mező.</p>`}
          </div>
        </div>

        <div class="cta-row" style="margin-top:1.25rem">
          <button class="btn btn-mint" data-go="catalog">Új feladatsor</button>
          <button class="btn btn-ghost" data-go="dashboard">Főoldal</button>
          ${paper?.solutionsUrl ? `<a class="btn btn-ghost" href="${paper.solutionsUrl}" target="_blank" rel="noopener">Hivatalos megoldókulcs (PDF)</a>` : ""}
        </div>
      </main>
    `;
  }

  function settingsView(user) {
    const track = FelviData.TRACKS.find((t) => t.id === user.examTrack);
    return `
      ${topbar(user)}
      <main class="main">
        <div class="dash-head">
          <div>
            <h1>Beállítások</h1>
            <p>${escapeHtml(user.email)} · ${user.role === "parent" ? "Szülő" : "Diák"}</p>
          </div>
        </div>

        <div class="panel" style="margin-bottom:1rem">
          <h2 style="margin-top:0">Felvételi típus</h2>
          <p class="muted">Jelenleg: <strong>${track?.title || "nincs kiválasztva"}</strong></p>
          <div class="option-grid" style="margin-top:1rem">
            ${FelviData.TRACKS.map(
              (t) => `
              <button type="button" class="option-card ${user.examTrack === t.id ? "selected" : ""}" data-action="change-track" data-track="${t.id}">
                <div class="emoji">${t.emoji}</div>
                <h3>${t.title}</h3>
              </button>`
            ).join("")}
          </div>
          <form class="form-stack" id="settings-form" style="margin-top:1rem">
            <label>Évfolyam<input name="grade" type="text" value="${escapeHtml(user.grade || "")}" /></label>
            <label>Vizsgadátum<input name="examDate" type="date" value="${escapeHtml(user.examDate || "")}" /></label>
            <button class="btn btn-mint" type="submit">Mentés</button>
          </form>
        </div>

        <div class="panel" style="margin-bottom:1rem">
          <h2 style="margin-top:0">Csomag</h2>
          <p class="muted">Aktív: <strong>${user.plan === "advanced" ? "Advanced" : "Basic"}</strong> (prototípus — nincs valódi fizetés)</p>
          ${
            user.plan === "advanced"
              ? `<button class="btn btn-ghost" data-action="downgrade">Vissza Basic-re</button>`
              : `<button class="btn btn-primary" data-action="upgrade">Advanced aktiválása</button>`
          }
        </div>

        ${pricingCards(true)}
      </main>
    `;
  }

  function parentView(user) {
    const kids = FelviStore.getLinkedChildren();
    return `
      ${topbar(user)}
      <main class="main">
        <div class="dash-head">
          <div>
            <h1>Szülői nézet</h1>
            <p>Kapcsold össze a gyermek fiókját meghívó kóddal.</p>
          </div>
        </div>
        <div class="panel" style="margin-bottom:1rem">
          <form class="form-stack" id="link-form">
            <label>Meghívó kód
              <input name="code" type="text" required placeholder="Pl. A1B2C3" maxlength="8" style="text-transform:uppercase" />
            </label>
            <p class="form-error" id="link-error"></p>
            <button class="btn btn-mint" type="submit">Összekapcsolás</button>
          </form>
        </div>
        <div class="papers-grid">
          ${
            kids.length
              ? kids
                  .map((k) => {
                    const level = FelviData.levelForXp(k.xp || 0);
                    const track = FelviData.TRACKS.find((t) => t.id === k.examTrack);
                    const done = Object.keys(k.completedPapers || {}).length;
                    return `
                    <article class="paper-card">
                      <h3>${escapeHtml(k.name)}</h3>
                      <p class="desc">${track?.title || "Nincs sáv"} · ${level.name}</p>
                      <p class="desc">XP: ${k.xp || 0} · Kész feladatsorok: ${done}</p>
                      <div class="meta">
                        ${Object.entries(k.completedPapers || {})
                          .slice(-3)
                          .map(([id, r]) => {
                            const p = FelviData.getPaper(id);
                            return `<span class="badge">${p?.year || "?"} · ${r.score}/${r.maxScore}</span>`;
                          })
                          .join("") || `<span class="muted">Még nincs eredmény</span>`}
                      </div>
                    </article>`;
                  })
                  .join("")
              : `<div class="empty-state panel">Még nincs kapcsolt gyermek. Kérd el a diák meghívó kódját a főoldaláról.</div>`
          }
        </div>
      </main>
    `;
  }

  function pricingView() {
    return `
      ${topbar(FelviStore.currentUser())}
      <main class="main">
        <div class="section-head">
          <h2>Csomagok</h2>
          <p>Freemium modell a Spec szerint — a fizetés a prototípusban szimulált.</p>
        </div>
        ${pricingCards(!!FelviStore.currentUser())}
      </main>
    `;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render() {
    const user = FelviStore.currentUser();
    let html = "";

    // Guard routes that need profile state
    if (user && user.role === "student" && !user.examTrack) {
      if (["dashboard", "catalog", "practice", "results"].includes(route)) {
        route = "onboarding";
      }
    }
    if (user && user.role === "parent" && route === "dashboard") {
      route = "parent";
    }
    if (user && user.role === "student" && route === "parent") {
      route = "dashboard";
    }

    switch (route) {
      case "landing":
        html = landingView();
        break;
      case "auth":
        html = authView();
        break;
      case "onboarding":
        html = user ? onboardingView(user) : authView();
        break;
      case "dashboard":
        html = user ? dashboardView(user) : authView();
        break;
      case "catalog":
        html = user ? catalogView(user) : authView();
        break;
      case "practice":
        html = user ? practiceView(user) : authView();
        break;
      case "results":
        html = user ? resultsView(user) : authView();
        break;
      case "settings":
        html = user ? settingsView(user) : authView();
        break;
      case "parent":
        html = user ? parentView(user) : authView();
        break;
      case "pricing":
        html = pricingView();
        break;
      default:
        html = landingView();
    }

    app.innerHTML = html;
    bindEvents();

    const top = document.getElementById("topbar");
    if (top) {
      const onScroll = () => top.classList.toggle("scrolled", window.scrollY > 8);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function afterAuth(user) {
    if (user.role === "parent") navigate("parent");
    else if (!user.examTrack) navigate("onboarding");
    else navigate("dashboard");
  }

  function bindEvents() {
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(el.getAttribute("data-go"));
      });
    });

    document.querySelectorAll("[data-action]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const action = el.getAttribute("data-action");
        if (action === "start") {
          const user = FelviStore.currentUser();
          if (user) afterAuth(user);
          else {
            authMode = "register";
            navigate("auth");
          }
        }
        if (action === "start-track") {
          sessionStorage.setItem("pendingTrack", el.getAttribute("data-track"));
          const user = FelviStore.currentUser();
          if (user) {
            FelviStore.setTrack(el.getAttribute("data-track"));
            navigate("dashboard");
          } else {
            authMode = "register";
            navigate("auth");
          }
        }
        if (action === "logout") {
          FelviStore.logout();
          practiceAnswers = {};
          navigate("landing");
        }
        if (action === "auth-mode") {
          authMode = el.getAttribute("data-mode");
          render();
        }
        if (action === "role") {
          authRole = el.getAttribute("data-role");
          render();
        }
        if (action === "pick-track") {
          document.querySelectorAll(".option-card").forEach((c) => c.classList.remove("selected"));
          el.classList.add("selected");
          const input = document.getElementById("track-input");
          if (input) input.value = el.getAttribute("data-track");
        }
        if (action === "filter") {
          subjectFilter = el.getAttribute("data-filter");
          render();
        }
        if (action === "start-paper") {
          activePaperId = el.getAttribute("data-id");
          practiceAnswers = {};
          remainingSeconds = 0;
          clearInterval(practiceTimer);
          practiceTimer = null;
          navigate("practice");
        }
        if (action === "save-exit") {
          persistPractice(activePaperId);
          showToast("Haladás mentve");
          navigate("catalog");
        }
        if (action === "submit-paper") {
          submitPaper(false);
        }
        if (action === "upgrade") {
          if (!requireUser()) return;
          FelviStore.setPlan("advanced");
          showToast("Advanced aktiválva");
          render();
        }
        if (action === "downgrade") {
          FelviStore.setPlan("basic");
          showToast("Basic csomag");
          render();
        }
        if (action === "change-track") {
          FelviStore.setTrack(el.getAttribute("data-track"));
          showToast("Sáv frissítve");
          render();
        }
      });
    });

    const authForm = document.getElementById("auth-form");
    if (authForm) {
      authForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(authForm);
        const err = document.getElementById("auth-error");
        try {
          let user;
          if (authMode === "login") {
            user = FelviStore.login({
              email: fd.get("email"),
              password: fd.get("password"),
            });
          } else {
            user = FelviStore.register({
              name: fd.get("name"),
              email: fd.get("email"),
              password: fd.get("password"),
              role: authRole,
            });
            const pending = sessionStorage.getItem("pendingTrack");
            if (pending && user.role === "student") {
              FelviStore.setTrack(pending);
              sessionStorage.removeItem("pendingTrack");
              user = FelviStore.currentUser();
            }
          }
          afterAuth(user);
        } catch (ex) {
          err.textContent = ex.message;
        }
      });
    }

    const onboard = document.getElementById("onboard-extra");
    if (onboard) {
      onboard.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(onboard);
        const err = document.getElementById("onboard-error");
        const track = fd.get("track");
        if (!track) {
          err.textContent = "Válassz felvételi típust a fenti kártyák közül.";
          return;
        }
        FelviStore.setTrack(track, {
          grade: fd.get("grade"),
          examDate: fd.get("examDate"),
        });
        navigate("dashboard");
      });
    }

    const settingsForm = document.getElementById("settings-form");
    if (settingsForm) {
      settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(settingsForm);
        const user = FelviStore.currentUser();
        FelviStore.setTrack(user.examTrack, {
          grade: fd.get("grade"),
          examDate: fd.get("examDate"),
        });
        showToast("Beállítások mentve");
        render();
      });
    }

    const linkForm = document.getElementById("link-form");
    if (linkForm) {
      linkForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(linkForm);
        const err = document.getElementById("link-error");
        try {
          FelviStore.linkChildByCode(fd.get("code"));
          showToast("Gyermek összekapcsolva");
          render();
        } catch (ex) {
          err.textContent = ex.message;
        }
      });
    }

    document.querySelectorAll("[data-answer]").forEach((el) => {
      el.addEventListener("input", () => {
        practiceAnswers[el.getAttribute("data-answer")] = el.value;
      });
    });
  }

  // Boot
  window.addEventListener("beforeunload", () => {
    if (route === "practice" && activePaperId) persistPractice(activePaperId);
  });

  const user = FelviStore.currentUser();
  if (user) {
    if (user.role === "parent") route = "parent";
    else if (!user.examTrack) route = "onboarding";
    else route = "dashboard";
  }

  render();
})();
