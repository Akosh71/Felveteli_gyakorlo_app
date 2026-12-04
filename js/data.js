/* FelviStart — content model (tartalommodell) */

window.FelviData = (() => {
  const OH_SOURCE =
    "https://www.oktatas.hu/kozneveles/kozepfoku_felveteli_eljaras/kozponti_feladatsorok";

  const TOPIC_LABELS = {
    szamolas: "Számolás",
    geometria: "Geometria",
    mertekegyseg: "Mértékegységek",
    logika: "Logika",
    szovegertes: "Szövegértés",
    helyesiras: "Helyesírás",
    szokeszlet: "Szókészlet",
    nyelvtani: "Nyelvtani tudatosság",
  };

  const LEVELS = [
    { minXp: 0, name: "Kezdő" },
    { minXp: 80, name: "Gyakorlott felvételiző" },
    { minXp: 200, name: "Magabiztos vizsgázó" },
  ];

  const TRACKS = [
    {
      id: "gym8",
      title: "8 évfolyamos gimnázium",
      blurb: "Tipikusan 4. osztály körül — nagyobb gombok, egyszerűbb nyelv.",
      emoji: "🌱",
    },
    {
      id: "gym6",
      title: "6 évfolyamos gimnázium",
      blurb: "Tipikusan 6. osztály — egyensúly a kihívás és a támogatás között.",
      emoji: "🚀",
    },
    {
      id: "year9",
      title: "9. évfolyam",
      blurb: "7–8. osztály — vizsgaszimuláció hangulat, teljes időkeret.",
      emoji: "🎯",
    },
  ];

  /** Normalize answer for fuzzy compare */
  function norm(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/,/g, ".")
      .replace(/\u00a0/g, " ");
  }

  function matchAnswer(user, accepted) {
    const u = norm(user);
    if (!u) return false;
    const list = Array.isArray(accepted) ? accepted : [accepted];
    return list.some((a) => norm(a) === u);
  }

  const papers = [
    {
      id: "math-demo-2026",
      examTrack: ["gym6", "gym8", "year9"],
      subject: "math",
      year: 2026,
      title: "Matek próba — 1–2. feladat (interaktív)",
      durationMinutes: 25,
      maxScore: 8,
      sourceUrl: OH_SOURCE,
      licenseStatus: "own",
      isFreeTrial: true,
      description: "A 2026-os feladatsor első két feladatának gyakorló változata, azonnali értékeléssel.",
      scans: [
        "assets/2026/math/scans/math-01.webp",
        "assets/2026/math/scans/math-02.webp",
      ],
      pdfUrl: "assets/2026/math/pdf/math-exam-2026.pdf",
      solutionsUrl: "assets/2026/math/pdf/math-solutions-2026.pdf",
      tasks: [
        {
          id: "m1",
          order: 1,
          prompt:
            "1. Határozd meg az A, B, C és D értékét!\n\nA = egy szabályos hatszög átlóinak száma\nB = a 12 és a 15 legkisebb közös többszöröse\nC = a 16; 9; 18; 3; 4 számsokaság mediánja\nD = 2 : 8/15",
          maxPoints: 4,
          topics: ["geometria", "szamolas", "logika"],
          fields: [
            {
              id: "A",
              label: "A =",
              answerKey: ["9"],
              explanation:
                "Szabályos hatszög átlóinak száma: n(n−3)/2 = 6·3/2 = 9.",
            },
            {
              id: "B",
              label: "B =",
              answerKey: ["60"],
              explanation: "lkkt(12, 15) = 60, mert 12=2²·3, 15=3·5 → 2²·3·5.",
            },
            {
              id: "C",
              label: "C =",
              answerKey: ["9"],
              explanation:
                "Rendezve: 3, 4, 9, 16, 18. A középső (medián) a 9.",
            },
            {
              id: "D",
              label: "D =",
              answerKey: ["15/4", "3.75", "3,75", "7.5/2"],
              explanation: "2 : (8/15) = 2 · (15/8) = 30/8 = 15/4.",
            },
          ],
        },
        {
          id: "m2",
          order: 2,
          prompt:
            "2. Tedd igazzá az alábbi egyenlőségeket a hiányzó mérőszámok beírásával!",
          maxPoints: 4,
          topics: ["mertekegyseg", "szamolas"],
          fields: [
            {
              id: "a",
              label: "3 kg − 75 dkg = …… dkg",
              answerKey: ["225"],
              explanation: "3 kg = 300 dkg → 300 − 75 = 225 dkg.",
            },
            {
              id: "b",
              label: "12,4 dm² + …… mm² = 15,1 dm²",
              answerKey: ["27000", "27 000"],
              explanation:
                "15,1 − 12,4 = 2,7 dm². 1 dm² = 10 000 mm² → 2,7 · 10 000 = 27 000 mm².",
            },
            {
              id: "c",
              label: "…… másodperc + 50 perc = 6300 másodperc",
              answerKey: ["3300"],
              explanation: "50 perc = 3000 s → 6300 − 3000 = 3300 s.",
            },
            {
              id: "d",
              label: "6300 másodperc = …… óra",
              answerKey: ["1.75", "1,75", "7/4", "1 3/4"],
              explanation: "6300 ÷ 3600 = 1,75 óra.",
            },
          ],
        },
      ],
    },
    {
      id: "math-scan-2026",
      examTrack: ["gym6", "gym8", "year9"],
      subject: "math",
      year: 2026,
      title: "Matematika 2026 — teljes szken",
      durationMinutes: 45,
      maxScore: 50,
      sourceUrl: OH_SOURCE,
      licenseStatus: "oh_linked",
      isFreeTrial: false,
      description:
        "Hivatalos 2026-os matek feladatsor oldalai. Prototípus: lapozás + saját jegyzet, OH PDF link.",
      scans: Array.from({ length: 10 }, (_, i) =>
        `assets/2026/math/scans/math-${String(i + 1).padStart(2, "0")}.webp`
      ),
      pdfUrl: "assets/2026/math/pdf/math-exam-2026.pdf",
      solutionsUrl: "assets/2026/math/pdf/math-solutions-2026.pdf",
      tasks: [
        {
          id: "notes",
          order: 1,
          prompt:
            "Nézd át a szkennelt oldalakat időre. Írd ide a saját megoldási jegyzeteidet (prototípus — nincs automatikus pontozás).",
          maxPoints: 0,
          topics: ["szamolas"],
          fields: [
            {
              id: "jegyzet",
              label: "Jegyzet",
              type: "textarea",
              answerKey: null,
              explanation: "A teljes pontozás az interaktív próba-feladatsorban érhető el.",
            },
          ],
        },
      ],
    },
    {
      id: "hun-demo-2026",
      examTrack: ["gym6", "gym8", "year9"],
      subject: "hungarian",
      year: 2026,
      title: "Magyar próba — 1–2. feladat (interaktív)",
      durationMinutes: 20,
      maxScore: 6,
      sourceUrl: OH_SOURCE,
      licenseStatus: "own",
      isFreeTrial: true,
      description: "Madárnyelv és magánhangzó-hossz párok — azonnali értékeléssel.",
      scans: [
        "assets/2026/hun/scans/hun-01.webp",
        "assets/2026/hun/scans/hun-02.webp",
      ],
      pdfUrl: "assets/2026/hun/pdf/hun-exam-2026.pdf",
      solutionsUrl: "assets/2026/hun/pdf/hun-solutions-2026.pdf",
      tasks: [
        {
          id: "h1",
          order: 1,
          prompt:
            "1. Madárnyelv: minden magánhangzó után egy „v”, majd a magánhangzó megismétlése. Melyik három szó volt átírva?\n\nevepeve / evez / evemevelevet",
          maxPoints: 3,
          topics: ["nyelvtani", "szokeszlet"],
          fields: [
            {
              id: "w1",
              label: "evepeve =",
              answerKey: ["eper"],
              explanation: "e-v-e pe-v-e r → eper.",
            },
            {
              id: "w2",
              label: "evez =",
              answerKey: ["ez"],
              explanation: "e-v-e z → ez.",
            },
            {
              id: "w3",
              label: "evemevelevet =",
              answerKey: ["emelet"],
              explanation: "e-v-e me-v-e le-v-e t → emelet.",
            },
          ],
        },
        {
          id: "h2",
          order: 2,
          prompt:
            "2. Nem mindegy, hogy… Találj szinonimapárokra, amelyek csak egyetlen magánhangzó hosszúságában különböznek!",
          maxPoints: 3,
          topics: ["helyesiras", "szokeszlet"],
          fields: [
            {
              id: "p1a",
              label: "felső végtagok:",
              answerKey: ["karok"],
              explanation: "karok (kar) vs. karók (karó).",
            },
            {
              id: "p1b",
              label: "leszúrt botok:",
              answerKey: ["karók"],
              explanation: "A helyes pár: karok / karók.",
            },
            {
              id: "p2a",
              label: "pusztít:",
              answerKey: ["irt"],
              explanation: "irt vs. írt.",
            },
            {
              id: "p2b",
              label: "lejegyzett:",
              answerKey: ["írt"],
              explanation: "A helyes pár: irt / írt.",
            },
            {
              id: "p3a",
              label: "zúz:",
              answerKey: ["tör"],
              explanation: "tör vs. tőr.",
            },
            {
              id: "p3b",
              label: "kézi szúrófegyver:",
              answerKey: ["tőr"],
              explanation: "A helyes pár: tör / tőr.",
            },
          ],
        },
      ],
    },
    {
      id: "hun-scan-2026",
      examTrack: ["gym6", "gym8", "year9"],
      subject: "hungarian",
      year: 2026,
      title: "Magyar nyelv 2026 — teljes szken",
      durationMinutes: 45,
      maxScore: 50,
      sourceUrl: OH_SOURCE,
      licenseStatus: "oh_linked",
      isFreeTrial: false,
      description:
        "Hivatalos 2026-os magyar feladatsor oldalai. Prototípus: lapozás + OH PDF.",
      scans: [
        "assets/2026/hun/scans/hun-01.webp",
        "assets/2026/hun/scans/hun-02.webp",
        "assets/2026/hun/scans/hun-03.webp",
        "assets/2026/hun/scans/hun-04.webp",
        "assets/2026/hun/scans/hun-05.webp",
        "assets/2026/hun/scans/hun-06.webp",
        "assets/2026/hun/scans/hun-07.webp",
        "assets/2026/hun/scans/hun-08.webp",
        "assets/2026/hun/scans/hun-09.webp",
        "assets/2026/hun/scans/hun-09-b.webp",
        "assets/2026/hun/scans/hun-10.webp",
      ],
      pdfUrl: "assets/2026/hun/pdf/hun-exam-2026.pdf",
      solutionsUrl: "assets/2026/hun/pdf/hun-solutions-2026.pdf",
      tasks: [
        {
          id: "notes",
          order: 1,
          prompt:
            "Nézd át a szkennelt oldalakat időre. Írd ide a saját jegyzeteidet (prototípus).",
          maxPoints: 0,
          topics: ["szovegertes"],
          fields: [
            {
              id: "jegyzet",
              label: "Jegyzet",
              type: "textarea",
              answerKey: null,
              explanation: "Teljes pontozás az interaktív próba-feladatsorban.",
            },
          ],
        },
      ],
    },
  ];

  function papersForTrack(track) {
    return papers.filter((p) => p.examTrack.includes(track));
  }

  function getPaper(id) {
    return papers.find((p) => p.id === id) || null;
  }

  function levelForXp(xp) {
    let current = LEVELS[0];
    for (const level of LEVELS) {
      if (xp >= level.minXp) current = level;
    }
    return current;
  }

  function gradePaper(paper, answers) {
    const details = [];
    const topicStats = {};
    let score = 0;
    let maxScore = 0;

    for (const task of paper.tasks) {
      const fieldResults = [];
      let taskScore = 0;
      const gradable = task.fields.filter((f) => f.answerKey != null);
      const perField =
        gradable.length > 0 ? task.maxPoints / gradable.length : 0;

      for (const field of task.fields) {
        const raw = answers[`${task.id}.${field.id}`] ?? "";
        if (field.answerKey == null) {
          fieldResults.push({
            field,
            user: raw,
            correct: null,
            points: 0,
          });
          continue;
        }
        maxScore += perField;
        const ok = matchAnswer(raw, field.answerKey);
        const pts = ok ? perField : 0;
        taskScore += pts;
        score += pts;
        fieldResults.push({
          field,
          user: raw,
          correct: ok,
          points: pts,
        });
      }

      for (const topic of task.topics) {
        if (!topicStats[topic]) topicStats[topic] = { earned: 0, max: 0 };
        topicStats[topic].earned += taskScore;
        topicStats[topic].max += task.maxPoints;
      }

      details.push({ task, fieldResults, taskScore, maxPoints: task.maxPoints });
    }

    return {
      score: Math.round(score * 10) / 10,
      maxScore: Math.round(maxScore * 10) / 10 || paper.maxScore,
      details,
      topicStats,
    };
  }

  return {
    OH_SOURCE,
    TOPIC_LABELS,
    LEVELS,
    TRACKS,
    papers,
    papersForTrack,
    getPaper,
    levelForXp,
    gradePaper,
    matchAnswer,
  };
})();
