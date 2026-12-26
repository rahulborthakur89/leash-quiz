/* Leash — Playful interactive web MVP controller */

import { PUBLIC_SITE_URL, WAITLIST_ENDPOINT } from "./config.js";
import { DOGS, QUESTIONS } from "./data.js";
import { getDogSvg } from "./dogArt.js";
import { matchDogs } from "./quizEngine.js";
import { buildShareCaption, downloadCanvasPng, renderShareCard } from "./shareCard.js";

const STORAGE_KEY = "leash_mvp_state_v2";
const WAITLIST_KEY = "leash_mvp_waitlist_v1";
const RING_CIRCUMFERENCE = 2 * Math.PI * 100;

const PAW_SVG = `<svg class="paw-bullet" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6.5" cy="9" r="2.3"/><circle cx="12" cy="5.8" r="2.3"/><circle cx="17.5" cy="9" r="2.3"/><path d="M12 11.4c-3.1 0-5.8 2.4-5.8 5.2 0 1.8 1.5 3.1 3.4 3.1 1 0 1.7-.4 2.4-.4s1.4.4 2.4.4c1.9 0 3.4-1.3 3.4-3.1 0-2.8-2.7-5.2-5.8-5.2z"/></svg>`;

const defaultState = () => ({
  view: "landing",
  answers: Array(QUESTIONS.length).fill(null),
  qIndex: 0,
  match: null,
  usedReroll: false,
  showingRunnerUp: false,
  chosenName: null,
  adopted: null,
  activeWalk: null,
  waitlistEmail: null,
  waitlistNotify: false
});

let state = loadState();
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

function trackEvent(path, title = path) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path, title, event: true });
    }
  } catch {
    // Analytics should never break app flow
  }
}

function setDogPopTheme(dog) {
  if (!dog) return;
  document.documentElement.style.setProperty("--pop", dog.popColor || "#e1644b");
  document.documentElement.style.setProperty("--pop-soft", dog.popSoft || "#fce8e3");
}

function getDogById(id) {
  return DOGS.find((d) => d.id === id) || DOGS[0];
}

function getCurrentMatchChoice() {
  if (!state.match) return null;
  return state.showingRunnerUp ? state.match.runnerUp : state.match.primary;
}

function getActiveDisplayName(dog) {
  return state.chosenName || dog.name;
}

/* ---------- Navigation ---------- */

function showView(viewName) {
  state.view = viewName;
  saveState();

  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("is-active", el.id === `view-${viewName}`);
  });

  const navHome = document.getElementById("nav-home");
  const navQuiz = document.getElementById("nav-quiz");
  if (navHome) {
    navHome.hidden = !state.adopted;
    navHome.classList.toggle("is-active", viewName === "home" || viewName === "walk");
    if (state.adopted) navHome.textContent = state.adopted.customName;
  }
  if (navQuiz) {
    navQuiz.classList.toggle("is-active", viewName === "quiz" || viewName === "reveal");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Landing ---------- */

function initLanding() {
  const thumbRow = document.getElementById("showcase-thumbs");
  const rosterGrid = document.getElementById("roster-grid");

  if (thumbRow) {
    thumbRow.innerHTML = DOGS.map(
      (dog, i) => `
      <button type="button" class="thumb-btn ${i === 0 ? "is-selected" : ""}" data-idx="${i}" aria-label="Preview ${dog.name}, ${dog.breed}">
        ${getDogSvg(dog.id, "waiting")}
      </button>`
    ).join("");

    thumbRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".thumb-btn");
      if (!btn) return;
      selectShowcaseDog(Number(btn.dataset.idx));
    });
  }

  if (rosterGrid) {
    rosterGrid.innerHTML = DOGS.map(
      (dog) => `
      <article class="roster-card">
        <div class="roster-dog-wrap">${getDogSvg(dog.id, "waiting")}</div>
        <h3>${dog.name}</h3>
        <span class="roster-breed" style="background:${dog.popSoft}; color:${dog.popColor};">${dog.breed}</span>
        <p class="roster-tagline">${dog.tagline}</p>
      </article>`
    ).join("");
  }

  selectShowcaseDog(0);
  syncLandingResumeBtn();
}

function selectShowcaseDog(idx) {
  const dog = DOGS[idx];
  document.getElementById("hero-dog-stage").innerHTML = getDogSvg(dog.id, "happy");
  document.getElementById("hero-speech-bubble").textContent = `${dog.name}: “${dog.bubbleQuote}”`;
  setDogPopTheme(dog);

  document.querySelectorAll(".thumb-btn").forEach((b, i) => {
    b.classList.toggle("is-selected", i === idx);
  });
}

function syncLandingResumeBtn() {
  const btn = document.getElementById("btn-resume-dog");
  if (!btn) return;
  if (state.adopted) {
    btn.hidden = false;
    btn.textContent = `Check on ${state.adopted.customName}`;
  } else {
    btn.hidden = true;
  }
}

/* ---------- Quiz ---------- */

function startQuiz() {
  state.answers = Array(QUESTIONS.length).fill(null);
  state.qIndex = 0;
  state.usedReroll = false;
  state.showingRunnerUp = false;
  state.chosenName = null;
  renderQuestion();
  showView("quiz");
  trackEvent("event/quiz-started", "Quiz started");
}

function renderQuestion() {
  const q = QUESTIONS[state.qIndex];
  if (!q) return;

  const total = QUESTIONS.length;
  document.getElementById("quiz-step-label").textContent = `Question ${state.qIndex + 1} of ${total}`;
  document.getElementById("quiz-progress-fill").style.width = `${((state.qIndex + 1) / total) * 100}%`;
  document.getElementById("quiz-question").textContent = q.prompt;
  document.getElementById("quiz-hint").textContent = q.hint;
  document.getElementById("btn-quiz-back").style.visibility = state.qIndex === 0 ? "hidden" : "visible";

  const selected = state.answers[state.qIndex];
  document.getElementById("options-list").innerHTML = q.options
    .map((opt, idx) => {
      const isSelected = selected && selected.label === opt.label;
      return `
      <button type="button" class="option-btn ${isSelected ? "is-selected" : ""}" data-opt="${idx}">
        <span class="option-key">${idx + 1}</span>
        <span class="option-text">
          <span class="option-label">${opt.label}</span>
          <span class="option-sub">${opt.sub}</span>
        </span>
      </button>`;
    })
    .join("");
}

function selectOption(optIndex) {
  const q = QUESTIONS[state.qIndex];
  if (!q || !q.options[optIndex]) return;

  state.answers[state.qIndex] = q.options[optIndex];
  saveState();

  const card = document.getElementById("quiz-card");
  document.querySelectorAll(".option-btn").forEach((b, i) => {
    b.classList.toggle("is-selected", i === optIndex);
  });

  setTimeout(() => {
    if (state.qIndex < QUESTIONS.length - 1) {
      card.classList.add("is-transitioning");
      setTimeout(() => {
        state.qIndex += 1;
        renderQuestion();
        card.classList.remove("is-transitioning");
      }, 160);
    } else {
      runMatchingSequence();
    }
  }, 140);
}

function runMatchingSequence() {
  showView("matching");
  const statusEl = document.getElementById("matching-status");
  statusEl.textContent = "Comparing mornings, pace, and tolerance for sass…";
  setTimeout(() => (statusEl.textContent = "Checking who actually wants your routine…"), 380);
  setTimeout(() => (statusEl.textContent = "Found your match by the front door!"), 800);
  setTimeout(() => {
    state.match = matchDogs(state.answers);
    state.showingRunnerUp = false;
    state.usedReroll = false;
    state.chosenName = state.match.primary.dog.name;
    saveState();
    renderReveal();
    showView("reveal");
    trackEvent("event/quiz-completed", "Quiz completed");
    trackEvent(`event/match/${state.match.primary.dog.id}`, `Matched ${state.match.primary.dog.name}`);
  }, 1180);
}

/* ---------- Match Reveal ---------- */

function renderReveal() {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const { dog, matchPct, plan, fitLines } = choice;
  const name = getActiveDisplayName(dog);
  setDogPopTheme(dog);

  document.getElementById("reveal-match-badge").textContent = `${matchPct}% match`;
  document.getElementById("reveal-dog-hero").innerHTML = getDogSvg(dog.id, "waiting");
  document.getElementById("reveal-name").textContent = `${name} (${dog.breed})`;
  document.getElementById("reveal-tagline").textContent = `“${dog.tagline}”`;

  document.getElementById("reveal-trait-chips").innerHTML = (dog.traitChips || [])
    .map((chip) => `<span class="trait-chip">${chip}</span>`)
    .join("");

  document.getElementById("reveal-story-title").textContent = `${name}’s story`;
  document.getElementById("reveal-backstory").textContent = dog.backstory.replaceAll(dog.name, name);
  document.getElementById("reveal-daily-needs").textContent =
    `Daily needs: ${dog.walkVibe} About ${plan.morningMin} min AM (${plan.morningSteps.toLocaleString()} steps) + ${plan.eveningMin} min PM (${plan.eveningSteps.toLocaleString()} steps).`;

  document.getElementById("reveal-fit-list").innerHTML = fitLines
    .map((line) => `<li>${PAW_SVG}<span>${line}</span></li>`)
    .join("");

  // Shelter name chips
  const labelEl = document.getElementById("name-picker-label");
  if (labelEl) labelEl.textContent = `The shelter calls ${dog.pronounObj || "him"}…`;
  const nameOptions = dog.altNames || [dog.name];
  document.getElementById("name-chips").innerHTML = nameOptions
    .map(
      (n) => `<button type="button" class="name-chip ${n === name ? "is-selected" : ""}" data-pick-name="${n}">${n}</button>`
    )
    .join("");

  document.getElementById("btn-adopt-cta").textContent = `Adopt ${name}`;

  const rerollBtn = document.getElementById("btn-reroll");
  const rerollNote = document.getElementById("reroll-note");
  if (state.usedReroll) {
    rerollBtn.hidden = true;
    rerollNote.hidden = false;
    rerollNote.textContent = "Shelter staff noticed you glanced at the next kennel — runner-up!";
  } else {
    rerollBtn.hidden = false;
    rerollNote.hidden = true;
  }

  // Waitlist
  const formWrap = document.getElementById("waitlist-form-wrap");
  const doneWrap = document.getElementById("waitlist-done");
  if (state.waitlistEmail) {
    formWrap.hidden = true;
    doneWrap.hidden = false;
    doneWrap.textContent = state.waitlistNotify
      ? `You’re on the list (${state.waitlistEmail})! We’ll email you once when the iOS & Android app officially launches — ${name} will be waiting.`
      : `Thanks for joining (${state.waitlistEmail})! We saved your ${name} match and won’t send launch emails.`;
  } else {
    formWrap.hidden = false;
    doneWrap.hidden = true;
  }

  // Share card canvas
  const canvas = document.getElementById("share-card-canvas");
  renderShareCard(canvas, choice, name);
}

/* ---------- Adopt Flow ---------- */

function openAdopt() {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const { dog } = choice;
  const name = getActiveDisplayName(dog);
  setDogPopTheme(dog);

  document.getElementById("adopt-dog-wrap").innerHTML = getDogSvg(dog.id, "waiting");
  document.getElementById("adopt-bubble").textContent = dog.bubbleQuote;
  document.getElementById("adopt-name-input").value = name;
  document.getElementById("adopt-am-time").value = dog.traits.morning <= 2 ? "08:30" : "08:00";
  document.getElementById("adopt-pm-time").value = "17:30";
  updateAdoptPledge();
  showView("adopt");
}

function updateAdoptPledge() {
  const val = document.getElementById("adopt-name-input").value.trim() || "your dog";
  document.getElementById("adopt-pledge").textContent =
    `“I agree to step outside twice a day with ${val}, keep missed days gentle, and never blame a dog for a slow Tuesday.”`;
}

function confirmAdoption(e) {
  e.preventDefault();
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const { dog, plan } = choice;

  const customName = document.getElementById("adopt-name-input").value.trim() || dog.name;
  const morningTime = document.getElementById("adopt-am-time").value || "08:00";
  const eveningTime = document.getElementById("adopt-pm-time").value || "17:30";

  state.adopted = {
    dogId: dog.id,
    customName,
    morningTime,
    eveningTime,
    plan,
    streak: 0,
    bond: 12,
    walksDone: { am: false, pm: false },
    missedDays: 0,
    mood: "waiting",
    lastLine: dog.waitingLine.replaceAll(dog.name, customName)
  };
  saveState();
  syncLandingResumeBtn();
  renderHome();
  showView("home");
  showToast(`${customName} is waiting by the door!`);
  trackEvent("event/dog-adopted", `Adopted ${dog.id}`);
}

/* ---------- Home View ---------- */

function formatTime12(timeStr) {
  const [hStr, mStr] = (timeStr || "08:00").split(":");
  const h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${ampm}`;
}

function renderHome() {
  if (!state.adopted) return;
  const dog = getDogById(state.adopted.dogId);
  const { customName, morningTime, eveningTime, plan, streak, bond, walksDone, missedDays, mood, lastLine } = state.adopted;
  setDogPopTheme(dog);

  const dogCard = document.getElementById("home-dog-card");
  dogCard.classList.toggle("is-sleepy", missedDays > 0);

  const visualMood = missedDays > 0 ? "sleepy" : mood === "happy" ? "happy" : "waiting";
  document.getElementById("home-dog-wrap").innerHTML = getDogSvg(dog.id, visualMood);
  document.getElementById("home-dog-name").textContent = customName;

  const pill = document.getElementById("home-mood-pill");
  if (missedDays >= 2) pill.textContent = "Missed 2 days · hopeful";
  else if (missedDays === 1) pill.textContent = "Missed yesterday · sleepy";
  else if (walksDone.am && walksDone.pm) pill.textContent = "Both walks done · content";
  else if (mood === "happy") pill.textContent = "Just back from a walk";
  else pill.textContent = "Waiting by the door";

  document.getElementById("home-speech").textContent = lastLine || dog.waitingLine;
  document.getElementById("home-streak").textContent = `${streak} day${streak === 1 ? "" : "s"}`;
  document.getElementById("home-daily-goal").textContent = `${plan.dailyMinutes} min`;
  document.getElementById("home-bond-pct").textContent = `${bond}%`;
  document.getElementById("home-bond-fill").style.width = `${bond}%`;

  const slots = [
    { id: "am", title: "Morning walk", time: formatTime12(morningTime), min: plan.morningMin, steps: plan.morningSteps, done: walksDone.am },
    { id: "pm", title: "Evening walk", time: formatTime12(eveningTime), min: plan.eveningMin, steps: plan.eveningSteps, done: walksDone.pm }
  ];

  document.getElementById("home-walk-slots").innerHTML = slots
    .map(
      (s) => `
      <div class="walk-slot ${s.done ? "is-done" : ""}">
        <div>
          <div class="walk-slot-time">${s.time}</div>
          <div class="walk-slot-title">${s.title}</div>
          <div class="walk-slot-meta">${s.min} min · ~${s.steps.toLocaleString()} steps</div>
        </div>
        ${
          s.done
            ? `<span class="mood-pill" style="margin:0;">Done!</span>`
            : `<button type="button" class="btn btn-primary btn-sm" data-start-walk="${s.id}">Start walk</button>`
        }
      </div>`
    )
    .join("");

  document.getElementById("home-milestone-hint").textContent = `Day 7 unlock: ${dog.milestones.day7}.`;
  document.getElementById("nudge-preview-slot").innerHTML = "";

  const shareTitle = document.getElementById("home-share-title");
  const shareSub = document.getElementById("home-share-sub");
  const shareBtn = document.getElementById("btn-home-to-share");
  if (shareTitle && shareSub && shareBtn) {
    if (state.waitlistEmail) {
      shareTitle.textContent = `Share ${customName} on X`;
      shareSub.textContent = `You’re on the beta list! Download ${customName}’s match card to post on your timeline.`;
      shareBtn.textContent = "Open share card";
    } else {
      shareTitle.textContent = `Share ${customName} or join the beta`;
      shareSub.textContent = `Drop your match card on X or leave your email for the real iOS & Android app.`;
      shareBtn.textContent = "Open share card & beta list";
    }
  }
}

function simulateMissedDay(days) {
  if (!state.adopted) return;
  const dog = getDogById(state.adopted.dogId);
  state.adopted.missedDays = days;
  state.adopted.mood = "sleepy";
  const line = days === 1 ? dog.missed.day1 : dog.missed.day2;
  state.adopted.lastLine = line.replaceAll(dog.name, state.adopted.customName);
  state.adopted.walksDone = { am: false, pm: false };
  saveState();
  renderHome();
  showToast(days === 1 ? "Gentle disappointment — never sick or dead." : "Still waiting for one tiny block.");
}

function previewNotification() {
  if (!state.adopted) return;
  const dog = getDogById(state.adopted.dogId);
  const slot = state.adopted.walksDone.am ? "evening" : "morning";
  const text = dog.nudges[slot].replaceAll(dog.name, state.adopted.customName);

  document.getElementById("nudge-preview-slot").innerHTML = `
    <div class="nudge-preview" role="status">
      <div class="nudge-icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="9" r="2.2"/><circle cx="12" cy="6.2" r="2.2"/><circle cx="17" cy="9" r="2.2"/><path d="M12 11.4c-3 0-5.6 2.4-5.6 5.1 0 1.8 1.5 3 3.3 3 .9 0 1.6-.4 2.3-.4s1.4.4 2.3.4c1.8 0 3.3-1.2 3.3-3 0-2.7-2.6-5.1-5.6-5.1z"/></svg>
      </div>
      <div class="nudge-body">
        <div class="nudge-head"><strong>LEASH</strong><span>now</span></div>
        <div>${text}</div>
      </div>
    </div>`;
}

/* ---------- Active Walk ---------- */

function startWalk(slot) {
  if (!state.adopted) return;
  const dog = getDogById(state.adopted.dogId);
  const plan = state.adopted.plan;
  const targetSteps = slot === "am" ? plan.morningSteps : plan.eveningSteps;
  const targetMin = slot === "am" ? plan.morningMin : plan.eveningMin;

  state.activeWalk = {
    slot,
    targetSteps,
    steps: 0,
    targetMin,
    sniffIndex: 0,
    sniffs: [`Stepped outside with ${state.adopted.customName}. ${dog.walkVibe}`]
  };
  saveState();
  renderWalk();
  showView("walk");
}

function renderWalk() {
  if (!state.adopted || !state.activeWalk) return;
  const dog = getDogById(state.adopted.dogId);
  const { slot, targetSteps, steps, targetMin, sniffs } = state.activeWalk;
  const pct = Math.min(1, steps / Math.max(1, targetSteps));
  const estMin = Math.round(pct * targetMin);

  document.getElementById("walk-title").textContent = `${slot === "am" ? "Morning" : "Evening"} walk with ${state.adopted.customName}`;
  document.getElementById("walk-dog-wrap").innerHTML = getDogSvg(dog.id, "happy");
  document.getElementById("walk-steps").textContent = `${steps.toLocaleString()} / ${targetSteps.toLocaleString()}`;
  document.getElementById("walk-time").textContent = `${estMin} / ${targetMin} min`;
  document.getElementById("walk-pct").textContent = `${Math.round(pct * 100)}%`;

  const ring = document.getElementById("walk-ring-progress");
  ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - pct)}`;

  document.getElementById("sniff-log-list").innerHTML = sniffs
    .slice()
    .reverse()
    .map((entry) => `<div class="sniff-entry">${entry}</div>`)
    .join("");
}

function triggerNextSniff() {
  if (!state.adopted || !state.activeWalk) return;
  const dog = getDogById(state.adopted.dogId);
  const idx = state.activeWalk.sniffIndex % dog.sniffStops.length;
  const msg = dog.sniffStops[idx].replaceAll(dog.name, state.adopted.customName);
  state.activeWalk.sniffs.push(msg);
  state.activeWalk.sniffIndex += 1;
  saveState();
  renderWalk();
}

function addWalkSteps(delta) {
  if (!state.adopted || !state.activeWalk) return;
  state.activeWalk.steps = Math.min(state.activeWalk.targetSteps, state.activeWalk.steps + delta);
  if (state.activeWalk.sniffs.length < 4 && Math.random() > 0.25) triggerNextSniff();
  else {
    saveState();
    renderWalk();
  }
  if (state.activeWalk.steps >= state.activeWalk.targetSteps) setTimeout(finishWalk, 360);
}

function finishWalk() {
  if (!state.adopted || !state.activeWalk) return;
  const dog = getDogById(state.adopted.dogId);
  const slot = state.activeWalk.slot;

  const wasBothDone = state.adopted.walksDone.am && state.adopted.walksDone.pm;
  state.adopted.walksDone[slot] = true;
  state.adopted.missedDays = 0;
  state.adopted.mood = "happy";
  state.adopted.bond = Math.min(100, state.adopted.bond + 12);
  state.adopted.lastLine = dog.happyLine.replaceAll(dog.name, state.adopted.customName);

  if (!wasBothDone && (state.adopted.streak === 0 || (state.adopted.walksDone.am && state.adopted.walksDone.pm))) {
    state.adopted.streak += 1;
  }

  state.activeWalk = null;
  saveState();
  renderHome();
  showView("home");
  showToast(`Walk logged! ${state.adopted.customName}’s bond grew +12%.`);
  trackEvent("event/walk-completed", "Demo walk completed");
}

/* ---------- Events ---------- */

function bindEvents() {
  document.getElementById("brand-btn").addEventListener("click", () => showView("landing"));
  document.getElementById("nav-quiz").addEventListener("click", startQuiz);
  document.getElementById("nav-home").addEventListener("click", () => {
    renderHome();
    showView("home");
  });

  document.getElementById("btn-start-quiz").addEventListener("click", startQuiz);
  document.getElementById("btn-start-quiz-bottom").addEventListener("click", startQuiz);
  document.getElementById("btn-resume-dog").addEventListener("click", () => {
    renderHome();
    showView("home");
  });

  document.getElementById("options-list").addEventListener("click", (e) => {
    const btn = e.target.closest(".option-btn");
    if (!btn) return;
    selectOption(Number(btn.dataset.opt));
  });

  document.getElementById("btn-quiz-back").addEventListener("click", () => {
    if (state.qIndex > 0) {
      state.qIndex -= 1;
      renderQuestion();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (state.view !== "quiz") return;
    const num = Number(e.key);
    if (num >= 1 && num <= 5) {
      const q = QUESTIONS[state.qIndex];
      if (q && q.options[num - 1]) selectOption(num - 1);
    }
  });

  // Shelter name chips on reveal
  document.getElementById("name-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-pick-name]");
    if (!chip) return;
    state.chosenName = chip.dataset.pickName;
    saveState();
    renderReveal();
  });

  document.getElementById("btn-reroll").addEventListener("click", () => {
    if (!state.match || state.usedReroll) return;
    state.usedReroll = true;
    state.showingRunnerUp = true;
    state.chosenName = state.match.runnerUp.dog.name;
    saveState();
    renderReveal();
    showToast("Meet your runner-up match!");
    trackEvent("event/reroll-used", "Reroll used");
  });

  document.getElementById("btn-scroll-share").addEventListener("click", () => {
    document.getElementById("share-section").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("btn-retake").addEventListener("click", startQuiz);
  document.getElementById("btn-adopt-cta").addEventListener("click", openAdopt);

  // Share buttons
  document.getElementById("btn-download-card").addEventListener("click", () => {
    const choice = getCurrentMatchChoice();
    if (!choice) return;
    downloadCanvasPng(document.getElementById("share-card-canvas"), `leash-match-${choice.dog.id}.png`);
    trackEvent("event/card-downloaded", `Card downloaded (${choice.dog.id})`);
    showToast("Share card downloaded (1200×675 PNG)!");
  });

  document.getElementById("btn-copy-caption").addEventListener("click", async () => {
    const choice = getCurrentMatchChoice();
    if (!choice) return;
    const url = PUBLIC_SITE_URL || (window.location.protocol.startsWith("http") ? window.location.origin : "");
    try {
      await navigator.clipboard.writeText(buildShareCaption(choice, getActiveDisplayName(choice.dog), url));
      showToast("Share text copied!");
    } catch {
      showToast("Select and copy manually.");
    }
  });

  document.getElementById("btn-post-x").addEventListener("click", () => {
    const choice = getCurrentMatchChoice();
    if (!choice) return;
    const url = PUBLIC_SITE_URL || (window.location.protocol.startsWith("http") ? window.location.origin : "");
    const text = buildShareCaption(choice, getActiveDisplayName(choice.dog), url);
    trackEvent("event/post-x-clicked", `Post on X (${choice.dog.id})`);
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });

  // Waitlist (uses Formspree POST when WAITLIST_ENDPOINT is set in js/config.js)
  const waitlistNote = document.querySelector("#waitlist-form-wrap .tiny-note");
  if (waitlistNote && WAITLIST_ENDPOINT) {
    waitlistNote.textContent = "Privacy-first: your step data stays on your phone. Zero ads, zero spam.";
  }

  const homeToShareBtn = document.getElementById("btn-home-to-share");
  if (homeToShareBtn) {
    homeToShareBtn.addEventListener("click", () => {
      if (!state.match) return;
      renderReveal();
      showView("reveal");
      setTimeout(() => {
        document.getElementById("share-section")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    });
  }

  document.getElementById("waitlist-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const submitBtn = form.querySelector('button[type="submit"]');
    const email = document.getElementById("waitlist-email").value.trim();
    const notifyOnLaunch = Boolean(document.getElementById("waitlist-notify")?.checked);
    if (!email || !email.includes("@")) {
      showToast("Please enter a valid email.");
      return;
    }

    const choice = getCurrentMatchChoice();
    const payload = {
      email,
      notifyOnLaunch,
      dog: choice?.dog?.id || null,
      chosenName: choice ? getActiveDisplayName(choice.dog) : null,
      source: "leash-quiz-stage-a",
      submittedAt: new Date().toISOString()
    };

    if (WAITLIST_ENDPOINT) {
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving…";
      try {
        const res = await fetch(WAITLIST_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("Request failed");
      } catch {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
        showToast("Couldn’t reach waitlist — please try again.");
        return;
      }
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }

    state.waitlistEmail = email;
    state.waitlistNotify = notifyOnLaunch;
    saveState();
    try {
      const list = JSON.parse(localStorage.getItem(WAITLIST_KEY) || "[]");
      list.push(payload);
      localStorage.setItem(WAITLIST_KEY, JSON.stringify(list));
    } catch {
      // Ignore
    }
    renderReveal();
    trackEvent("event/waitlist-submitted", notifyOnLaunch ? "Waitlist signup (launch opt-in)" : "Waitlist signup (no launch email)");
    showToast(WAITLIST_ENDPOINT ? "You’re on the beta list!" : "Saved locally (preview mode)!");
  });

  // Adopt
  document.getElementById("adopt-name-input").addEventListener("input", updateAdoptPledge);
  document.getElementById("adopt-form").addEventListener("submit", confirmAdoption);
  document.getElementById("btn-adopt-back").addEventListener("click", () => showView("reveal"));

  // Home
  document.getElementById("home-walk-slots").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-start-walk]");
    if (!btn) return;
    startWalk(btn.dataset.startWalk);
  });
  document.getElementById("btn-sim-nudge").addEventListener("click", previewNotification);
  document.getElementById("btn-sim-miss-1").addEventListener("click", () => simulateMissedDay(1));
  document.getElementById("btn-sim-miss-2").addEventListener("click", () => simulateMissedDay(2));
  document.getElementById("btn-reset-day").addEventListener("click", () => {
    if (!state.adopted) return;
    const dog = getDogById(state.adopted.dogId);
    state.adopted.missedDays = 0;
    state.adopted.mood = "waiting";
    state.adopted.walksDone = { am: false, pm: false };
    state.adopted.lastLine = dog.waitingLine.replaceAll(dog.name, state.adopted.customName);
    saveState();
    renderHome();
    showToast("New day started!");
  });
  document.getElementById("btn-new-dog").addEventListener("click", () => {
    if (!confirm("Release your current dog and retake the quiz?")) return;
    state = defaultState();
    saveState();
    syncLandingResumeBtn();
    startQuiz();
  });

  // Active walk
  document.getElementById("btn-demo-500").addEventListener("click", () => addWalkSteps(500));
  document.getElementById("btn-demo-sniff").addEventListener("click", triggerNextSniff);
  document.getElementById("btn-demo-finish").addEventListener("click", finishWalk);
  document.getElementById("btn-walk-cancel").addEventListener("click", () => {
    state.activeWalk = null;
    saveState();
    renderHome();
    showView("home");
  });
}

function boot() {
  initLanding();
  bindEvents();

  if (state.view === "reveal" && state.match) {
    renderReveal();
    showView("reveal");
  } else if (state.view === "home" && state.adopted) {
    renderHome();
    showView("home");
  } else if (state.view === "walk" && state.adopted && state.activeWalk) {
    renderWalk();
    showView("walk");
  } else {
    showView("landing");
  }
}

boot();
