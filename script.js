// =====================
// Studieochtend - Twee-staps rad
// Stap 1: categorie-rad
// Stap 2: opdrachtenrad (binnen categorie)
// - Tekst in rad is NL
// - Icoontjes in opdrachtenrad (geen spoilers)
// - Opdracht wordt altijd NL + EN getoond
// - Backend shuffle na elke opdracht-draai, zodat icoon ≠ vaste opdracht
// =====================

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");

const spinBtn = document.getElementById("spinBtn");
const resetBtn = document.getElementById("resetBtn");

const resultCard = document.getElementById("resultCard");
const stepCat = document.getElementById("stepCat");
const stepTask = document.getElementById("stepTask");
const wheelModeBadge = document.getElementById("wheelModeBadge");

const pickedCategoryBig = document.getElementById("pickedCategoryBig");
const pickedCategoryHint = document.getElementById("pickedCategoryHint");

const dpr = Math.max(1, window.devicePixelRatio || 1);

// ---------- CATEGORIEËN ----------
const CATEGORIES = [
  { id: "creative", label: "Creatief",      short: "CREATIEF" },
  { id: "quality",  label: "Kwaliteit",     short: "KWALITEIT" },
  { id: "risk",     label: "Risico",        short: "RISICO" },
  { id: "work",     label: "Werkpraktijk",  short: "WERK" },
];

// ---------- OPDRACHTEN (NL + EN paren) ----------
const TASKS_BY_CATEGORY = {
  creative: [
    { nl: "Genereer een grappige, karakteristieke afbeelding van een collega als superheld (kies 3 kenmerken die écht kloppen).",
      en: "Generate a funny, accurate image prompt of a teammate as a superhero (include 3 true traits)." },
    { nl: "Schrijf een mailconcept waarin je als clown solliciteert bij een circus (professioneel, maar met humor).",
      en: "Write an email draft applying as a clown for a circus—professional tone, subtle humor." },
    { nl: "Maak 10 originele ideeën voor een interactieve studiedag-activiteit (elk 5–10 min) met AI.",
      en: "Create 10 micro-activities (5–10 min each) that make a workshop more interactive using AI." },
    { nl: "Schrijf dezelfde boodschap in 3 tones: formeel, luchtig, en ‘kort & direct’.",
      en: "Rewrite the same message in 3 voices: formal, friendly, and ultra-brief." },
    { nl: "Laat AI een mini ‘casus’ bedenken die jij vaak ziet (miscommunicatie/verwachtingen). Laat AI 2 oplossingsroutes geven en kies de beste.",
      en: "Ask AI to invent a mini case you often see (miscommunication/expectations). Have it propose 2 solution routes and pick the best." },
    { nl: "Maak een pakkende slogan + 3 varianten voor een interne campagne over ‘slim AI-gebruik’.",
      en: "Create a catchy slogan + 3 variants for an internal campaign about ‘smart AI use’." },
    { nl: "Neem een korte interne mededeling (3–5 zinnen) en laat AI er 2 versies van maken: 1 superduidelijk (B1) en 1 enthousiast (maar zakelijk). Vergelijk wat beter werkt en waarom.",
      en: "Take a short internal announcement (3–5 sentences) and have AI make 2 versions: 1 super clear and 1 enthusiastic (but professional). Compare what works better and why." },
    { nl: "Schrijf een ‘one-liner’ elevator pitch (20 sec) over jouw werk, plus 2 alternatieven.",
      en: "Write a 20-second elevator pitch about your work, plus 2 alternatives." },
    { nl: "Bedenk een mascotte voor de studiedag en laat AI 5 karaktereigenschappen + catchphrase maken.",
      en: "Invent a workshop mascot and let AI generate 5 traits + a catchphrase." },
    { nl: "Bedenk een mini-quizvraag en laat AI 4 antwoordopties maken (1 goed, 3 plausibel fout).",
      en: "Create a mini quiz question and let AI generate 4 options (1 correct, 3 plausible wrong)." },
  ],

  quality: [
    { nl: "Maak een checklist: wanneer is AI-output ‘goed genoeg’ om te versturen (5 criteria)?",
      en: "Create a 5-point checklist to decide if AI output is good enough to send." },
    { nl: "Laat AI een beleidszin herschrijven naar B1-niveau (max 80 woorden). Controleer op duidelijkheid.",
      en: "Rewrite a policy sentence into plain language (max 80 words). Keep meaning intact." },
    { nl: "Maak 3 prompts om hetzelfde doel te bereiken. Kies daarna de beste en leg uit waarom.",
      en: "Write 3 prompts for the same goal, then refine the best one in 2 iterations." },
    { nl: "Maak een template voor een korte notulen-samenvatting (max 6 bullets) en test ’m op een voorbeeld.",
      en: "Create a meeting-notes template (6 bullets). Test it on a made-up 5-min meeting." },
    { nl: "Laat AI een tekst schrijven en verbeter ‘m met 5 concrete edits (structuur, toon, helderheid, fouten, CTA).",
      en: "Have AI write a text, then improve it with 5 concrete edits (structure, tone, clarity, errors, CTA)." },
    { nl: "Laat AI een antwoord geven op jouw vraag. Geef daarna 3 harde eisen (max woorden, volgorde, bullets). Laat AI herschrijven en check of het aan alle eisen voldoet.",
      en: "Have AI answer your question. Then add 3 strict requirements (max words, order, bullets). Have AI rewrite and verify it meets all requirements." },
    { nl: "Neem een AI-antwoord en maak ‘m 30% korter zonder betekenisverlies. Vergelijk voor/na.",
      en: "Take an AI answer and make it 30% shorter without losing meaning. Compare before/after." },
    { nl: "Laat AI 5 controlevragen genereren die je aan een output moet stellen voordat je ‘m gebruikt.",
      en: "Have AI generate 5 verification questions you should ask before using an output." },
    { nl: "Maak een ‘definitiekaart’: 5 kernbegrippen uit je werk + 1 voorbeeldzin per begrip (AI helpt).",
      en: "Create a definition card: 5 key terms from your work + 1 example sentence each (with AI)." },
    { nl: "Laat AI een stappenplan maken. Voeg daarna 3 ‘missing steps’ toe die AI vergat.",
      en: "Let AI draft a step-by-step plan. Then add 3 missing steps AI forgot." },
  ],

  risk: [
    { nl: "Maak een mini risico-scan: welke 5 dingen kunnen misgaan als je AI-tekst 1-op-1 overneemt? Voeg 1 maatregel per punt toe.",
      en: "Do a mini risk scan: 5 failure modes when copying AI text directly—add one measure per point." },
    { nl: "Markeer in een AI-antwoord 5 claims die je zou verifiëren. Leg uit hoe (bron/controle).",
      en: "In an AI answer, flag 5 claims you would verify and explain how you’d check them." },
    { nl: "Schrijf minimaal 10 ideeën op die volgens jou écht niet te automatiseren zijn (en waarom).",
      en: "List 10 things you believe cannot be automated (yet). Add one sentence ‘why’ each." },
    { nl: "Maak 5 maatregelen voor privacy/AVG-risico’s bij het gebruik van AI in dagelijkse werkprocessen.",
      en: "Write 5 measures to reduce privacy/PII risks when using AI in everyday work tasks." },
    { nl: "Bedenk 5 voorbeelden van gevoelige data in jullie context en wat je ermee doet (wel/niet invoeren).",
      en: "List 5 examples of sensitive data in your context and what to do with it (enter/not enter)." },
    { nl: "Laat AI een advies geven. Schrijf daarna 3 vragen die je móét stellen om dit verantwoord te gebruiken.",
      en: "Let AI give advice. Then write 3 questions you must ask to use it responsibly." },
    { nl: "Maak een ‘bron-check’ plan: welke 3 typen bronnen zijn acceptabel voor dit onderwerp?",
      en: "Create a source-check plan: which 3 source types are acceptable for this topic?" },
    { nl: "Schrijf een korte disclaimer die je onder AI-gegenereerde output kunt zetten (intern gebruik).",
      en: "Write a short disclaimer to place under AI-generated output (internal use)." },
    { nl: "Laat AI 6 risico’s noemen van AI-gebruik in communicatie. Kies de top 3 die jullie het meest raken en maak per risico 1 praktische afspraak voor het team.",
      en: "Ask AI to list 6 risks of using AI in communication. Pick the top 3 and define 1 practical team rule for each." },
    { nl: "Maak 3 voorbeeldsituaties uit jullie werk (laag/middel/hoog risico). Laat AI per situatie adviseren: ‘doen met AI?’ + welke checks je eerst doet.",
      en: "Create 3 work scenarios (low/medium/high risk). Ask AI for each: ‘use AI?’ + which checks to do first." },
  ],

  work: [
    { nl: "Schrijf een korte e-mail (max 8 zinnen) aan een externe contactpersoon met duidelijke vraag, deadline en vervolgstap.",
      en: "Write a short email (max 8 sentences) to an external contact with a clear request, deadline, and next step." },
    { nl: "Maak een 5-stappen checklist om een overleg strak voor te bereiden (agenda, stukken, rollen, timing, actiepunten).",
      en: "Create a 5-step checklist to prep a meeting tightly (agenda, docs, roles, timing, action items)." },
    { nl: "Case: ‘Iemand komt vast te zitten in een proces’ → laat AI 6 mogelijke oorzaken + per oorzaak 1 check/actie geven.",
      en: "Case: ‘Someone gets stuck in a process’ → ask AI for 6 possible causes + 1 check/action each." },
    { nl: "Maak een mini-handleiding (max 10 bullets) voor collega’s: ‘3 meest voorkomende issues + oplossing’ voor een tool/proces dat jij beheert.",
      en: "Create a mini guide (max 10 bullets) for colleagues: ‘3 common issues + fixes’ for a tool/process you support." },
    { nl: "Leg jouw rol uit aan een nieuwe collega in 5 zinnen. Laat AI het daarna nóg duidelijker en vriendelijker maken.",
      en: "Explain your role to a new colleague in 5 sentences. Then have AI make it even clearer and friendlier." },
    { nl: "Laat AI 3 manieren voorstellen om één terugkerende taak te versnellen (mail, planning, registraties, documenten). Kies 1 en maak een mini stappenplan.",
      en: "Ask AI for 3 ways to speed up a recurring task (email, planning, registrations, documents). Pick 1 and draft a mini plan." },
    { nl: "Maak een ‘pre-flight checklist’ voor een belangrijk moment (toets, deadline, event, communicatie): techniek, mensen, back-up.",
      en: "Create a ‘pre-flight checklist’ for an important moment (exam, deadline, event, comms): tech, people, backup." },
    { nl: "Herschrijf een vaag verzoek van een collega naar een helder verzoek: wat is het doel, wat heb je nodig, wat is de deadline? (AI helpt).",
      en: "Rewrite a vague colleague request into a clear one: goal, what you need, deadline (with AI)." },
    { nl: "Schrijf 5 coachvragen voor iemand die vastloopt (planning/keuze/stress). Laat AI ze herschrijven naar warm + concreet + niet-oordelend.",
      en: "Write 5 coaching questions for someone who’s stuck (planning/choices/stress). Have AI rewrite them to be warm, concrete, non-judgmental." },
    { nl: "Maak 3 varianten van een korte post (max 80 woorden) voor een activiteit/oproep: 1 informatief, 1 storytelling, 1 met lichte humor.",
      en: "Create 3 variants of a short post (max 80 words) for an activity/call: 1 informative, 1 storytelling, 1 with light humor." },
    { nl: "Laat AI 5 ‘vriendelijk maar duidelijk’ zinnen maken om iemand te herinneren aan een deadline. Kies de beste en maak ’m jouw stijl.",
      en: "Ask AI for 5 ‘friendly but firm’ reminder lines for a deadline. Pick the best and tailor to your style." },
    { nl: "Maak een mini ‘FAQ’ (5 Q&A) voor een terugkerende vraag die jij vaak krijgt. Laat AI het superkort en scanbaar maken.",
      en: "Create a mini FAQ (5 Q&A) for a recurring question you often receive. Have AI make it short and scannable." },
    { nl: "Laat AI jouw werkdag samenvatten als weerbericht (‘Vandaag kans op…’) in 5 regels. Vertaal daarna naar een echte planning in 5 bullets.",
      en: "Have AI summarize your workday as a weather forecast in 5 lines. Then turn it into a real plan in 5 bullets." },
    { nl: "Bedenk 3 veelvoorkomende misverstanden in jullie processen. Laat AI per misverstand 1 preventieve zin/zinssjabloon maken.",
      en: "List 3 common misunderstandings in your processes. Have AI create 1 preventive sentence/template per misunderstanding." },
    { nl: "‘Als jouw team een slogan had…’ Laat AI 10 slogans bedenken die passen bij jullie bedrijfsvoering. Kies 1 en licht toe waarom.",
      en: "‘If your team had a slogan…’ Ask AI for 10 slogans fitting your operations context. Pick 1 and explain why." },
  ],
};

// Icoontjes op het opdrachtenrad (geen spoilers)
const TASK_ICONS = ["🎯","🧠","✍️","🧩","⚡","🔍","🛡️","💡","🧪","📌","🧰","🧭"];

// ---------- STATE ----------
let mode = "category"; // "category" | "task"
let selectedCategory = null;
let angle = 0;
let isSpinning = false;

// ---------- CANVAS SETUP ----------
function setupCanvas() {
  const cssSize = Math.min(700, canvas.parentElement.clientWidth - 28);
  const size = Math.max(320, cssSize);
  canvas.style.width = size + "px";
  canvas.style.height = size + "px";
  canvas.width = Math.floor(size * dpr);
  canvas.height = Math.floor(size * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", () => { setupCanvas(); drawWheel(angle); });

// ---------- COLORS ----------
function segmentColor(i, n) {
  const hue = (i * (360 / n)) % 360;
  return `hsl(${hue} 70% 55%)`;
}

// ---------- ITEMS ----------
function getCurrentItems() {
  if (mode === "category") return CATEGORIES;
  return TASKS_BY_CATEGORY[selectedCategory.id];
}

// ---------- DRAW ----------
function drawWheel(rotation) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.46;

  ctx.clearRect(0, 0, w, h);

  // Outer ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 10, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.restore();

  const items = getCurrentItems();
  const n = items.length;
  const slice = (Math.PI * 2) / n;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  for (let i = 0; i < n; i++) {
    const start = i * slice;
    const end = start + slice;

    // Segment
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = segmentColor(i, n);
    ctx.fill();

    // Separator
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Label: category text OR icon
    const label = mode === "category"
      ? items[i].short
      : TASK_ICONS[i % TASK_ICONS.length];

    const mid = start + slice / 2;
    ctx.save();
    ctx.rotate(mid);
    ctx.translate(radius * 0.62, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.font = mode === "category"
      ? "900 15px system-ui, -apple-system, Segoe UI, Roboto, Arial"
      : "900 20px system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  // Center cap
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(10,14,23,0.95)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = "900 14px system-ui, -apple-system, Segoe UI, Roboto, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DRAAI", 0, 0);

  ctx.restore();
}

// ---------- SELECT INDEX ----------
function getSelectedIndex(rotation, count) {
  const slice = (Math.PI * 2) / count;
  const pointerAngle = -Math.PI / 2; // 12 o'clock
  let a = (pointerAngle - rotation) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return Math.floor(a / slice);
}

// ---------- EASING ----------
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// ---------- UI ----------
function setMode(newMode) {
  mode = newMode;

  if (mode === "category") {
    stepCat.classList.add("active");
    stepTask.classList.remove("active");
    wheelModeBadge.textContent = "CATEGORIE";
    spinBtn.textContent = "DRAAI";
    pickedCategoryBig.textContent = "—";
    pickedCategoryHint.textContent = "Draai eerst een categorie.";
    resultCard.classList.add("muted");
    resultCard.innerHTML = `<p class="hint">Nog niets gedraaid. Klik op <b>DRAAI</b> om een categorie te kiezen.</p>`;
  } else {
    stepCat.classList.remove("active");
    stepTask.classList.add("active");
    wheelModeBadge.textContent = "OPDRACHT";
    spinBtn.textContent = "DRAAI OPDRACHT";
    pickedCategoryHint.textContent = "Categorie gekozen. Draai nu een opdracht.";
  }

  drawWheel(angle);
}

function setCategory(cat) {
  selectedCategory = cat;
  pickedCategoryBig.textContent = cat.label;
}

// Show both NL + EN
function setTaskResult(task) {
  resultCard.classList.remove("muted");
  resultCard.innerHTML = `
    <div class="dual">
      <div class="langBlock">
        <div class="langHdr">NL</div>
        <p class="langText">${escapeHtml(task.nl)}</p>
      </div>
      <div class="langBlock">
        <div class="langHdr">EN</div>
        <p class="langText">${escapeHtml(task.en)}</p>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------- SHUFFLE (backend) ----------
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
function shuffleCategory(catId) {
  shuffle(TASKS_BY_CATEGORY[catId]);
}

// ---------- SPIN CORE ----------
function spinToTargetIndex(targetIndex, totalCount, onDone) {
  isSpinning = true;
  spinBtn.disabled = true;
  resetBtn.disabled = true;

  const slice = (Math.PI * 2) / totalCount;
  const pointerAngle = -Math.PI / 2;

  const targetMidAngle = (targetIndex + 0.5) * slice;
  let stopAngle = pointerAngle - targetMidAngle;
  while (stopAngle < 0) stopAngle += Math.PI * 2;
  while (stopAngle >= Math.PI * 2) stopAngle -= Math.PI * 2;

  const currentNorm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const deltaToStop = ((stopAngle - currentNorm) + Math.PI * 2) % (Math.PI * 2);

  const extraSpins = 6 + Math.random() * 3;
  const finalAngle = angle + extraSpins * Math.PI * 2 + deltaToStop;

  const durationMs = 3600 + Math.random() * 900;
  const start = performance.now();
  const startAngle = angle;

  function tick(now) {
    const t = Math.min(1, (now - start) / durationMs);
    const eased = easeOutCubic(t);
    angle = startAngle + (finalAngle - startAngle) * eased;
    drawWheel(angle);

    if (t < 1) requestAnimationFrame(tick);
    else {
      angle = finalAngle;
      drawWheel(angle);

      isSpinning = false;
      spinBtn.disabled = false;
      resetBtn.disabled = false;

      onDone();
    }
  }

  requestAnimationFrame(tick);
}

// ---------- PICKS ----------
function pickCategoryIndex() {
  return Math.floor(Math.random() * CATEGORIES.length);
}
function pickTaskIndex(catId) {
  const items = TASKS_BY_CATEGORY[catId];
  return Math.floor(Math.random() * items.length);
}

// ---------- BUTTONS ----------
spinBtn.addEventListener("click", () => {
  if (isSpinning) return;

  if (mode === "category") {
    const targetIndex = pickCategoryIndex();
    spinToTargetIndex(targetIndex, CATEGORIES.length, () => {
      const idx = getSelectedIndex(angle, CATEGORIES.length);
      const cat = CATEGORIES[idx];
      setCategory(cat);
      setMode("task");
      shuffleCategory(cat.id); // extra randomness
    });
    return;
  }

  // mode === "task"
  const items = getCurrentItems();
  const targetIndex = pickTaskIndex(selectedCategory.id);

  spinToTargetIndex(targetIndex, items.length, () => {
    const idx = getSelectedIndex(angle, items.length);
    setTaskResult(items[idx]);
    shuffleCategory(selectedCategory.id); // shuffle after every task spin
  });
});

resetBtn.addEventListener("click", () => {
  if (isSpinning) return;
  selectedCategory = null;
  setMode("category");
});

// ---------- INIT ----------
function init() {
  setupCanvas();
  setMode("category");
  drawWheel(angle);
}
init();
