// Pure fixture engine. The interface stays English while the help language changes.
const lessons = [
  {
    id: "sum", prompt: "38 + 24", topic: "Addition",
    en: ["Break 24 into tens and ones.", "Add 20 first, then add the remaining 4."],
    fr: ["Décompose 24 en dizaines et en unités.", "Ajoute 20, puis les 4 unités restantes."],
    ar: ["قسّم ٢٤ لعشرات وآحاد.", "زوّد ٢٠ الأول، وبعدها زوّد الـ ٤ الباقيين."],
    steps: ["38 + 20 = 58", "58 + 4 = 62"]
  },
  {
    id: "share", prompt: "48 ÷ 6", topic: "Division",
    en: ["Think about equal groups of six.", "Find the number you multiply by 6 to get 48."],
    fr: ["Pense à des groupes de six.", "Cherche le nombre que tu multiplies par 6 pour obtenir 48."],
    ar: ["فكّر في مجموعات متساوية من ستة.", "دوّر على العدد اللي لو ضربته في ٦ يطلع ٤٨."],
    steps: ["6 × 8 = 48", "48 ÷ 6 = 8"]
  },
  {
    id: "area", prompt: "12 × 7", topic: "Multiplication",
    en: ["Split 12 into two useful parts.", "Multiply 10 and 2 separately by 7, then combine."],
    fr: ["Décompose 12 en deux parties.", "Multiplie 10 et 2 par 7 séparément, puis additionne."],
    ar: ["قسّم ١٢ لجزئين سهلين.", "اضرب ١٠ في ٧، وبعدين ٢ في ٧، واجمع الناتجين."],
    steps: ["10 × 7 = 70", "2 × 7 = 14", "70 + 14 = 84"]
  }
];

function simulate(req, mode) {
  const lesson = lessons.find(item => item.id === req.exercise);
  const reply = { ...req, text: lesson[req.language][req.intent === "hint" ? 0 : 1],
    steps: req.intent === "solve" ? lesson.steps : [] };
  if (mode === "stale") reply.exercise = lessons.find(item => item !== lesson).id;
  if (mode === "locale") reply.language = req.language === "en" ? "fr" : "en";
  if (mode === "steps") {
    reply.intent = req.intent === "solve" ? "hint" : "solve";
    reply.steps = lesson.steps;
  }
  return reply;
}

function check(req, reply) {
  if (req.exercise !== reply.exercise) return "The reply belongs to a different exercise.";
  if (req.language !== reply.language) return "The reply carries the wrong language tag.";
  if (req.intent !== reply.intent) return "The tutor returned a different kind of help.";
  if (!reply.text?.trim()) return "The reply is empty.";
  if (!Array.isArray(reply.steps) || reply.steps.some(step => typeof step !== "string" || !step.trim()))
    return "The steps are malformed.";
  if ((req.intent === "solve") !== (reply.steps.length > 0)) return "The step count is wrong for this request.";
  return null;
}

function session() {
  const saved = new Map();
  let calls = 0;
  return {
    ask(req, mode = "normal") {
      const key = JSON.stringify([req.exercise, req.language, req.intent]);
      if (mode === "normal" && saved.has(key)) return { reply: saved.get(key), calls, state: "Replayed" };
      const reply = simulate(req, mode);
      calls++;
      const error = check(req, reply);
      if (error) return { error, calls, state: "Blocked" };
      saved.set(key, reply);
      return { reply, calls, state: "Accepted" };
    }
  };
}
if (typeof module !== "undefined") module.exports = { check, lessons, session };
