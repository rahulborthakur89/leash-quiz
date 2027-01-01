/* Leash — Lightweight i18n manager (EN / FR / ES / ZH)
   Auto-detects from navigator.language on first visit, persists choice in localStorage. */

import { BASELINE_PLANS, DOGS, QUESTIONS, REASON_COPY, TRAITS } from "../data.js";
import esPack from "./es.js?v=13";
import frPack from "./fr.js?v=13";
import zhPack from "./zh.js?v=13";

const LANG_KEY = "leash_lang_v1";
export const SUPPORTED_LANGS = ["en", "fr", "es", "zh"];

const PACKS = { fr: frPack, es: esPack, zh: zhPack };

export const EN_UI = {
  navTakeQuiz: "Take quiz",
  heroBrandLine: "Leash — the virtual dog that gets you walking",
  heroTitleBefore: "Which dog would ",
  heroTitleAccent: "adopt you?",
  heroSub: "7 quick questions · 45 sec · Free",
  btnResumeDog: "Check on {name}",
  howHeading: "Why it feels like a dog, not a step counter",
  how1Title: "Matched with a tiny stretch",
  how1Body: "Your vibe picks the dog. Your real weekday habits set a gentle +10–20% walk nudge you’ll actually keep.",
  how2Title: "Two walks, not step math",
  how2Body: "A pup waiting by the door at 8:00 a.m. hits way harder than “3,412 steps remaining.” Sniff stops included.",
  how3Title: "Naps, never guilt",
  how3Body: "Miss a day and he sighs on the couch or curls into a bagel. He just naps until you’re ready to go again.",
  rosterHeading: "Meet the 6 dogs waiting for a human",
  btnBottomCta: "Which dog would adopt you?",
  faqHeading: "Quick answers",
  faq1Q: "Is this a real dog shelter?",
  faq1A: "No — Leash is a virtual walking companion inspired by real dog habits, made for people who can’t have a real dog right now.",
  faq2Q: "iPhone or Android?",
  faq2A: "Both are planned. This web preview lets you meet your dog and try a demo walk before the phone app connects your real steps.",
  faq3Q: "Is the quiz free?",
  faq3A: "Yes — free, no account needed. Join the waitlist at the end of the quiz for early beta access when the app launches.",
  quizStep: "Question {n} of {total}",
  quizTipKey: "Tip: press keys 1–5",
  quizTipNoSignup: "No sign-up needed",
  matchingTitle: "Checking the shelter notes…",
  matching1: "Comparing mornings, pace, and tolerance for sass…",
  matching2: "Checking who actually wants your routine…",
  matching3: "Found your match by the front door!",
  matchBadge: "{pct}% match",
  rerollNote: "Shelter staff noticed you glanced at the next kennel — runner-up!",
  storyTitle: "{name}’s story",
  dailyStretchLine: "{from} → {to} steps with {name} (+{pct}%)",
  dailyNeedsPrefix: "Daily needs:",
  dailyNeedsDetail: "{vibe} About {am} min AM ({amSteps} steps) + {pm} min PM ({pmSteps} steps).",
  whyTitle: "Why you two fit",
  shelterCallsHim: "The shelter calls him…",
  shelterCallsHer: "The shelter calls her…",
  btnAdopt: "Adopt {name}",
  btnReroll: "Hmm, see another match (1 re-roll)",
  linkShareCard: "See my shareable result card",
  btnRetake: "Retake the quiz",
  shareTitle: "Share your match anywhere",
  shareSub: "Send your dog card to iMessage, WhatsApp, Instagram, Facebook, Threads, X — or save the PNG.",
  btnShareCard: "Share card",
  btnDownloadPng: "Download PNG",
  btnCopyText: "Copy text",
  btnCopyReply: "Copy my match",
  btnCopyReplyShort: "Copy my match",
  btnCopyLink: "Copy link",
  btnCopied: "Copied ✓",
  replyFallbackLabel: "Clipboard blocked here — tap & copy your match:",
  btnPostX: "Post on X",
  stage2Eyebrow: "Coming next · iOS & Android",
  stage2Heading: "Coming in the phone app",
  stage2Sub: "This web preview lets you meet your dog and try a demo walk. The real phone app brings them to life automatically:",
  stage2Item1Title: "Automatic real steps",
  stage2Item1Body: "Connects to Apple Health & Health Connect. No manual buttons, no leaving the app open.",
  stage2Item2Title: "Morning & evening reminders",
  stage2Item2Body: "Gentle leash nudges right at your chosen walk times.",
  stage2Item3Title: "A bond that grows",
  stage2Item3Body: "Streaks, milestones, and new sniff-stop stories as you show up.",
  stage2Item4Title: "Private & cozy by default",
  stage2Item4Body: "Your step data stays on your phone. No ads, and missed days just mean extra naps.",
  stage2Cta: "Meet your dog & join early beta",
  waitlistTitle: "Get the real phone app",
  waitlistSub: "Want your real daily steps to count? Leave your email for early iOS & Android beta access.",
  waitlistPlaceholder: "you@example.com",
  waitlistCheck: "Yes, notify me by email when the iOS & Android app officially launches.",
  waitlistBtn: "Join the beta waitlist",
  waitlistPrivacy: "Privacy-first: your step data stays on your phone. No ads, no spam.",
  waitlistSaving: "Saving…",
  waitlistDoneYes: "You’re on the list ({email})! We’ll email you once when the iOS & Android app officially launches — {name} will be waiting.",
  waitlistDoneNo: "Thanks for joining ({email})! We saved your {name} match and won’t send launch emails.",
  adoptHeading: "Make it official.",
  adoptSub: "A name, two walk times, and a promise. That’s the whole deal.",
  adoptNameLabel: "Your dog’s name",
  adoptAmLabel: "Morning walk",
  adoptPmLabel: "Evening walk",
  adoptPledge: "“I agree to step outside twice a day with {name}, keep missed days gentle, and never blame a dog for a slow Tuesday.”",
  adoptSubmit: "Sign & bring home",
  moodWait: "Waiting by the door",
  moodHappy: "Just back from a walk",
  moodDone: "Both walks done · content",
  moodMiss1: "Missed yesterday · sleepy",
  moodMiss2: "Missed 2 days · hopeful",
  statStreak: "Streak",
  statStreakUnit: "{n} day",
  statStreakUnits: "{n} days",
  statGoal: "Daily goal",
  statMin: "{n} min",
  bondLabel: "Bond meter",
  milestonePrefix: "Day 7 unlock:",
  todayWalksTitle: "Today’s two walks",
  todayWalksSub: "Start a walk to try sniff stops and the step progress ring.",
  walkAm: "Morning walk",
  walkPm: "Evening walk",
  walkMeta: "{min} min · ~{steps} steps",
  walkDone: "Done!",
  btnStartWalk: "Start walk",
  toneTitle: "See what happens on a busy day",
  toneSub: "Try a walk reminder or see how your dog naps when life gets busy.",
  btnSimNudge: "Preview nudge",
  btnSimMiss1: "Miss 1 day",
  btnSimMiss2: "Miss 2+ days",
  btnResetDay: "Reset day",
  nudgeNow: "now",
  homeShareTitleWait: "Want {name} on your real phone?",
  homeShareSubWait: "This web preview is just a taste. The iOS & Android app turns your real steps into daily walks:",
  homeShareBtnWait: "Open share card",
  homeShareTitleDone: "Share {name} anywhere",
  homeShareSubDone: "You’re on the beta list! Save or share {name}’s card with friends on any app.",
  homeShareBtnDone: "Open share card",
  btnNewDog: "Match with a different dog",
  walkPreviewBadge: "Walk preview",
  walkTitleAm: "Morning walk with {name}",
  walkTitlePm: "Evening walk with {name}",
  walkLabelSteps: "Steps",
  walkLabelTime: "Elapsed",
  walkLabelDone: "Complete",
  sniffLogTitle: "Route & sniff stops",
  walkStartLine: "Stepped outside with {name}. {vibe}",
  walkDemoLabel: "Web preview controls",
  btnDemo500: "+500 steps",
  btnDemoSniff: "Sniff stop",
  btnDemoFinish: "Finish walk",
  footer: "Leash · No account needed · No ads · Built in public by Rahul.",
  toastReroll: "Meet your runner-up match!",
  toastDownload: "Share card downloaded (1200×675 PNG)!",
  toastCopied: "Match copied — paste it anywhere!",
  toastCopyFail: "Clipboard blocked — copy your match from the box below.",
  toastLinkCopied: "Quiz link copied — share it in any app!",
  toastShareDone: "Shared! Thanks for spreading Leash.",
  toastShareFallback: "Card saved & text copied — paste it in your favorite app!",
  toastInvalidEmail: "Please enter a valid email.",
  toastWaitlistErr: "Couldn’t reach waitlist — please try again.",
  toastWaitlistOk: "You’re on the beta list!",
  toastWaitlistLocal: "Saved locally (preview mode)!",
  toastAdopted: "{name} is waiting by the door!",
  toastMiss1: "Just a big nap — still ready for tomorrow.",
  toastMiss2: "Still waiting for one tiny block.",
  toastResetDay: "New day started!",
  toastWalkDone: "Walk logged! {name}’s bond grew +12%.",
  toastDogSafe: "{name} stays safe while you try the quiz.",
  toastScheduleUpdated: "Updated {name}’s walk schedule!",
  replaceTitle: "Replace {oldName} with {newName}?",
  replaceBody: "Leash keeps one dog at a time. Switching resets {oldName}’s local progress ({streak}, {bond}% bond).",
  replaceBodyWaitlist: "Leash keeps one dog at a time. Switching resets {oldName}’s local progress ({streak}, {bond}% bond). Your waitlist signup stays saved.",
  btnKeepDog: "Keep {oldName}",
  btnSwitchDog: "Switch to {newName}",
  rerollHint: "Not sure? 1 runner-up swap below · or retake anytime ↓",
  tomorrowEyebrow: "Tomorrow’s gentle goal",
  tomorrowTitle: "10 minutes with {name}, {anchor}",
  tomorrowSub: "{date} · {time} · Saved only in your calendar — never on your share card.",
  tomorrowBtnIcs: "Add tomorrow’s walk (.ics)",
  tomorrowIcsNote: "No account, no push permissions — opens right in Apple/Google Calendar.",
  tomorrowAnchorEarly: "after coffee",
  tomorrowAnchorRushed: "before your first meeting",
  tomorrowAnchorSnooze: "after your last snooze",
  tomorrowAnchorChaotic: "whenever the morning breaks — {name}’ll be napping until then",
  icsSummary: "10-min walk with {name} 🐾",
  icsDescription: "First gentle walk with {name} ({anchor}). Naps, never guilt — even 10 minutes counts.\n\nReopen Leash: {url}",
  toastIcsOk: "Calendar invite ready — see you tomorrow with {name}!",
  toastIcsFallback: "In-app browser blocked the file — open in Safari/Chrome or copy the details below.",
  icsFallbackLabel: "Calendar download blocked here — copy tomorrow’s walk note:",
  stage2AgingLine: "Grows old with you. Silver muzzle, shared memories, no goodbyes.",
  honoraryTitle: "Fair. Pick an honorary dog:",
  honorarySub: "All the walks, naps, and quirks — no barking required.",
  honoraryOr: "or type any animal",
  honoraryPlaceholder: "e.g. flamingo, cat…",
  honoraryGoBtn: "Match →",
  honoraryBadge: "Honorary dog · {pct}%",
  honoraryDisguiseBadge: "Temp disguise · {pct}%",
  honoraryFit1: "You admitted dogs aren’t your thing — we respected that (mostly).",
  honoraryFit2: "Matched to your actual morning energy and walking baseline.",
  honoraryTryAnother: "Try another animal",
  honoraryBackAria: "Back to question 7",
  honoraryShareBadge: "HONORARY · {pct}%",
  honoraryShareDisguiseBadge: "DISGUISE · {pct}%",
  shareCard: {
    eyebrow: "WHICH DOG WOULD ADOPT YOU?",
    matchBadge: "{pct}% MATCH",
    whyTitle: "Why you two fit",
    dailyLabel: "Daily deal: {am} min AM  +  {pm} min PM  (~{steps} steps)",
    footerTag: "Find your walking buddy →",
    captionTail: "Which dog would adopt you?",
    captionMatch: "Match: {name} ({breed}) — {pct}%",
    captionDeal: "My daily deal: {am}m morning + {pm}m evening walk.",
    replyTemplate: "I got {name} ({breed}, {pct}% match) — {am}m AM + {pm}m PM walks 🐾",
  },
  fit: {
    energyLow: "You both treat speed as optional — showing up beats sprinting.",
    energyHigh: "You like moving with real momentum once you actually step outside.",
    morningLow: "Neither of you trusts alarms before 8. You meet the day gently.",
    morningHigh: "You're both quietly out the door while the block is still waking up.",
    routineHigh: "Same door, same window, calm habit — predictability is your superpower.",
    routineLow: "You don't need rigid military schedules, just one reliable anchor.",
    socialHigh: "You stop to actually notice the neighborhood. He investigates every corner.",
    socialLow: "Headphones in, loop done, no forced small talk required.",
    sassHigh: "Bubbly pep talks bounce right off you — you respond to a dog with opinions.",
    sassLow: "Kindness beats lectures. You show up best for gentle loyalty.",
  },
};

function interpolate(str, vars = {}) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

let currentLang = "en";
let autoDetectedToast = null;

export function detectInitialLang() {
  try {
    const paramLang = new URLSearchParams(window.location.search).get("lang");
    if (paramLang) {
      const code = paramLang.toLowerCase();
      if (SUPPORTED_LANGS.includes(code)) {
        currentLang = code;
        try {
          localStorage.setItem(LANG_KEY, currentLang);
        } catch {
          // Ignore storage issues
        }
        return { lang: currentLang, autoDetected: false };
      }
    }
  } catch {
    // Ignore URL parsing issues
  }

  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      currentLang = saved;
      return { lang: currentLang, autoDetected: false };
    }
  } catch {
    // Ignore storage issues
  }

  const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
  for (const raw of prefs) {
    const code = String(raw || "").toLowerCase();
    if (code.startsWith("fr")) {
      currentLang = "fr";
      autoDetectedToast = PACKS.fr.detectedToast;
      return { lang: "fr", autoDetected: true };
    }
    if (code.startsWith("es")) {
      currentLang = "es";
      autoDetectedToast = PACKS.es.detectedToast;
      return { lang: "es", autoDetected: true };
    }
    if (code.startsWith("zh")) {
      currentLang = "zh";
      autoDetectedToast = PACKS.zh.detectedToast;
      return { lang: "zh", autoDetected: true };
    }
    if (code.startsWith("en")) break;
  }

  currentLang = "en";
  return { lang: "en", autoDetected: false };
}

export function consumeAutoDetectedToast() {
  const msg = autoDetectedToast;
  autoDetectedToast = null;
  return msg;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch {
    // Ignore
  }
  document.documentElement.lang = currentLang === "zh" ? "zh-Hans" : currentLang;
  document.title = getMetaTitle();
}

export function getMetaTitle() {
  if (currentLang === "en") return "Leash — The virtual dog that gets you walking";
  return PACKS[currentLang]?.meta?.title || "Leash — The virtual dog that gets you walking";
}

export function t(key, vars = {}) {
  const ui = currentLang === "en" ? EN_UI : PACKS[currentLang]?.ui || EN_UI;
  const val = ui[key] !== undefined ? ui[key] : EN_UI[key] || key;
  return interpolate(val, vars);
}

export function getShareStrings() {
  const ui = currentLang === "en" ? EN_UI : PACKS[currentLang]?.ui || EN_UI;
  return ui.shareCard || EN_UI.shareCard;
}

export function getLocalizedDog(dogOrId) {
  const base = typeof dogOrId === "string" ? DOGS.find((d) => d.id === dogOrId) || DOGS[0] : dogOrId;
  if (currentLang === "en") return base;
  const tr = PACKS[currentLang]?.dogs?.[base.id];
  if (!tr) return base;
  return { ...base, ...tr };
}

export function getLocalizedDogs() {
  return DOGS.map((d) => getLocalizedDog(d));
}

export function getLocalizedQuestion(qIndex) {
  const base = QUESTIONS[qIndex];
  if (!base || currentLang === "en") return base;
  const tr = PACKS[currentLang]?.questions?.[qIndex];
  if (!tr) return base;
  return {
    ...base,
    prompt: tr.prompt,
    hint: tr.hint,
    options: base.options.map((opt, idx) => ({
      ...opt,
      label: tr.options[idx]?.label || opt.label,
      sub: tr.options[idx]?.sub || opt.sub,
    })),
  };
}

export function buildLocalizedFitLines(dog, profile) {
  const fitMap = currentLang === "en" ? EN_UI.fit : PACKS[currentLang]?.ui?.fit || EN_UI.fit;
  const reasons = currentLang === "en" ? REASON_COPY : PACKS[currentLang]?.reasons || REASON_COPY;

  const rankedTraits = TRAITS.map((trait) => ({
    trait,
    diff: Math.abs(profile.normalized[trait] - dog.traits[trait]),
    val: profile.normalized[trait],
  })).sort((a, b) => a.diff - b.diff);

  const lines = [];
  for (const item of rankedTraits) {
    if (lines.length >= 2) break;
    const { trait, val } = item;
    if (trait === "energy") lines.push(val <= 2.6 ? fitMap.energyLow : fitMap.energyHigh);
    else if (trait === "morning") lines.push(val <= 2.7 ? fitMap.morningLow : fitMap.morningHigh);
    else if (trait === "routine") lines.push(val >= 3.2 ? fitMap.routineHigh : fitMap.routineLow);
    else if (trait === "social") lines.push(val >= 3.3 ? fitMap.socialHigh : fitMap.socialLow);
    else if (trait === "sass") lines.push(val >= 3.3 ? fitMap.sassHigh : fitMap.sassLow);
  }

  lines.push(reasons[profile.reason] || reasons.no_space);
  return lines;
}

export function getBaselinePlan(key) {
  return BASELINE_PLANS[key] || BASELINE_PLANS.light;
}
