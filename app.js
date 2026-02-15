const STORAGE_KEY = "efl-placement-results-v1";
const STATE = {
  lang: "en",
  view: "home",
  level: "A1",
  student: null,
  exam: null,
  answers: {},
  startedAt: null,
  deadline: null,
  timerRef: null,
  finalResult: null,
};

const TEXT = {
  en: {
    title: "EFL Placement Exam",
    language: "Language",
    homeTitle: "Admin Setup",
    homeDesc: "Start a single-attempt, 30-minute placement test.",
    firstName: "First name",
    lastName: "Last name",
    cedula: "Cedula number",
    dob: "Date of birth",
    startLevel: "Starting level",
    startExam: "Start exam",
    export: "Export latest results (.xls)",
    noData: "No results available yet.",
    oneAttempt: "This student already has an attempt and cannot retake the test.",
    timer: "Time remaining",
    submit: "Submit exam",
    submitBottom: "Submit exam (bottom)",
    confirmSubmit: "Submit now? Unanswered items will be marked incorrect.",
    sectionGrammar: "Grammar",
    sectionVocab: "Vocabulary",
    sectionReasoning: "Reasoning",
    sectionReading: "Reading",
    sectionWriting: "Writing",
    resultsTitle: "Admin Results",
    numericGrade: "Numeric grade",
    placement: "Placement",
    strengths: "Strengths",
    weaknesses: "Weaknesses",
    latestOnly: "Export includes latest attempt per cedula.",
    backHome: "Back to admin",
    readingPrompt: "Reading",
    writingPrompt: "Writing prompt",
    words: "Words",
    sectionScores: "Section Scores",
  },
  es: {
    title: "Examen de Ubicación EFL",
    language: "Idioma",
    homeTitle: "Configuración de Admin",
    homeDesc: "Inicia una prueba de ubicación de 30 minutos y un solo intento.",
    firstName: "Nombres",
    lastName: "Apellidos",
    cedula: "Número de cédula",
    dob: "Fecha de nacimiento",
    startLevel: "Nivel inicial",
    startExam: "Iniciar examen",
    export: "Exportar resultados más recientes (.xls)",
    noData: "Aún no hay resultados.",
    oneAttempt: "Este estudiante ya tiene un intento y no puede repetir el examen.",
    timer: "Tiempo restante",
    submit: "Entregar examen",
    submitBottom: "Entregar examen (abajo)",
    confirmSubmit: "¿Entregar ahora? Las preguntas sin responder se marcarán incorrectas.",
    sectionGrammar: "Gramática",
    sectionVocab: "Vocabulario",
    sectionReasoning: "Razonamiento",
    sectionReading: "Lectura",
    sectionWriting: "Escritura",
    resultsTitle: "Resultados de Admin",
    numericGrade: "Calificación numérica",
    placement: "Ubicación",
    strengths: "Fortalezas",
    weaknesses: "Debilidades",
    latestOnly: "La exportación incluye el intento más reciente por cédula.",
    backHome: "Volver a admin",
    readingPrompt: "Lectura",
    writingPrompt: "Escritura",
    words: "Palabras",
    sectionScores: "Puntajes por sección",
  },
};

const QUESTION_BANK = buildQuestionBank();

function t(key) {
  return TEXT[STATE.lang][key] || key;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function readResults() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function writeResults(rows) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

function latestByCedula(rows) {
  const map = new Map();
  rows.forEach((row) => {
    const prev = map.get(row.cedula);
    if (!prev || new Date(row.submittedAt) > new Date(prev.submittedAt)) {
      map.set(row.cedula, row);
    }
  });
  return [...map.values()];
}

function hasAttempt(cedula) {
  return readResults().some((r) => r.cedula === cedula);
}

function createExam(level) {
  const bank = QUESTION_BANK[level];
  return {
    level,
    grammar: shuffle(bank.grammar),
    vocabulary: shuffle(bank.vocabulary),
    reasoning: shuffle(bank.reasoning),
    reading: shuffle(bank.reading),
    writing: bank.writing,
  };
}

function render() {
  const view = document.getElementById("view");
  document.getElementById("appTitle").textContent = t("title");
  document.getElementById("languageLabel").textContent = t("language");

  if (STATE.view === "home") {
    view.innerHTML = renderHome();
    bindHome();
  } else if (STATE.view === "exam") {
    view.innerHTML = renderExam();
    bindExam();
  } else if (STATE.view === "result") {
    view.innerHTML = renderResult();
    bindResult();
  }
}

function renderHome() {
  const rows = latestByCedula(readResults());
  const rowsHtml = rows.length
    ? `<table><thead><tr><th>Name</th><th>Cedula</th><th>Level</th><th>Score</th><th>Placement</th><th>Date</th></tr></thead><tbody>${rows
        .map(
          (r) => `<tr><td>${r.firstName} ${r.lastName}</td><td>${r.cedula}</td><td>${r.level}</td><td>${r.numericGrade}</td><td>${r.placement}</td><td>${new Date(r.submittedAt).toLocaleString()}</td></tr>`,
        )
        .join("")}</tbody></table>`
    : `<p class="muted">${t("noData")}</p>`;

  return `
    <section class="card">
      <h2>${t("homeTitle")}</h2>
      <p class="muted">${t("homeDesc")}</p>
      <form id="startForm" class="grid two">
        <div><label>${t("firstName")}<input required name="firstName" /></label></div>
        <div><label>${t("lastName")}<input required name="lastName" /></label></div>
        <div><label>${t("cedula")}<input required name="cedula" /></label></div>
        <div><label>${t("dob")}<input required name="dob" type="date" /></label></div>
        <div>
          <label>${t("startLevel")}
            <select name="level">
              <option>A1</option>
              <option>B1</option>
              <option>C1</option>
            </select>
          </label>
        </div>
        <div class="actions"><button class="primary" type="submit">${t("startExam")}</button></div>
      </form>
      <div id="homeAlert"></div>
    </section>

    <section class="card">
      <h3>${t("resultsTitle")}</h3>
      <small>${t("latestOnly")}</small>
      <div class="actions">
        <button id="exportBtn">${t("export")}</button>
      </div>
      <div style="overflow:auto">${rowsHtml}</div>
    </section>
  `;
}

function bindHome() {
  const form = document.getElementById("startForm");
  const alertNode = document.getElementById("homeAlert");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const student = {
      firstName: fd.get("firstName").toString().trim(),
      lastName: fd.get("lastName").toString().trim(),
      cedula: fd.get("cedula").toString().trim(),
      dob: fd.get("dob").toString(),
    };
    const level = fd.get("level").toString();

    if (hasAttempt(student.cedula)) {
      alertNode.innerHTML = `<p class="alert">${t("oneAttempt")}</p>`;
      return;
    }

    STATE.student = student;
    STATE.level = level;
    STATE.exam = createExam(level);
    STATE.answers = {};
    STATE.startedAt = new Date().toISOString();
    STATE.deadline = Date.now() + 30 * 60 * 1000;
    STATE.view = "exam";
    render();
  });

  document.getElementById("exportBtn").addEventListener("click", exportXls);
}

function renderSectionQuestions(sectionKey, questions, typeLabel) {
  return `
    <section class="card">
      <h3>${typeLabel} <span class="badge">${questions.length}</span></h3>
      ${questions
        .map((q, idx) => {
          const qid = `${sectionKey}-${idx}`;
          if (q.type === "mcq") {
            return `<div class="question"><p>${idx + 1}. ${q.prompt}</p><div class="choices">${q.options
              .map(
                (opt, i) =>
                  `<label class="choice"><input type="radio" name="${qid}" value="${i}" ${STATE.answers[qid] === String(i) ? "checked" : ""}/> <span>${opt}</span></label>`,
              )
              .join("")}</div></div>`;
          }
          return `<div class="question"><p>${idx + 1}. ${q.prompt}</p><input name="${qid}" value="${STATE.answers[qid] || ""}" /></div>`;
        })
        .join("")}
    </section>
  `;
}

function renderExam() {
  const exam = STATE.exam;
  const remainingMs = Math.max(0, STATE.deadline - Date.now());
  return `
    <section class="card">
      <p><strong>${STATE.student.firstName} ${STATE.student.lastName}</strong> (${STATE.student.cedula})</p>
      <p><strong>${t("startLevel")}:</strong> ${STATE.level}</p>
      <p class="timer">${t("timer")}: <span id="timer">${formatMs(remainingMs)}</span></p>
      <div class="actions"><button id="submitBtn" class="danger">${t("submit")}</button></div>
    </section>
    ${renderSectionQuestions("grammar", exam.grammar, t("sectionGrammar"))}
    ${renderSectionQuestions("vocabulary", exam.vocabulary, t("sectionVocab"))}
    ${renderSectionQuestions("reasoning", exam.reasoning, t("sectionReasoning"))}
    ${exam.reading
      .map(
        (passage, pIdx) => `
      <section class="card">
        <h3>${t("readingPrompt")} ${pIdx + 1}</h3>
        <p>${passage.text}</p>
        ${passage.questions
          .map((q, qIdx) => {
            const qid = `reading-${pIdx}-${qIdx}`;
            return `<div class="question"><p>${qIdx + 1}. ${q.prompt}</p><div class="choices">${q.options
              .map(
                (opt, i) =>
                  `<label class="choice"><input type="radio" name="${qid}" value="${i}" ${STATE.answers[qid] === String(i) ? "checked" : ""}/> <span>${opt}</span></label>`,
              )
              .join("")}</div></div>`;
          })
          .join("")}
      </section>`,
      )
      .join("")}
    ${exam.writing ? `<section class="card"><h3>${t("sectionWriting")}</h3><p>${exam.writing.prompt}</p><textarea name="writing" id="writingField">${STATE.answers.writing || ""}</textarea><small id="wordCounter">${t("words")}: ${countWords(STATE.answers.writing || "")}</small></section>` : ""}
    <section class="card">
      <div class="actions"><button id="submitBtnBottom" class="danger">${t("submitBottom")}</button></div>
    </section>
  `;
}

function bindExam() {
  persistInputs();
  if (STATE.timerRef) clearInterval(STATE.timerRef);
  STATE.timerRef = setInterval(() => {
    const left = STATE.deadline - Date.now();
    const timer = document.getElementById("timer");
    if (timer) timer.textContent = formatMs(Math.max(0, left));
    if (left <= 0) {
      clearInterval(STATE.timerRef);
      submitExam();
    }
  }, 1000);

  document.getElementById("submitBtn").addEventListener("click", () => {
    if (confirm(t("confirmSubmit"))) submitExam();
  });

  const bottomBtn = document.getElementById("submitBtnBottom");
  if (bottomBtn) {
    bottomBtn.addEventListener("click", () => {
      if (confirm(t("confirmSubmit"))) submitExam();
    });
  }

  const writingField = document.getElementById("writingField");
  const wordCounter = document.getElementById("wordCounter");
  if (writingField && wordCounter) {
    writingField.addEventListener("input", () => {
      wordCounter.textContent = `${t("words")}: ${countWords(writingField.value)}`;
    });
  }
}

function persistInputs() {
  document.querySelectorAll("input, textarea").forEach((el) => {
    const isRadio = el.type === "radio";
    el.addEventListener("change", () => {
      if (isRadio) {
        if (el.checked) STATE.answers[el.name] = el.value;
      } else {
        STATE.answers[el.name || el.id] = el.value;
      }
    });
  });
}

function scoreExam() {
  const { exam } = STATE;
  const totals = { grammar: 0, vocabulary: 0, reasoning: 0, reading: 0, writing: 0 };
  const corrects = { grammar: 0, vocabulary: 0, reasoning: 0, reading: 0, writing: 0 };
  const gradedQuestions = [];

  exam.grammar.forEach((q, i) => {
    totals.grammar += 1;
    const studentAnswer = STATE.answers[`grammar-${i}`] ?? "";
    const isCorrect = studentAnswer === String(q.answer);
    if (isCorrect) corrects.grammar += 1;
    gradedQuestions.push({ section: "grammar", prompt: q.prompt, studentAnswer: q.options[Number(studentAnswer)] || "", correctAnswer: q.options[q.answer], isCorrect });
  });

  exam.vocabulary.forEach((q, i) => {
    totals.vocabulary += 1;
    const studentAnswer = (STATE.answers[`vocabulary-${i}`] || "").trim();
    const isCorrect = studentAnswer.toLowerCase() === q.answer.toLowerCase();
    if (isCorrect) corrects.vocabulary += 1;
    gradedQuestions.push({ section: "vocabulary", prompt: q.prompt, studentAnswer, correctAnswer: q.answer, isCorrect });
  });

  exam.reasoning.forEach((q, i) => {
    totals.reasoning += 1;
    const studentAnswer = (STATE.answers[`reasoning-${i}`] || "").trim();
    const isCorrect = studentAnswer.toLowerCase() === q.answer.toLowerCase();
    if (isCorrect) corrects.reasoning += 1;
    gradedQuestions.push({ section: "reasoning", prompt: q.prompt, studentAnswer, correctAnswer: q.answer, isCorrect });
  });

  exam.reading.forEach((p, pIdx) => {
    p.questions.forEach((q, qIdx) => {
      totals.reading += 1;
      const key = `reading-${pIdx}-${qIdx}`;
      const studentAnswer = STATE.answers[key] ?? "";
      const isCorrect = studentAnswer === String(q.answer);
      if (isCorrect) corrects.reading += 1;
      gradedQuestions.push({ section: "reading", prompt: q.prompt, studentAnswer: q.options[Number(studentAnswer)] || "", correctAnswer: q.options[q.answer], isCorrect });
    });
  });

  if (exam.writing) {
    totals.writing += 1;
    const studentAnswer = (STATE.answers.writing || "").trim();
    const isCorrect = countWords(studentAnswer) >= 40;
    if (isCorrect) corrects.writing += 1;
    gradedQuestions.push({ section: "writing", prompt: exam.writing.prompt, studentAnswer, correctAnswer: "Minimum 40 words", isCorrect });
  }

  const totalPoints = Object.values(totals).reduce((a, b) => a + b, 0);
  const earned = Object.values(corrects).reduce((a, b) => a + b, 0);
  const numericGrade = Math.round((earned / totalPoints) * 100);

  const sectionScores = Object.fromEntries(
    Object.entries(totals).map(([k, total]) => [k, total === 0 ? null : Math.round((corrects[k] / total) * 100)]),
  );

  const placement = placementFromGrade(numericGrade, STATE.level);
  const analysis = generateAnalysis(sectionScores);

  return { numericGrade, placement, sectionScores, analysis, gradedQuestions };
}

function placementFromGrade(grade, startLevel) {
  if (startLevel === "A1") {
    if (grade >= 75) return "B1";
    return "A1";
  }
  if (startLevel === "B1") {
    if (grade >= 80) return "C1";
    if (grade < 45) return "A1";
    return "B1";
  }
  if (grade < 50) return "B1";
  return "C1";
}

function generateAnalysis(sectionScores) {
  const entries = Object.entries(sectionScores).filter(([, v]) => Number.isFinite(v));
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const strengths = sorted.slice(0, 2).map(([k]) => k).join(", ");
  const weaknesses = sorted.slice(-2).map(([k]) => k).join(", ");
  return { strengths, weaknesses };
}

function submitExam() {
  if (STATE.timerRef) clearInterval(STATE.timerRef);
  const scored = scoreExam();
  const record = {
    ...STATE.student,
    level: STATE.level,
    numericGrade: scored.numericGrade,
    placement: scored.placement,
    sectionScores: scored.sectionScores,
    strengths: scored.analysis.strengths,
    weaknesses: scored.analysis.weaknesses,
    gradedQuestions: scored.gradedQuestions,
    startedAt: STATE.startedAt,
    submittedAt: new Date().toISOString(),
  };

  const all = readResults();
  all.push(record);
  writeResults(all);

  STATE.finalResult = record;
  STATE.view = "result";
  render();
}

function renderResult() {
  const r = STATE.finalResult;
  return `
    <section class="card">
      <h2>${t("resultsTitle")}</h2>
      <div class="result-grid">
        <div><strong>${t("numericGrade")}</strong><p>${r.numericGrade}</p></div>
        <div><strong>${t("placement")}</strong><p>${r.placement}</p></div>
        <div><strong>${t("strengths")}</strong><p>${r.strengths}</p></div>
        <div><strong>${t("weaknesses")}</strong><p>${r.weaknesses}</p></div>
      </div>
      <h3>${t("sectionScores")}</h3>
      <ul>
        ${Object.entries(r.sectionScores)
          .filter(([, v]) => Number.isFinite(v))
          .map(([k, v]) => `<li>${k}: ${v}%</li>`)
          .join("")}
      </ul>
      <div class="actions">
        <button id="backHome" class="primary">${t("backHome")}</button>
      </div>
    </section>
  `;
}

function bindResult() {
  document.getElementById("backHome").addEventListener("click", () => {
    STATE.view = "home";
    STATE.student = null;
    STATE.exam = null;
    STATE.answers = {};
    STATE.finalResult = null;
    render();
  });
}

function countWords(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function formatMs(ms) {
  const s = Math.floor(ms / 1000);
  const min = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${min}:${sec}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function exportXls() {
  const rows = latestByCedula(readResults());
  if (!rows.length) return;

  const maxQuestions = rows.reduce((max, row) => Math.max(max, (row.gradedQuestions || []).length), 0);

  const headers = [
    "First Name",
    "Last Name",
    "Cedula",
    "Date of Birth",
    "Submitted At",
    "Level Attempted",
    "Numeric Grade",
    "Placement",
    "Grammar",
    "Vocabulary",
    "Reasoning",
    "Reading",
    "Writing",
    "Strengths",
    "Weaknesses",
  ];

  for (let i = 1; i <= maxQuestions; i += 1) {
    headers.push(`Q${i} Prompt`, `Q${i} Student Answer`, `Q${i} Correct Answer`, `Q${i} Result`);
  }

  const tableRows = rows
    .map((r) => {
      const baseCells = [
        r.firstName,
        r.lastName,
        r.cedula,
        r.dob,
        r.submittedAt,
        r.level,
        r.numericGrade,
        r.placement,
        r.sectionScores.grammar ?? "",
        r.sectionScores.vocabulary ?? "",
        r.sectionScores.reasoning ?? "",
        r.sectionScores.reading ?? "",
        r.sectionScores.writing ?? "",
        r.strengths,
        r.weaknesses,
      ].map((v) => `<td>${escapeHtml(v)}</td>`);

      const questionCells = [];
      for (let i = 0; i < maxQuestions; i += 1) {
        const g = (r.gradedQuestions || [])[i];
        questionCells.push(`<td>${escapeHtml(g?.prompt || "")}</td>`);
        questionCells.push(`<td>${escapeHtml(g?.studentAnswer || "")}</td>`);
        questionCells.push(`<td>${escapeHtml(g?.correctAnswer || "")}</td>`);
        questionCells.push(`<td>${escapeHtml(g ? (g.isCorrect ? "Correct" : "Incorrect") : "")}</td>`);
      }

      return `<tr>${baseCells.join("")}${questionCells.join("")}</tr>`;
    })
    .join("");

  const html = `
    <html><head><meta charset="utf-8" /></head><body>
    <table border="1"><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>${tableRows}</table>
    </body></html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `efl_results_${new Date().toISOString().slice(0, 10)}.xls`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function buildQuestionBank() {
  return {
    A1: {
      grammar: makeGrammarA1(),
      vocabulary: makeVocabA1(),
      reasoning: makeReasoningA1(),
      reading: makeReadingA1(),
      writing: null,
    },
    B1: {
      grammar: makeGrammarB1(),
      vocabulary: makeVocabB1(),
      reasoning: makeReasoningB1(),
      reading: makeReadingB1(),
      writing: { prompt: "Write 80-120 words about a challenge you solved and what you learned." },
    },
    C1: {
      grammar: makeGrammarC1(),
      vocabulary: makeVocabC1(),
      reasoning: makeReasoningC1(),
      reading: makeReadingC1(),
      writing: { prompt: "Write 120-180 words discussing whether technology improves education, supporting your opinion with examples." },
    },
  };
}

function mcq(prompt, options, answer) { return { type: "mcq", prompt, options, answer }; }
function fib(prompt, answer) { return { type: "fib", prompt, answer }; }

function makeGrammarA1() { return [
  mcq("She ___ from Peru.", ["am", "is", "are", "be"], 1),
  mcq("They ___ soccer on Sundays.", ["plays", "play", "is play", "playing"], 1),
  mcq("I have ___ apple.", ["a", "an", "the", "some"], 1),
  mcq("We ___ in Quito.", ["live", "lives", "living", "are live"], 0),
  mcq("___ you like coffee?", ["Are", "Do", "Is", "Does"], 1),
  mcq("He ___ a teacher.", ["are", "am", "is", "be"], 2),
  mcq("My sister ___ two cats.", ["have", "has", "haves", "is have"], 1),
  mcq("The books are ___ the table.", ["in", "on", "at", "to"], 1),
  mcq("I ___ not tired.", ["am", "is", "are", "be"], 0),
  mcq("What time ___ it?", ["are", "be", "is", "am"], 2),
]; }
function makeVocabA1() { return [
  fib("I sleep at night in a ___.", "bed"),
  fib("At home, we usually cook food in the ___.", "kitchen"),
  fib("At school, the person who teaches students is a ___.", "teacher"),
  fib("The opposite of 'big' is ___.", "small"),
  fib("You wear a pair of ___ on your feet when you go outside.", "shoes"),
  fib("From Monday to Sunday, there are seven ___.", "days"),
  fib("Your mother and father together are your ___.", "parents"),
  fib("The color of grass is ___.", "green"),
  fib("At a picnic, a disposable cup is often made of ___.", "paper"),
  fib("On an American calendar, December comes after ___.", "november"),
]; }
function makeReasoningA1() { return [
  fib("If today is Monday, tomorrow is ___.", "tuesday"),
  fib("2 + 3 = ___.", "5"),
  fib("If Ana is taller than Luis, Luis is ___ than Ana.", "shorter"),
  fib("A puppy is a young ___.", "dog"),
  fib("If it rains, you use an ___.", "umbrella"),
]; }
function makeReadingA1() { return [
  {
    text: "Maria wakes up at 6:00. She drinks tea and goes to school by bus.",
    questions: [
      mcq("What time does Maria wake up?", ["6:00", "7:00", "8:00", "9:00"], 0),
      mcq("How does she go to school?", ["By car", "By bus", "On foot", "By bike"], 1),
    ],
  },
  {
    text: "Tom has a red bicycle. He rides it in the park on Saturdays.",
    questions: [
      mcq("What color is Tom's bicycle?", ["Blue", "Green", "Red", "Black"], 2),
      mcq("Where does he ride it?", ["At school", "In the park", "At home", "At the mall"], 1),
    ],
  },
]; }

function makeGrammarB1() { return [
  mcq("If I ___ enough money, I would travel more.", ["have", "had", "will have", "am having"], 1),
  mcq("She ___ in this company since 2020.", ["works", "worked", "has worked", "is working"], 2),
  mcq("By the time we arrived, they ___ dinner.", ["finished", "had finished", "have finished", "finish"], 1),
  mcq("He asked me where I ___.", ["live", "lived", "am living", "will live"], 1),
  mcq("This book is ___ than the one I read last week.", ["interesting", "more interesting", "most interesting", "interestinger"], 1),
  mcq("You ___ smoke here. It's prohibited.", ["must", "mustn't", "have to", "can"], 1),
  mcq("The report ___ by the manager tomorrow.", ["reviews", "will review", "will be reviewed", "reviewed"], 2),
  mcq("I am not used to ___ up so early.", ["get", "to get", "getting", "got"], 2),
  mcq("Neither the teacher nor the students ___ ready.", ["is", "are", "was", "be"], 1),
  mcq("We ___ lunch when the phone rang.", ["had", "were having", "have", "have had"], 1),
]; }
function makeVocabB1() { return [
  fib("A licensed professional who designs buildings is an ___.", "architect"),
  fib("After studying for six hours without a break, you may feel ___.", "tired"),
  fib("If you borrow a book from me today, tomorrow I can ___ you another one.", "lend"),
  fib("In class, if you don't understand, ask the teacher for ___.", "help"),
  fib("Complete this phrase: 'fast and ___.'", "furious"),
  fib("People often check the weather ___ before a road trip, to know if it will rain.", "weather"),
  fib("In a classroom, you use ___ to cut paper in a straight line.", "scissors"),
  fib("A formal talk given to an audience is called a ___.", "speech"),
  fib("To stop an accident before it happens is to ___ it.", "prevent"),
  fib("Money kept in the bank for future plans is called ___.", "savings"),
]; }
function makeReasoningB1() { return [
  fib("All roses are flowers. This plant is a rose. Therefore, it is a ___.", "flower"),
  fib("If the meeting starts at 3:15 and lasts 45 minutes, it ends at ___.", "4:00"),
  fib("If a shirt costs $20 and has a 25% discount, the final price is ___.", "15"),
  fib("Complete the pattern: 2, 4, 8, 16, ___.", "32"),
  fib("If Javier is older than Nina, and Nina is older than Camila, Camila is the ___.", "youngest"),
]; }
function makeReadingB1() { return [
  {
    text: "A local school introduced a reading club. Students meet twice a week to discuss novels. Teachers report that students now write better essays and participate more in class.",
    questions: [
      mcq("How often do students meet?", ["Once a week", "Twice a week", "Every day", "Twice a month"], 1),
      mcq("What improvement did teachers notice?", ["Better attendance only", "Better essays and participation", "Higher sports scores", "Less homework"], 1),
    ],
  },
  {
    text: "Diego started biking to work instead of driving. At first, he was tired, but after a month he felt healthier and saved money on gas.",
    questions: [
      mcq("How did Diego travel before?", ["By bus", "By bike", "By car", "On foot"], 2),
      mcq("What happened after one month?", ["He bought a car", "He felt healthier and saved money", "He stopped working", "He moved"], 1),
    ],
  },
]; }

function makeGrammarC1() { return [
  mcq("Hardly ___ the announcement when the audience started to applaud.", ["had she finished", "she had finished", "did she finish", "she finished"], 0),
  mcq("Were I ___ in your position, I would reconsider the proposal.", ["be", "to be", "being", "been"], 1),
  mcq("No sooner ___ than the lights went out.", ["had we sat down", "we had sat down", "did we sit", "we sat"], 0),
  mcq("The committee demanded that he ___ a full disclosure.", ["makes", "made", "make", "to make"], 2),
  mcq("Not only ___ the data, but she also challenged the methodology.", ["she analyzed", "did she analyze", "she had analyzed", "analyzed she"], 1),
  mcq("Had they informed us earlier, we ___ appropriate measures.", ["take", "took", "would have taken", "had taken"], 2),
  mcq("It is imperative that every participant ___ the consent form.", ["sign", "signs", "signed", "is signing"], 0),
  mcq("Scarcely ___ when the alarm began to ring.", ["had I fallen asleep", "I had fallen asleep", "did I fall asleep", "I fell asleep"], 0),
  mcq("The novelist, ___ latest work won an award, will speak tonight.", ["who", "whose", "whom", "which"], 1),
  mcq("Were the policy to fail, the consequences ___ severe.", ["would be", "are", "were", "had been"], 0),
]; }
function makeVocabC1() { return [
  fib("In academic writing, a sentence with two possible meanings is ___.", "ambiguous"),
  fib("When prices of everyday goods keep rising over time, economists call it ___.", "inflation"),
  fib("A person who publicly opposes a government can be called a political ___.", "dissident"),
  fib("A decision made slowly after careful thought is ___.", "deliberate"),
  fib("To reduce the harmful impact of a risk is to ___ it.", "mitigate"),
  fib("In U.S. legal English, a written argument submitted to a court is a legal ___.", "brief"),
  fib("If an argument is clear, organized, and logical, it is ___.", "coherent"),
  fib("A person with advanced professional knowledge in one field is an ___.", "expert"),
  fib("When communication is unclear and hard to understand, it is ___.", "opaque"),
  fib("A sudden and major change in a political system can be called a ___.", "revolution"),
]; }
function makeReasoningC1() { return [
  fib("If all credible studies support hypothesis A and none support B, A is more ___ by evidence.", "supported"),
  fib("Complete the analogy: " + "editor : manuscript :: curator : ___.", "exhibition"),
  fib("If policy X reduces emissions but raises costs moderately, the trade-off is between environment and ___.", "cost"),
  fib("In logic, if P implies Q and Q is false, then P is ___.", "false"),
  fib("If trend data over 10 years shows consistent growth, the trend is best described as ___.", "upward"),
]; }
function makeReadingC1() { return [
  {
    text: "Urban planners increasingly argue that transportation policy should prioritize accessibility rather than speed. A city may boast rapid transit lines, yet remain inequitable if low-income neighborhoods lack reliable connections to jobs, schools, and healthcare.",
    questions: [
      mcq("What is the main contrast in the passage?", ["Accessibility vs. speed", "Roads vs. rail", "Public vs. private", "Cost vs. safety"], 0),
      mcq("What makes a city inequitable according to the text?", ["Too many transit lines", "Lack of reliable connections for low-income areas", "Low car ownership", "Slow internet"], 1),
    ],
  },
  {
    text: "Some researchers caution that productivity metrics can obscure meaningful learning. Employees may complete more tasks after training, but this does not necessarily indicate improved judgment, creativity, or long-term retention.",
    questions: [
      mcq("What concern do researchers raise?", ["Training is always ineffective", "Metrics may hide deeper learning outcomes", "Creativity is unimportant", "Employees resist training"], 1),
      mcq("Which outcome is NOT guaranteed by completing more tasks?", ["Improved judgment", "Task quantity", "Attendance", "Salary increase"], 0),
    ],
  },
]; }

document.getElementById("languageSelect").addEventListener("change", (e) => {
  STATE.lang = e.target.value;
  render();
});

render();
