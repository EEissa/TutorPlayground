# Tutor Playground

**An interactive demo of what happens between a learner asking for help and a tutor response appearing on screen.**

![Tutor Playground showing a blocked response, an accepted hint and a replay](preview.png)

Open [index.html](index.html) in a local browser after downloading this folder. No build, credentials, analytics or model calls. Run `node --test engine.test.js` with Node 20+ for the automated checks.

### A 30-second walkthrough

1. Ask for a hint twice. The second request reuses the saved answer.
2. Select French or Arabic. The exercise stays put, but a new language gets its own reply.
3. Simulate a wrong exercise. The client withholds the reply and preserves the previous valid answer.
4. Switch back to a matching response, then choose Show steps. A hint and a solution use different cache entries.

### Inside the demo

The three lessons and translations are hand-written fixtures. The simulation forces invalid cases past the cache so you can inspect a failure even after a good reply. The cache is in memory and clears on reload. The last five requests are visible. A real system would additionally bind history to the learner, content version and conversation.

The checker validates declared metadata and response structure. It cannot verify arithmetic, detect actual language or judge teaching quality. This demo uses a simplified browser contract independent of any production system.
