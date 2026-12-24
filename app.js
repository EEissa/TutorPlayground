const el = id => document.getElementById(id);
let lab = session(), hits = 0;
const exercise = el("exercise"), language = el("language"), mode = el("mode");
for (const item of lessons) exercise.add(new Option(item.topic, item.id));

function clearAnswer() {
  el("math").textContent = lessons[exercise.selectedIndex].prompt;
  el("tag").textContent = "YOUR TURN";
  el("text").textContent = "Choose a hint or walk through the solution.";
  el("text").dir = "ltr";
  el("text").lang = "en";
  el("steps").replaceChildren();
}

function ask(intent) {
  const req = { exercise: exercise.value, language: language.value, intent };
  const result = lab.ask(req, mode.value);
  if (result.state === "Replayed") hits++;
  el("calls").textContent = result.calls;
  el("hits").textContent = hits;
  const row = document.createElement("li");
  const state = document.createElement("b");
  state.className = result.state;
  state.textContent = result.state;
  row.append(req.exercise + " / " + req.language + " / " + intent, state);
  el("history").prepend(row);
  if (el("history").children.length > 5) el("history").lastChild.remove();
  clearAnswer();
  el("tag").textContent = result.error ? "REPLY WITHHELD" : intent === "hint" ? "HINT" : "WORKED SOLUTION";
  if (result.error) {
    el("text").textContent = result.error + " Switch to “Matches request” to try again.";
    return;
  }
  el("text").lang = language.value;
  el("text").dir = language.value === "ar" ? "rtl" : "ltr";
  el("text").textContent = result.reply.text;
  for (const step of result.reply.steps) {
    const p = document.createElement("div");
    p.textContent = step;
    el("steps").append(p);
  }
}
for (const button of document.querySelectorAll("[data-intent]")) {
  button.onclick = () => ask(button.dataset.intent);
}
for (const field of [exercise, language, mode]) field.onchange = clearAnswer;
el("reset").onclick = () => {
  lab = session();
  hits = 0;
  el("hits").textContent = el("calls").textContent = "0";
  el("history").replaceChildren();
  for (const field of [exercise, language, mode]) field.selectedIndex = 0;
  clearAnswer();
};
clearAnswer();
