const test = require("node:test");
const assert = require("node:assert/strict");
const { session, lessons, check } = require("./engine");
const req = {exercise: "sum", language: "en", intent: "hint"};

test("each combination is independently cached", () => {
  const s = session();
  let n = 0;
  for (const lesson of lessons) {
    for (const language of ["ar", "en", "fr"]) {
      for (const intent of ["hint", "solve"]) {
        const input = {exercise: lesson.id, language, intent};
        const result = s.ask(input);
        assert.equal(result.state, "Accepted");
        assert.equal(result.calls, ++n);
        assert.equal(result.reply.steps.length === 0, intent === "hint");
        assert.equal(s.ask(input).state, "Replayed");
        assert.equal(s.ask(input).calls, n);
      }
    }
  }
});
for (const mode of ["stale", "locale", "steps"]) {
  test(mode + " cannot poison or replace the cache", () => {
    const s = session();
    assert.equal(s.ask(req, mode).state, "Blocked");
    assert.equal(s.ask(req).calls, 2);
    assert.equal(s.ask(req, mode).reply, undefined);
    assert.equal(s.ask(req).state, "Replayed");
    assert.equal(s.ask(req).calls, 3);
  });
}
test("missing text and illegal steps are blocked", () => {
  const valid = session().ask(req).reply;
  for (const diff of [{text: " "}, {steps: [1]}, {steps: ["42"]}]) {
    assert.ok(check(req, {...valid, ...diff}));
  }
});
