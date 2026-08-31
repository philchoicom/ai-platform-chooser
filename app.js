(function () {
  "use strict";

  const platforms = {
    chatgpt: { name: "ChatGPT", icon: "✦", color: "#c9f46b", kind: "general", best: ["everyday", "images", "coding", "voice", "documents", "research"], avoid: [], summary: "The broadest all-round starting point here: conversation, writing, files, coding, web research, voice and native image creation in one approachable app.", paid: "A useful free tier is available; higher limits and more advanced research, reasoning and voice features require a paid plan.", url: "https://chatgpt.com/" },
    claude: { name: "Claude", icon: "C", color: "#efb38c", kind: "general", best: ["writing", "coding", "documents", "everyday"], avoid: ["images", "voice"], summary: "A strong fit for thoughtful writing, careful analysis, long documents and coding. It can understand images, but is not the sensible v1 choice when generating artwork or professional audio is your main aim.", paid: "A free tier is available. Research, integrations and higher-capability usage are more limited or paid.", url: "https://claude.ai/" },
    gemini: { name: "Gemini", icon: "◇", color: "#96c8ff", kind: "general", best: ["everyday", "images", "research", "documents", "coding", "google"], avoid: [], summary: "A versatile assistant with particularly natural links to Google services, plus native image creation and editing, Deep Research, Canvas and rich learning tools.", paid: "A free tier covers core chat and limited advanced tools; higher limits and premium models require a Google AI plan.", url: "https://gemini.google.com/" },
    copilot: { name: "Microsoft Copilot", icon: "M", color: "#a9a3ff", kind: "general", best: ["everyday", "microsoft", "images", "voice"], avoid: ["research"], summary: "Most useful when Microsoft 365 and Windows already shape your day. Consumer Deep Research was retired on 18 August 2026; Microsoft 365 Premium users can use Researcher instead.", paid: "The consumer app has free access. The deeper Word, Excel, PowerPoint, Outlook and Researcher value sits in paid Microsoft 365 plans.", url: "https://copilot.microsoft.com/" },
    notebook: { name: "Google NotebookLM", icon: "N", color: "#ffd66b", kind: "specialist", best: ["documents", "learning", "google"], avoid: ["images", "voice", "everyday"], summary: "The standout specialist for learning from material you supply. It grounds answers in your sources and can turn them into cited explanations, audio, video, quizzes and other study formats. Google renamed it Gemini Notebook in July 2026.", paid: "A meaningful free version exists; paid Google AI plans raise source, notebook and generation limits.", url: "https://notebooklm.google.com/" },
    perplexity: { name: "Perplexity", icon: "P", color: "#9ee5dd", kind: "specialist", best: ["research", "everyday", "documents"], avoid: ["voice"], summary: "A research-first answer engine that searches the live web and makes its sources easy to inspect. It is excellent for current information, fact-finding and deeper cited reports.", paid: "Basic searches are broadly available free; advanced searches, Research, file work and creation have tighter free limits.", url: "https://www.perplexity.ai/" },
    elevenlabs: { name: "ElevenLabs", icon: "11", color: "#ff9da1", kind: "specialist", best: ["voice"], avoid: ["everyday", "research", "documents", "images"], summary: "The specialist choice for polished speech, voice cloning, dubbing, sound effects, music and other professional audio—not a replacement for a general conversational assistant.", paid: "A free plan is useful for trying it; commercial use, higher quality and production volumes generally need paid credits.", url: "https://elevenlabs.io/" }
  };

  const questions = [
    { key: "task", title: "What would you most like AI to help you with?", hint: "Pick the one that matters most. We’ll make room for extras next.", multi: false, options: [["everyday", "Everyday questions & planning", "✦"], ["writing", "Writing & clearer thinking", "✎"], ["research", "Current research with sources", "⌕"], ["documents", "Learn from my own documents", "◉"], ["images", "Create images or artwork", "◇"], ["coding", "Write or understand code", "⌘"], ["voice", "Create voices or audio", "♪"]] },
    { key: "extras", title: "What else should it be good at?", hint: "Choose up to three—or skip if one job is enough.", multi: true, options: [["writing", "Writing", "✎"], ["research", "Research", "⌕"], ["documents", "My documents", "◉"], ["images", "Images", "◇"], ["coding", "Coding", "⌘"], ["voice", "Voice & audio", "♪"]] },
    { key: "level", title: "How comfortable are you with AI today?", hint: "There’s no wrong answer. This helps us favour the right starting experience.", multi: false, options: [["new", "I’m brand new", "1"], ["some", "I’ve tried it a little", "2"], ["confident", "I use AI regularly", "3"]] },
    { key: "ecosystem", title: "Where does most of your digital life happen?", hint: "Your existing tools can make one option more convenient.", multi: false, options: [["google", "Google — Gmail, Docs, Android", "G"], ["microsoft", "Microsoft — Office, Windows", "M"], ["neither", "A mixture / no preference", "↔"]] },
    { key: "budget", title: "How do you feel about paying?", hint: "Free plans can be genuinely useful, but advanced features often have limits.", multi: false, options: [["free", "I want to start free", "£0"], ["pay", "I’ll pay if it clearly helps", "+"], ["either", "Show me the best fit either way", "≈"]] },
    { key: "style", title: "One capable all-rounder—or the best tool for the job?", hint: "Specialist tools shine at one thing; generalists keep life simpler.", multi: false, options: [["one", "Keep it simple: one main AI", "1"], ["specialists", "I’m happy to combine tools", "+"], ["unsure", "I’m not sure yet", "?"]] }
  ];

  const state = { view: "home", step: 0, answers: { extras: [] } };
  const app = document.getElementById("app");
  const themeToggle = document.getElementById("theme-toggle");

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
  }

  function getResult(answers) {
    const scores = Object.fromEntries(Object.keys(platforms).map(key => [key, 0]));
    const wants = [...new Set([answers.task, ...(answers.extras || [])].filter(Boolean))];
    Object.entries(platforms).forEach(([key, platform]) => wants.forEach(want => {
      if (platform.best.includes(want)) scores[key] += want === answers.task ? 6 : 2;
      if (platform.avoid.includes(want)) scores[key] -= want === answers.task ? 5 : 1;
    }));
    if (answers.ecosystem === "google") { scores.gemini += 4; scores.notebook += 2; }
    if (answers.ecosystem === "microsoft") scores.copilot += 5;
    if (answers.level === "new") { scores.chatgpt += 2; scores.gemini += 1; scores.perplexity += 1; }
    if (answers.style === "one") ["chatgpt", "claude", "gemini", "copilot"].forEach(key => scores[key] += 3);
    if (answers.style === "specialists") ["notebook", "perplexity", "elevenlabs"].forEach(key => scores[key] += 2);
    if (answers.task === "documents") scores.notebook += 5;
    if (answers.task === "research") scores.perplexity += 5;
    if (answers.task === "voice") scores.elevenlabs += 7;
    if (answers.task === "images") { scores.chatgpt += 4; scores.gemini += 4; }
    if (answers.task === "writing") { scores.claude += 5; scores.chatgpt += 2; }
    if (answers.task === "coding") { scores.claude += 4; scores.chatgpt += 2; }
    if (answers.budget === "free") { scores.chatgpt += 1; scores.gemini += 1; scores.perplexity += 1; scores.elevenlabs -= 1; }
    const ranked = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const primary = ranked[0];
    const companions = ranked.filter(key => key !== primary && platforms[key].kind === "specialist" && platforms[key].best.some(item => wants.includes(item))).slice(0, 1);
    const alternatives = ranked.filter(key => key !== primary && !companions.includes(key)).slice(0, 2);
    const less = Object.keys(platforms).filter(key => platforms[key].avoid.includes(answers.task || "")).slice(0, 2);
    return { primary, companions, alternatives, less, wants, scores };
  }

  function renderHome() {
    app.innerHTML = `<section class="hero">
      <div class="eyebrow"><i></i> A clearer way into AI</div>
      <h1>Which AI fits<br><em>the way you work?</em></h1>
      <p>There is no universally “best AI”. Tell us what you actually want to do, and we’ll help you choose a sensible place to start.</p>
      <button class="primary" type="button" data-action="start">Find my fit <span>→</span></button>
      <div class="trust"><span>7 useful platforms</span><span>6 simple questions</span><span>No sign-up</span></div>
    </section>`;
  }

  function renderQuestion() {
    const question = questions[state.step];
    const chosen = value => question.key === "extras" ? state.answers.extras.includes(value) : state.answers[question.key] === value;
    const options = question.options.map(([value, label, icon]) => `<button class="option${chosen(value) ? " selected" : ""}" type="button" data-value="${escapeHtml(value)}" aria-pressed="${chosen(value)}"><span>${escapeHtml(icon)}</span>${escapeHtml(label)}<b>✓</b></button>`).join("");
    const percent = Math.round(((state.step + 1) / questions.length) * 100);
    app.innerHTML = `<section class="question-wrap">
      <div class="progress"><span>Question ${state.step + 1} of ${questions.length}</span><div><i style="width:${percent}%"></i></div><b>${percent}%</b></div>
      <article class="question-card"><span class="question-no">0${state.step + 1}</span><h2>${escapeHtml(question.title)}</h2><p>${escapeHtml(question.hint)}</p><div class="option-grid">${options}</div>
      <div class="nav-row"><button class="text-btn" type="button" data-action="back">← Back</button>${question.multi ? `<button class="next-btn" type="button" data-action="next">${state.answers.extras.length ? "Continue" : "Skip"} →</button>` : ""}</div></article>
    </section>`;
  }

  function renderResult() {
    const result = getResult(state.answers);
    const platform = platforms[result.primary];
    const reasons = result.wants.slice(0, 4).map(want => `<li>You care about <strong>${escapeHtml(want === "everyday" ? "everyday help" : want)}</strong></li>`).join("") + (state.answers.ecosystem && state.answers.ecosystem !== "neither" ? `<li>It works well with your <strong>${escapeHtml(state.answers.ecosystem)}</strong> ecosystem</li>` : "");
    const companion = result.companions.length ? `<section class="companion"><span>Specialist worth adding</span><h2>${escapeHtml(platforms[result.companions[0]].name)}</h2><p>${escapeHtml(platforms[result.companions[0]].summary)}</p></section>` : "";
    const alternatives = result.alternatives.map(key => `<article><span style="background:${platforms[key].color}">${escapeHtml(platforms[key].icon)}</span><h3>${escapeHtml(platforms[key].name)}</h3><p>${escapeHtml(platforms[key].summary)}</p></article>`).join("");
    const less = result.less.length ? `<p class="less"><strong>Less suited to your main goal:</strong> ${result.less.map(key => escapeHtml(platforms[key].name)).join(" and ")}—useful tools, but not the practical first choice for ${escapeHtml(state.answers.task)}.</p>` : "";
    app.innerHTML = `<section class="result-wrap"><div class="result-kicker">Your clearest starting point</div>
      <article class="reveal" style="--accent:${platform.color}"><div class="platform-mark">${escapeHtml(platform.icon)}</div><div><span class="kind">${escapeHtml(platform.kind)} platform</span><h1>${escapeHtml(platform.name)}</h1><p>${escapeHtml(platform.summary)}</p><a class="visit" href="${platform.url}">Visit ${escapeHtml(platform.name)} ↗</a></div></article>
      <div class="result-grid"><article><h3>Why this fits you</h3><ul>${reasons}</ul></article><article><h3>What to know</h3><p>${escapeHtml(platform.paid)}</p><p class="fine">Features and limits change. Check the platform’s current plan page before paying.</p></article></div>
      ${companion}<section class="alternatives"><h2>Good alternatives</h2><div>${alternatives}</div></section>${less}
      <div class="result-actions"><button class="primary" type="button" data-action="restart">Try different answers ↻</button><a href="https://philchoi.com/ai-literacy/">Back to AI Literacy ↗</a></div>
    </section>`;
  }

  function render() {
    if (state.view === "home") renderHome();
    else if (state.view === "result") renderResult();
    else renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectOption(value) {
    const question = questions[state.step];
    if (question.multi) {
      const selected = state.answers.extras;
      state.answers.extras = selected.includes(value) ? selected.filter(item => item !== value) : selected.length < 3 ? [...selected, value] : selected;
      render();
      return;
    }
    state.answers[question.key] = value;
    window.setTimeout(next, 180);
  }

  function next() {
    if (state.step < questions.length - 1) { state.step += 1; state.view = "question"; }
    else state.view = "result";
    render();
  }

  function back() {
    if (state.step === 0) state.view = "home";
    else state.step -= 1;
    render();
  }

  function reset() {
    state.view = "question";
    state.step = 0;
    state.answers = { extras: [] };
    render();
  }

  function syncThemeToggle() {
    const dark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.querySelector("span").textContent = dark ? "☀" : "☾";
    themeToggle.querySelector("b").textContent = dark ? "Light" : "Dark";
  }

  app.addEventListener("click", event => {
    const option = event.target.closest("[data-value]");
    const action = event.target.closest("[data-action]");
    if (option) selectOption(option.dataset.value);
    if (!action) return;
    if (action.dataset.action === "start" || action.dataset.action === "restart") reset();
    if (action.dataset.action === "next") next();
    if (action.dataset.action === "back") back();
  });

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try { localStorage.setItem("ai-chooser-theme", nextTheme); } catch (_) {}
    syncThemeToggle();
  });

  syncThemeToggle();
  render();
  window.AIPlatformChooser = { getResult, platforms: Object.keys(platforms), reset };
})();
