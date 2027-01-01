/* Leash — Playful interactive web MVP controller (i18n: EN / FR / ES / ZH) */

import { PUBLIC_SITE_URL, WAITLIST_ENDPOINT } from "./config.js";
import { DOGS, QUESTIONS } from "./data.js";
import { getDogSvg } from "./dogArt.js";
import {
  getHonoraryList,
  getLocalizedHonorary,
  isHonoraryId,
  resolveHonoraryPet
} from "./honorary.js?v=1";
import {
  buildLocalizedFitLines,
  consumeAutoDetectedToast,
  detectInitialLang,
  getLang,
  getLocalizedDog,
  getLocalizedDogs,
  getLocalizedQuestion,
  setLang,
  t
} from "./i18n/index.js?v=13";
import { computeWalkPlan, matchDogs } from "./quizEngine.js";
import {
  buildReplyText,
  buildShareCaption,
  canvasToPngBlob,
  downloadCanvasPng,
  renderShareCard
} from "./shareCard.js?v=13";

const STORAGE_KEY = "leash_mvp_state_v2";
const WAITLIST_KEY = "leash_mvp_waitlist_v1";
const SRC_KEY = "leash_mvp_src_v1";
const COHORT_KEY = "leash_cohort_v1";
const SHARE_SRC_TAG = "share1";
const ICS_SRC_TAG = "ics1";
const QUIZ_VERSION = 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * 100;

const PAW_SVG = `<svg class="paw-bullet" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6.5" cy="9" r="2.3"/><circle cx="12" cy="5.8" r="2.3"/><circle cx="17.5" cy="9" r="2.3"/><path d="M12 11.4c-3.1 0-5.8 2.4-5.8 5.2 0 1.8 1.5 3.1 3.4 3.1 1 0 1.7-.4 2.4-.4s1.4.4 2.4.4c1.9 0 3.4-1.3 3.4-3.1 0-2.8-2.7-5.2-5.8-5.2z"/></svg>`;

const defaultState = () => ({
  quizVersion: QUIZ_VERSION,
  view: "landing",
  answers: Array(QUESTIONS.length).fill(null),
  answerIndices: Array(QUESTIONS.length).fill(null),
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
let isAdvancingInline = false;
let toastTimer = null;
let activeCampaignSrc = null;
let pendingReplaceAdoption = null;
const copyResetTimers = new WeakMap();
const pendingAnalytics = [];
let analyticsRetryTimer = null;
let analyticsRetries = 0;

function trackCampaignEvent(suffix, title) {
  if (activeCampaignSrc) {
    trackEvent(`event/src/${activeCampaignSrc}/${suffix}`, title || `${suffix} (${activeCampaignSrc})`);
  }
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPublicShareUrl(srcTag = SHARE_SRC_TAG) {
  const base = PUBLIC_SITE_URL || (window.location.protocol.startsWith("http") ? `${window.location.origin}${window.location.pathname}` : "");
  if (!base) return "";
  const lang = getLang();
  const params = new URLSearchParams();
  if (lang && lang !== "en") {
    params.set("lang", lang);
  }
  params.set("src", srcTag);
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${params.toString()}`;
}

const Q2_MORNING_ANCHORS = [
  { id: "early", key: "tomorrowAnchorEarly", time: "07:00" },
  { id: "rushed", key: "tomorrowAnchorRushed", time: "07:45" },
  { id: "snooze", key: "tomorrowAnchorSnooze", time: "08:30" },
  { id: "chaotic", key: "tomorrowAnchorChaotic", time: "09:15" }
];

const Q2_KEY_TO_INDEX = { A: 0, B: 1, C: 2, D: 3 };

function getMorningRoutineAnchor(dog, name) {
  const qIdx = QUESTIONS.findIndex((q) => q.id === "mornings");
  let idx = null;
  if (qIdx >= 0) {
    const rawIdx = state.answerIndices?.[qIdx];
    if (typeof rawIdx === "number" && rawIdx >= 0 && rawIdx < Q2_MORNING_ANCHORS.length) {
      idx = rawIdx;
    } else {
      const key = state.answers?.[qIdx]?.key;
      if (key && key in Q2_KEY_TO_INDEX) idx = Q2_KEY_TO_INDEX[key];
    }
  }
  if (idx === null) {
    idx = dog && dog.traits?.morning <= 2 ? 2 : 1;
  }
  const meta = Q2_MORNING_ANCHORS[idx] || Q2_MORNING_ANCHORS[1];
  return {
    id: meta.id,
    time: meta.time,
    anchorText: t(meta.key, { name: name || dog?.name || "Leash" })
  };
}

function getTomorrowLocalDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d;
}

function formatTomorrowDateLabel(date) {
  const lang = getLang();
  const locale = lang === "zh" ? "zh-CN" : lang === "fr" ? "fr-CA" : lang === "es" ? "es-ES" : "en-US";
  try {
    return new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" }).format(date);
  } catch {
    return getLocalDateKey(date);
  }
}

function escapeIcsText(str) {
  return String(str)
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsLocalDateTime(date, hhmm) {
  const [hh, mm] = String(hhmm || "08:00").split(":");
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}T${String(hh).padStart(2, "0")}${String(mm).padStart(2, "0")}00`;
}

function formatIcsUtcStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

function buildTomorrowIcs({ dog, name, anchorInfo, date }) {
  const url = getPublicShareUrl(ICS_SRC_TAG);
  const summary = t("icsSummary", { name });
  const description = t("icsDescription", { name, anchor: anchorInfo.anchorText, url });
  const dtStart = formatIcsLocalDateTime(date, anchorInfo.time);
  const uid = `leash-${dog.id}-${getLocalDateKey(date)}-${anchorInfo.time.replace(":", "")}@leash.app`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Leash//Walk Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtcStamp()}`,
    `DTSTART:${dtStart}`,
    "DURATION:PT10M",
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT5M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(summary)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return {
    ics: `${lines.join("\r\n")}\r\n`,
    summary,
    plainText: `${summary}\n${formatTomorrowDateLabel(date)} · ${anchorInfo.time}\n\n${description}`,
    url
  };
}

function isLikelyRestrictedInAppWebview() {
  const ua = navigator.userAgent || "";
  return /\b(Instagram|FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|Twitter|Line\/|MicroMessenger)\b/i.test(ua);
}

function handleDownloadIcs() {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const dog = resolveDogObj(choice.dog);
  const name = getActiveDisplayName(dog);
  const anchorInfo = getMorningRoutineAnchor(dog, name);
  const tomorrow = getTomorrowLocalDate();
  const { ics, plainText } = buildTomorrowIcs({ dog, name, anchorInfo, date: tomorrow });
  const fallbackWrap = document.getElementById("ics-fallback-wrap");
  const fallbackInput = document.getElementById("ics-fallback-input");
  if (fallbackInput) fallbackInput.value = plainText;

  trackEvent("event/ics-downloaded", `ICS downloaded (${dog.id}, ${anchorInfo.id}, ${getLang()})`);
  trackCampaignEvent("ics-downloaded", `ICS downloaded (${activeCampaignSrc}, ${anchorInfo.id})`);

  const filename = `leash-walk-${dog.id}-${getLocalDateKey(tomorrow)}.ics`;
  let downloadTriggered = false;
  try {
    const a = document.createElement("a");
    if (typeof a.download === "string" && typeof Blob !== "undefined" && typeof URL?.createObjectURL === "function") {
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      a.href = blobUrl;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      downloadTriggered = true;
    }
  } catch {
    downloadTriggered = false;
  }

  if (downloadTriggered && !isLikelyRestrictedInAppWebview()) {
    if (fallbackWrap) fallbackWrap.hidden = true;
    showToast(t("toastIcsOk", { name }));
  } else {
    if (fallbackWrap) fallbackWrap.hidden = false;
    showToast(t("toastIcsFallback"));
  }
}

function resetCopyButton(btn) {
  if (!btn) return;
  clearTimeout(copyResetTimers.get(btn));
  btn.textContent = t("btnCopyReplyShort");
  btn.classList.remove("is-copied");
}

function sanitizeSrc(raw) {
  if (!raw) return "";
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
}

function flushAnalyticsQueue() {
  if (window.goatcounter && typeof window.goatcounter.count === "function") {
    while (pendingAnalytics.length > 0) {
      const evt = pendingAnalytics.shift();
      try {
        window.goatcounter.count({ path: evt.path, title: evt.title, event: true });
      } catch {
        // Analytics should never break app flow
      }
    }
    analyticsRetries = 0;
    analyticsRetryTimer = null;
    return;
  }
  if (pendingAnalytics.length > 0 && analyticsRetries < 12) {
    analyticsRetries += 1;
    analyticsRetryTimer = setTimeout(flushAnalyticsQueue, 250);
  } else {
    analyticsRetryTimer = null;
  }
}

function trackDay2ReturnIfEligible() {
  try {
    const today = getLocalDateKey();
    const raw = localStorage.getItem(COHORT_KEY);
    if (!raw) {
      const fresh = {
        firstSrc: activeCampaignSrc || "direct",
        firstVisitDay: today,
        lastReturnDay: null
      };
      localStorage.setItem(COHORT_KEY, JSON.stringify(fresh));
      return;
    }
    const cohort = JSON.parse(raw);
    const firstSrc = sanitizeSrc(cohort.firstSrc) || "direct";
    const firstVisitDay = typeof cohort.firstVisitDay === "string" ? cohort.firstVisitDay : today;
    const lastReturnDay = typeof cohort.lastReturnDay === "string" ? cohort.lastReturnDay : null;

    if (firstVisitDay < today && lastReturnDay !== today) {
      localStorage.setItem(COHORT_KEY, JSON.stringify({ firstSrc, firstVisitDay, lastReturnDay: today }));
      const hasDog = Boolean(state && state.adopted);
      if (firstSrc !== "ios-test") {
        trackEvent("event/return-day2", `Return day 2+ (${firstSrc}${hasDog ? ", adopted" : ""})`);
      }
      if (firstSrc !== "direct") {
        trackEvent(`event/src/${firstSrc}/return-day2`, `Return day 2+ (${firstSrc}${hasDog ? ", adopted" : ""})`);
      }
    }
  } catch {
    // Ignore storage or JSON errors
  }
}

function detectCampaignSrc() {
  try {
    const raw = new URLSearchParams(window.location.search).get("src");
    const clean = sanitizeSrc(raw);
    if (clean) {
      activeCampaignSrc = clean;
      try {
        sessionStorage.setItem(SRC_KEY, clean);
      } catch {
        // Ignore storage errors
      }
      trackEvent(`event/src/${clean}`, `Source: ${clean}`);
      trackDay2ReturnIfEligible();
      return;
    }
  } catch {
    // Ignore URL parsing issues
  }

  try {
    const saved = sanitizeSrc(sessionStorage.getItem(SRC_KEY));
    if (saved) activeCampaignSrc = saved;
  } catch {
    // Ignore storage errors
  }
  trackDay2ReturnIfEligible();
}

async function copyTextRobust(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:-9999px;font-size:16px;opacity:0;";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = Boolean(document.execCommand && document.execCommand("copy"));
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function handleCopyReply({ btn, fallbackWrap, fallbackInput, placement }) {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const edited = fallbackWrap && !fallbackWrap.hidden && fallbackInput?.value.trim()
    ? fallbackInput.value.trim()
    : "";
  const locDog = resolveDogObj(choice.dog);
  const locChoice = locDog.isHonorary ? { ...choice, dog: locDog } : choice;
  const replyText = edited || buildReplyText(locChoice, getActiveDisplayName(locDog));

  const ok = await copyTextRobust(replyText);
  if (ok) {
    if (fallbackWrap) fallbackWrap.hidden = true;
    if (btn) {
      btn.textContent = t("btnCopied");
      btn.classList.add("is-copied");
      clearTimeout(copyResetTimers.get(btn));
      copyResetTimers.set(btn, setTimeout(() => resetCopyButton(btn), 2400));
    }
    showToast(t("toastCopied"));
    trackEvent("event/reply-copied", `Reply copied (${choice.dog.id}, ${getLang()}, ${placement})`);
    trackCampaignEvent("reply-copied", `Reply copied (${activeCampaignSrc}, ${placement})`);
  } else {
    resetCopyButton(btn);
    if (fallbackWrap) fallbackWrap.hidden = false;
    if (fallbackInput) {
      fallbackInput.value = replyText;
      fallbackInput.focus();
      try {
        fallbackInput.setSelectionRange(0, replyText.length);
      } catch {
        // Ignore selection errors
      }
    }
    showToast(t("toastCopyFail"));
    trackEvent("event/reply-fallback", `Reply fallback shown (${choice.dog.id}, ${getLang()}, ${placement})`);
    trackCampaignEvent("reply-fallback", `Reply fallback (${activeCampaignSrc}, ${placement})`);
  }
}

async function handleNativeShare(placement) {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const locDog = resolveDogObj(choice.dog);
  const locChoice = locDog.isHonorary ? { ...choice, dog: locDog } : choice;
  const name = getActiveDisplayName(locDog);
  const url = getPublicShareUrl();
  const replyText = buildReplyText(locChoice, name);
  const fullText = url ? `${replyText}\n${url}` : replyText;
  const canvas = document.getElementById("share-card-canvas");

  if (typeof navigator.share === "function") {
    try {
      let sharedWithFile = false;
      if (canvas && typeof navigator.canShare === "function") {
        try {
          const blob = await canvasToPngBlob(canvas);
          const file = new File([blob], `leash-match-${choice.dog.id}-${getLang()}.png`, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: "Leash", text: fullText });
            sharedWithFile = true;
          }
        } catch (err) {
          if (err && err.name === "AbortError") return;
          // Fall through to text/URL share
        }
      }
      if (!sharedWithFile) {
        await navigator.share({ title: "Leash", text: replyText, url });
      }
      showToast(t("toastShareDone"));
      trackEvent("event/native-share", `Native share (${choice.dog.id}, ${getLang()}, ${placement})`);
      trackCampaignEvent("native-share", `Native share (${activeCampaignSrc}, ${placement})`);
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
      // Fall through to graceful desktop/blocked fallback
    }
  }

  if (canvas) {
    try {
      downloadCanvasPng(canvas, `leash-match-${choice.dog.id}-${getLang()}.png`);
    } catch {
      // Ignore download failure
    }
  }
  await copyTextRobust(fullText);
  showToast(t("toastShareFallback"));
  trackEvent("event/native-share-fallback", `Share fallback (${choice.dog.id}, ${getLang()}, ${placement})`);
  trackCampaignEvent("native-share-fallback", `Share fallback (${activeCampaignSrc}, ${placement})`);
}

async function handleCopyLink() {
  const url = getPublicShareUrl();
  if (!url) return;
  const ok = await copyTextRobust(url);
  if (ok) {
    showToast(t("toastLinkCopied"));
    trackEvent("event/link-copied", `Link copied (${getLang()})`);
    trackCampaignEvent("link-copied", `Link copied (${activeCampaignSrc})`);
  } else {
    showToast(t("toastCopyFail"));
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const merged = { ...defaultState(), ...parsed };
    if (parsed.quizVersion !== QUIZ_VERSION) {
      merged.quizVersion = QUIZ_VERSION;
      merged.answers = Array(QUESTIONS.length).fill(null);
      merged.answerIndices = Array(QUESTIONS.length).fill(null);
      merged.qIndex = 0;
      if (merged.view === "quiz") merged.view = "landing";
    }
    return merged;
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
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2800);
}

function trackEvent(path, title = path) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path, title, event: true });
      return;
    }
    pendingAnalytics.push({ path, title });
    if (!analyticsRetryTimer && analyticsRetries < 12) {
      analyticsRetryTimer = setTimeout(flushAnalyticsQueue, 250);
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

function getCurrentMatchChoice() {
  if (!state.match) return null;
  return state.showingRunnerUp ? state.match.runnerUp : state.match.primary;
}

function getActiveDisplayName(dog) {
  return state.chosenName || dog.name;
}

function resolveDogObj(dogOrId, disguisedLabel = null) {
  if (dogOrId && typeof dogOrId === "object") {
    if (dogOrId.isHonorary) return getLocalizedHonorary(dogOrId.id, dogOrId.disguisedLabel ?? disguisedLabel);
    return getLocalizedDog(dogOrId);
  }
  if (isHonoraryId(dogOrId)) return getLocalizedHonorary(dogOrId, disguisedLabel);
  return getLocalizedDog(dogOrId);
}

function renderMascotVisual(dog, mood = "waiting") {
  if (dog && dog.isHonorary && dog.image) {
    const safeAlt = String(dog.name || "Honorary dog").replace(/"/g, "&quot;");
    const stamp = dog.isDisguise && dog.disguisedLabel
      ? `<span class="nametag-stamp" id="nametag-stamp"></span>`
      : "";
    return `<div class="honorary-art-wrap"><img class="honorary-art-img" src="${dog.image}" alt="${safeAlt}" />${stamp}</div>`;
  }
  return getDogSvg(dog.id, mood);
}

function applyNametagText(container, dog) {
  if (!container || !dog?.isDisguise || !dog?.disguisedLabel) return;
  const stamp = container.querySelector(".nametag-stamp");
  if (stamp) stamp.textContent = dog.disguisedLabel;
}

function getLocalizedFits(choice) {
  if (!choice) return [];
  if (choice.dog?.isHonorary) return [t("honoraryFit1"), t("honoraryFit2")];
  const profile = state.match?.profile;
  if (!profile) return choice.fitLines;
  return buildLocalizedFitLines(choice.dog, profile);
}

/* ---------- Static UI Localization ---------- */

function applyStaticTranslations() {
  const setText = (sel, text) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = text;
  };

  setText("#nav-quiz", t("navTakeQuiz"));
  setText(".hero-brand-line", t("heroBrandLine"));
  const heroTitle = document.querySelector(".hero-title");
  if (heroTitle) {
    heroTitle.innerHTML = `${t("heroTitleBefore")}<span>${t("heroTitleAccent")}</span>`;
  }
  setText(".hero-sub", t("heroSub"));
  setText(".inline-q1-free", t("quizTipNoSignup"));

  setText(".how-section .section-heading", t("howHeading"));
  const howCards = document.querySelectorAll(".how-card");
  if (howCards.length >= 3) {
    howCards[0].querySelector("h3").textContent = t("how1Title");
    howCards[0].querySelector("p").textContent = t("how1Body");
    howCards[1].querySelector("h3").textContent = t("how2Title");
    howCards[1].querySelector("p").textContent = t("how2Body");
    howCards[2].querySelector("h3").textContent = t("how3Title");
    howCards[2].querySelector("p").textContent = t("how3Body");
  }

  setText(".stage2-eyebrow", t("stage2Eyebrow"));
  setText(".stage2-section .section-heading", t("stage2Heading"));
  setText(".stage2-sub", t("stage2Sub"));
  const s2Cards = document.querySelectorAll(".stage2-card");
  if (s2Cards.length >= 4) {
    s2Cards[0].querySelector("h3").textContent = t("stage2Item1Title");
    s2Cards[0].querySelector("p").textContent = t("stage2Item1Body");
    s2Cards[1].querySelector("h3").textContent = t("stage2Item2Title");
    s2Cards[1].querySelector("p").textContent = t("stage2Item2Body");
    s2Cards[2].querySelector("h3").textContent = t("stage2Item3Title");
    s2Cards[2].querySelector("p").textContent = t("stage2Item3Body");
    s2Cards[3].querySelector("h3").textContent = t("stage2Item4Title");
    s2Cards[3].querySelector("p").textContent = t("stage2Item4Body");
  }
  setText("#btn-stage2-cta", t("stage2Cta"));
  setText("#landing-stage2-aging", t("stage2AgingLine"));
  setText("#reveal-stage2-aging", t("stage2AgingLine"));
  setText("#home-stage2-aging", t("stage2AgingLine"));

  const miniBullets = [
    t("stage2Item1Title"),
    t("stage2Item2Title"),
    t("stage2Item3Title"),
    t("stage2Item4Title")
  ];
  for (const listId of ["reveal-stage2-list", "home-stage2-list"]) {
    const ul = document.getElementById(listId);
    if (ul) ul.innerHTML = miniBullets.map((item) => `<li>${item}</li>`).join("");
  }

  setText(".roster-section .section-heading", t("rosterHeading"));
  setText("#btn-start-quiz-bottom", t("btnBottomCta"));

  setText(".faq-section .section-heading", t("faqHeading"));
  const faqCards = document.querySelectorAll(".faq-card");
  if (faqCards.length >= 3) {
    faqCards[0].querySelector("h3").textContent = t("faq1Q");
    faqCards[0].querySelector("p").textContent = t("faq1A");
    faqCards[1].querySelector("h3").textContent = t("faq2Q");
    faqCards[1].querySelector("p").textContent = t("faq2A");
    faqCards[2].querySelector("h3").textContent = t("faq3Q");
    faqCards[2].querySelector("p").textContent = t("faq3A");
  }

  const qFooter = document.querySelectorAll(".quiz-footer span");
  if (qFooter.length >= 2) {
    qFooter[0].textContent = t("quizTipKey");
    qFooter[1].textContent = t("quizTipNoSignup");
  }

  setText("#view-matching h2", t("matchingTitle"));
  setText("#honorary-title", t("honoraryTitle"));
  setText("#honorary-sub", t("honorarySub"));
  setText("#honorary-or", t("honoraryOr"));
  setText("#btn-honorary-go", t("honoraryGoBtn"));
  setText("#honorary-step-label", t("quizStep", { n: QUESTIONS.length, total: QUESTIONS.length }));
  const honBack = document.getElementById("btn-honorary-back");
  if (honBack) honBack.setAttribute("aria-label", t("honoraryBackAria"));
  const honInput = document.getElementById("honorary-input");
  if (honInput) honInput.placeholder = t("honoraryPlaceholder");
  setText("#reroll-hint", t("rerollHint"));
  setText("#view-reveal .why-card h3", t("whyTitle"));
  setText("#tomorrow-eyebrow", t("tomorrowEyebrow"));
  setText("#btn-download-ics", t("tomorrowBtnIcs"));
  setText("#tomorrow-ics-note", t("tomorrowIcsNote"));
  setText("#ics-fallback-label", t("icsFallbackLabel"));
  setText("#btn-reroll", t("btnReroll"));
  setText("#btn-scroll-share", t("linkShareCard"));
  setText("#btn-retake", t("btnRetake"));

  const shareCards = document.querySelectorAll("#share-section .story-card");
  if (shareCards.length >= 2) {
    shareCards[0].querySelector("h3").textContent = t("shareTitle");
    shareCards[0].querySelector("p").textContent = t("shareSub");
    shareCards[1].querySelector("h3").textContent = t("waitlistTitle");
    shareCards[1].querySelector("p").textContent = t("waitlistSub");
  }
  setText("#btn-native-share-top", t("btnShareCard"));
  setText("#btn-native-share", t("btnShareCard"));
  setText("#btn-download-card", t("btnDownloadPng"));
  resetCopyButton(document.getElementById("btn-copy-reply-top"));
  resetCopyButton(document.getElementById("btn-copy-caption"));
  setText("#reply-fallback-top-label", t("replyFallbackLabel"));
  setText("#reply-fallback-label", t("replyFallbackLabel"));
  setText("#btn-copy-link", t("btnCopyLink"));
  setText("#btn-post-x", t("btnPostX"));

  for (const [inputId, formId, privacyId] of [
    ["waitlist-email", "waitlist-form", "waitlist-form-wrap"],
    ["home-waitlist-email", "home-waitlist-form", "home-waitlist-form-wrap"]
  ]) {
    const emailInput = document.getElementById(inputId);
    if (emailInput) emailInput.placeholder = t("waitlistPlaceholder");
    setText(`#${formId} .waitlist-check span`, t("waitlistCheck"));
    setText(`#${formId} button[type="submit"]`, t("waitlistBtn"));
    setText(`#${privacyId} .tiny-note`, t("waitlistPrivacy"));
  }

  setText(".adopt-heading", t("adoptHeading"));
  setText(".adopt-sub", t("adoptSub"));
  setText('label[for="adopt-name-input"]', t("adoptNameLabel"));
  setText('label[for="adopt-am-time"]', t("adoptAmLabel"));
  setText('label[for="adopt-pm-time"]', t("adoptPmLabel"));
  setText('#adopt-form button[type="submit"]', t("adoptSubmit"));

  const homeCards = document.querySelectorAll("#view-home .story-card");
  if (homeCards.length >= 3) {
    const statLabels = homeCards[0].querySelectorAll(".stat-label");
    if (statLabels.length >= 2) {
      statLabels[0].textContent = t("statStreak");
      statLabels[1].textContent = t("statGoal");
    }
    const bondSpan = homeCards[0].querySelector(".bond-meta span:first-child");
    if (bondSpan) bondSpan.textContent = t("bondLabel");

    homeCards[1].querySelector("h3").textContent = t("todayWalksTitle");
    homeCards[1].querySelector("p").textContent = t("todayWalksSub");

    homeCards[2].querySelector("h3").textContent = t("toneTitle");
    homeCards[2].querySelector("p").textContent = t("toneSub");
  }
  setText("#btn-sim-nudge", t("btnSimNudge"));
  setText("#btn-sim-miss-1", t("btnSimMiss1"));
  setText("#btn-sim-miss-2", t("btnSimMiss2"));
  setText("#btn-reset-day", t("btnResetDay"));
  setText("#btn-new-dog", t("btnNewDog"));

  setText("#view-walk .mood-pill", t("walkPreviewBadge"));
  const wLabels = document.querySelectorAll(".walk-metric span");
  if (wLabels.length >= 3) {
    wLabels[0].textContent = t("walkLabelSteps");
    wLabels[1].textContent = t("walkLabelTime");
    wLabels[2].textContent = t("walkLabelDone");
  }
  setText(".sniff-log-title", t("sniffLogTitle"));
  setText(".walk-demo-label", t("walkDemoLabel"));
  setText("#btn-demo-500", t("btnDemo500"));
  setText("#btn-demo-sniff", t("btnDemoSniff"));
  setText("#btn-demo-finish", t("btnDemoFinish"));

  setText(".site-footer", t("footer"));

  const langSelect = document.getElementById("lang-select");
  if (langSelect) langSelect.value = getLang();

  syncLandingResumeBtn();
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
    navQuiz.hidden = viewName === "landing";
    navQuiz.classList.toggle("is-active", viewName === "quiz" || viewName === "reveal");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Landing ---------- */

function renderLandingRoster() {
  const parade = document.getElementById("landing-dog-parade");
  const rosterGrid = document.getElementById("roster-grid");
  const locDogs = getLocalizedDogs();

  if (parade) {
    parade.innerHTML = locDogs
      .map(
        (dog, i) => `
      <div class="parade-tile" title="${dog.name} — ${dog.breed}">
        ${getDogSvg(dog.id, i % 2 === 0 ? "happy" : "waiting")}
      </div>`
      )
      .join("");
  }

  if (rosterGrid) {
    rosterGrid.innerHTML = locDogs
      .map(
        (dog) => `
      <article class="roster-card">
        <div class="roster-dog-wrap">${getDogSvg(dog.id, "waiting")}</div>
        <h3>${dog.name}</h3>
        <span class="roster-breed" style="background:${dog.popSoft}; color:${dog.popColor};">${dog.breed}</span>
        <p class="roster-tagline">${dog.tagline}</p>
      </article>`
      )
      .join("");
  }

  renderInlineQ1();
}

function renderInlineQ1() {
  const q = getLocalizedQuestion(0);
  if (!q) return;

  const stepEl = document.getElementById("inline-q1-step");
  const qEl = document.getElementById("inline-q1-question");
  const hintEl = document.getElementById("inline-q1-hint");
  const listEl = document.getElementById("inline-q1-options");

  if (stepEl) stepEl.textContent = t("quizStep", { n: 1, total: QUESTIONS.length });
  if (qEl) qEl.textContent = q.prompt;
  if (hintEl) hintEl.textContent = q.hint;
  if (listEl) {
    listEl.innerHTML = q.options
      .map(
        (opt, idx) => `
      <button type="button" class="option-btn" data-inline-opt="${idx}">
        <span class="option-key">${idx + 1}</span>
        <span class="option-text">
          <span class="option-label">${opt.label}</span>
          <span class="option-sub">${opt.sub}</span>
        </span>
      </button>`
      )
      .join("");
  }
}

function selectInlineQ1(optIndex) {
  const baseQ = QUESTIONS[0];
  if (isAdvancingInline || !baseQ || !baseQ.options[optIndex]) return;
  isAdvancingInline = true;

  document.querySelectorAll("#inline-q1-options .option-btn").forEach((b, i) => {
    b.classList.toggle("is-selected", i === optIndex);
  });

  state.answers = Array(QUESTIONS.length).fill(null);
  state.answerIndices = Array(QUESTIONS.length).fill(null);
  state.usedReroll = false;
  state.showingRunnerUp = false;
  state.chosenName = null;
  state.answers[0] = baseQ.options[optIndex];
  state.answerIndices[0] = optIndex;
  state.qIndex = 1;
  saveState();
  trackEvent("event/quiz-started", "Quiz started");
  if (activeCampaignSrc) trackEvent(`event/src/${activeCampaignSrc}/started`, `Quiz started (${activeCampaignSrc})`);

  setTimeout(() => {
    renderQuestion();
    showView("quiz");
    isAdvancingInline = false;
  }, 150);
}

function initLanding() {
  renderLandingRoster();
  syncLandingResumeBtn();
}

function syncLandingResumeBtn() {
  const row = document.getElementById("resume-dog-row");
  const btn = document.getElementById("btn-resume-dog");
  if (!btn) return;
  if (state.adopted) {
    if (row) row.hidden = false;
    btn.hidden = false;
    btn.textContent = t("btnResumeDog", { name: state.adopted.customName });
  } else {
    if (row) row.hidden = true;
    btn.hidden = true;
  }
}

/* ---------- Quiz ---------- */

function startQuiz() {
  state.answers = Array(QUESTIONS.length).fill(null);
  state.answerIndices = Array(QUESTIONS.length).fill(null);
  state.qIndex = 0;
  state.usedReroll = false;
  state.showingRunnerUp = false;
  state.chosenName = null;
  renderQuestion();
  showView("quiz");
  trackEvent("event/quiz-started", "Quiz started");
  if (activeCampaignSrc) trackEvent(`event/src/${activeCampaignSrc}/started`, `Quiz started (${activeCampaignSrc})`);
}

function renderQuestion() {
  const q = getLocalizedQuestion(state.qIndex);
  if (!q) return;

  const total = QUESTIONS.length;
  document.getElementById("quiz-step-label").textContent = t("quizStep", { n: state.qIndex + 1, total });
  document.getElementById("quiz-progress-fill").style.width = `${((state.qIndex + 1) / total) * 100}%`;
  document.getElementById("quiz-question").textContent = q.prompt;
  document.getElementById("quiz-hint").textContent = q.hint;
  document.getElementById("btn-quiz-back").style.visibility = state.qIndex === 0 ? "hidden" : "visible";

  const selectedIdx = state.answerIndices?.[state.qIndex];
  document.getElementById("options-list").innerHTML = q.options
    .map((opt, idx) => {
      const isSelected = selectedIdx === idx;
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
  const baseQ = QUESTIONS[state.qIndex];
  if (!baseQ || !baseQ.options[optIndex]) return;

  state.answers[state.qIndex] = baseQ.options[optIndex];
  if (!Array.isArray(state.answerIndices)) state.answerIndices = Array(QUESTIONS.length).fill(null);
  state.answerIndices[state.qIndex] = optIndex;
  saveState();

  const card = document.getElementById("quiz-card");
  document.querySelectorAll(".option-btn").forEach((b, i) => {
    b.classList.toggle("is-selected", i === optIndex);
  });

  setTimeout(() => {
    if (baseQ.options[optIndex].honoraryTrigger) {
      trackEvent("event/q7-not-dog-person", "Q7 not a dog person");
      trackCampaignEvent("q7-not-dog-person", `Q7 not dog person (${activeCampaignSrc})`);
      renderHonoraryPicker();
      showView("honorary");
      return;
    }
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

function renderHonoraryPicker() {
  const grid = document.getElementById("honorary-grid");
  if (!grid) return;
  const pets = getHonoraryList();
  grid.innerHTML = pets
    .map(
      (pet) => `
      <button type="button" class="honorary-option" data-honorary-id="${pet.id}">
        <img src="${pet.image}" alt="${pet.name}" />
        <strong>${pet.name}</strong>
        <span>${pet.breed}</span>
      </button>`
    )
    .join("");
}

function selectHonoraryPet(id, disguisedLabel = null, matchedKeyword = true) {
  const dog = getLocalizedHonorary(id, disguisedLabel);
  const baseProfile = matchDogs(state.answers).profile;
  const plan = computeWalkPlan(dog, baseProfile.baseline);
  const matchPct = dog.isDisguise ? 99 : 94;
  const entry = {
    dog,
    distance: 0,
    rankScore: 0,
    matchPct,
    plan,
    fitLines: [t("honoraryFit1"), t("honoraryFit2")]
  };
  state.match = {
    profile: baseProfile,
    primary: entry,
    runnerUp: entry,
    all: [entry]
  };
  state.showingRunnerUp = false;
  state.usedReroll = false;
  state.chosenName = dog.name;
  saveState();
  renderReveal();
  showView("reveal");
  if (dog.isDisguise) {
    trackEvent("event/honorary-fallback", "Honorary fallback (cardboard Barnaby)");
    trackCampaignEvent("honorary-fallback", `Honorary fallback (${activeCampaignSrc})`);
  } else {
    trackEvent(`event/honorary/${dog.id}`, `Honorary ${dog.id}${matchedKeyword ? "" : " (picked)"}`);
    trackCampaignEvent(`honorary-${dog.id}`, `Honorary ${dog.id} (${activeCampaignSrc})`);
  }
}

function runMatchingSequence() {
  showView("matching");
  const statusEl = document.getElementById("matching-status");
  statusEl.textContent = t("matching1");
  setTimeout(() => (statusEl.textContent = t("matching2")), 380);
  setTimeout(() => (statusEl.textContent = t("matching3")), 800);
  setTimeout(() => {
    state.match = matchDogs(state.answers);
    state.showingRunnerUp = false;
    state.usedReroll = false;
    state.chosenName = state.match.primary.dog.name;
    saveState();
    renderReveal();
    showView("reveal");
    trackEvent("event/quiz-completed", "Quiz completed");
    if (activeCampaignSrc) trackEvent(`event/src/${activeCampaignSrc}/completed`, `Quiz completed (${activeCampaignSrc})`);
    trackEvent(`event/match/${state.match.primary.dog.id}`, `Matched ${state.match.primary.dog.name}`);
  }, 1180);
}

/* ---------- Match Reveal ---------- */

function renderReveal() {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const dog = resolveDogObj(choice.dog);
  const localizedChoice = dog.isHonorary ? { ...choice, dog } : choice;
  const { matchPct, plan } = choice;
  const fitLines = getLocalizedFits(localizedChoice);
  const name = getActiveDisplayName(dog);
  setDogPopTheme(dog);

  const badgeEl = document.getElementById("reveal-match-badge");
  if (dog.isHonorary) {
    badgeEl.textContent = t(dog.isDisguise ? "honoraryDisguiseBadge" : "honoraryBadge", { pct: matchPct });
    badgeEl.style.background = dog.isDisguise ? "#eab03e" : "";
    badgeEl.style.color = dog.isDisguise ? "#1e3b2e" : "";
  } else {
    badgeEl.textContent = t("matchBadge", { pct: matchPct });
    badgeEl.style.background = "";
    badgeEl.style.color = "";
  }

  const heroEl = document.getElementById("reveal-dog-hero");
  heroEl.innerHTML = renderMascotVisual(dog, "waiting");
  applyNametagText(heroEl, dog);
  document.getElementById("reveal-name").textContent = `${name} (${dog.breed})`;
  document.getElementById("reveal-tagline").textContent = `“${dog.tagline}”`;

  document.getElementById("reveal-trait-chips").innerHTML = (dog.traitChips || [])
    .map((chip) => `<span class="trait-chip">${chip}</span>`)
    .join("");

  document.getElementById("reveal-story-title").textContent = t("storyTitle", { name });
  document.getElementById("reveal-backstory").textContent = dog.backstory.replaceAll(dog.name, name);
  const dailyNeedsEl = document.getElementById("reveal-daily-needs");
  if (dailyNeedsEl) {
    const pct = plan.currentSteps
      ? Math.round(((plan.dailySteps - plan.currentSteps) / plan.currentSteps) * 100)
      : plan.stretchPct;
    dailyNeedsEl.innerHTML = "";
    const stretchEl = document.createElement("div");
    stretchEl.className = "daily-stretch-line";
    stretchEl.textContent = t("dailyStretchLine", {
      from: plan.currentSteps.toLocaleString(),
      to: plan.dailySteps.toLocaleString(),
      name,
      pct
    });
    const detailEl = document.createElement("div");
    detailEl.textContent = `${t("dailyNeedsPrefix")} ${t("dailyNeedsDetail", {
      vibe: dog.walkVibe,
      am: plan.morningMin,
      amSteps: plan.morningSteps.toLocaleString(),
      pm: plan.eveningMin,
      pmSteps: plan.eveningSteps.toLocaleString()
    })}`;
    dailyNeedsEl.append(stretchEl, detailEl);
  }

  document.getElementById("reveal-fit-list").innerHTML = fitLines
    .map((line) => `<li>${PAW_SVG}<span>${line}</span></li>`)
    .join("");

  // Tomorrow's Q2 routine-anchored gentle goal (kept OFF the evergreen PNG)
  const anchorInfo = getMorningRoutineAnchor(dog, name);
  const tomorrow = getTomorrowLocalDate();
  const tomorrowTitle = document.getElementById("tomorrow-title");
  const tomorrowSub = document.getElementById("tomorrow-sub");
  if (tomorrowTitle) tomorrowTitle.textContent = t("tomorrowTitle", { name, anchor: anchorInfo.anchorText });
  if (tomorrowSub) {
    tomorrowSub.textContent = t("tomorrowSub", {
      date: formatTomorrowDateLabel(tomorrow),
      time: anchorInfo.time
    });
  }
  const icsWrap = document.getElementById("ics-fallback-wrap");
  const icsInput = document.getElementById("ics-fallback-input");
  if (icsWrap) icsWrap.hidden = true;
  if (icsInput) icsInput.value = buildTomorrowIcs({ dog, name, anchorInfo, date: tomorrow }).plainText;

  const labelEl = document.getElementById("name-picker-label");
  if (labelEl) labelEl.textContent = dog.pronounObj === "her" ? t("shelterCallsHer") : t("shelterCallsHim");
  const nameOptions = dog.altNames || [dog.name];
  document.getElementById("name-chips").innerHTML = nameOptions
    .map(
      (n) => `<button type="button" class="name-chip ${n === name ? "is-selected" : ""}" data-pick-name="${n}">${n}</button>`
    )
    .join("");

  document.getElementById("btn-adopt-cta").textContent = t("btnAdopt", { name });

  const rerollBtn = document.getElementById("btn-reroll");
  const rerollNote = document.getElementById("reroll-note");
  const rerollHint = document.getElementById("reroll-hint");
  if (dog.isHonorary) {
    rerollBtn.hidden = false;
    rerollBtn.textContent = t("honoraryTryAnother");
    rerollNote.hidden = true;
    if (rerollHint) rerollHint.hidden = true;
  } else if (state.usedReroll) {
    rerollBtn.hidden = true;
    rerollNote.hidden = false;
    rerollNote.textContent = t("rerollNote");
    if (rerollHint) rerollHint.hidden = true;
  } else {
    rerollBtn.hidden = false;
    rerollBtn.textContent = t("btnReroll");
    rerollNote.hidden = true;
    if (rerollHint) {
      rerollHint.hidden = false;
      rerollHint.textContent = t("rerollHint");
    }
  }

  // Waitlist
  const formWrap = document.getElementById("waitlist-form-wrap");
  const doneWrap = document.getElementById("waitlist-done");
  if (state.waitlistEmail) {
    formWrap.hidden = true;
    doneWrap.hidden = false;
    doneWrap.textContent = state.waitlistNotify
      ? t("waitlistDoneYes", { email: state.waitlistEmail, name })
      : t("waitlistDoneNo", { email: state.waitlistEmail, name });
  } else {
    formWrap.hidden = false;
    doneWrap.hidden = true;
  }

  // Reply copy buttons & fallback boxes
  const replyText = buildReplyText(localizedChoice, name);
  resetCopyButton(document.getElementById("btn-copy-reply-top"));
  resetCopyButton(document.getElementById("btn-copy-caption"));
  for (const [wrapId, inputId] of [
    ["reply-fallback-top-wrap", "reply-fallback-top-input"],
    ["reply-fallback-wrap", "reply-fallback-input"]
  ]) {
    const wrap = document.getElementById(wrapId);
    const input = document.getElementById(inputId);
    if (wrap) wrap.hidden = true;
    if (input) input.value = replyText;
  }

  // Share card canvas (localized!)
  const canvas = document.getElementById("share-card-canvas");
  renderShareCard(canvas, localizedChoice, name, fitLines);
}

/* ---------- Adopt Flow ---------- */

function openAdopt() {
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const dog = resolveDogObj(choice.dog);
  const name = getActiveDisplayName(dog);
  setDogPopTheme(dog);
  trackEvent("event/adopt-clicked", `Adopt clicked (${dog.id})`);
  trackCampaignEvent("adopt-clicked", `Adopt clicked (${activeCampaignSrc})`);

  const adoptWrap = document.getElementById("adopt-dog-wrap");
  adoptWrap.innerHTML = renderMascotVisual(dog, "waiting");
  applyNametagText(adoptWrap, dog);
  document.getElementById("adopt-bubble").textContent = dog.bubbleQuote;
  document.getElementById("adopt-name-input").value = name;
  document.getElementById("adopt-am-time").value = getMorningRoutineAnchor(dog, name).time;
  document.getElementById("adopt-pm-time").value = "17:30";
  updateAdoptPledge();
  showView("adopt");
}

function updateAdoptPledge() {
  const val = document.getElementById("adopt-name-input").value.trim() || "Leash";
  document.getElementById("adopt-pledge").textContent = t("adoptPledge", { name: val });
}

function formatStreakLabel(streak) {
  const n = Number(streak) || 0;
  return n === 1 ? t("statStreakUnit", { n }) : t("statStreakUnits", { n });
}

function finalizeAdoption({ dog, plan, customName, morningTime, eveningTime }) {
  state.adopted = {
    dogId: dog.id,
    disguisedLabel: dog.disguisedLabel || null,
    customName,
    morningTime,
    eveningTime,
    plan,
    streak: 0,
    bond: 12,
    walksDone: { am: false, pm: false },
    missedDays: 0,
    mood: "waiting",
    lastLineKey: "waitingLine"
  };
  saveState();
  syncLandingResumeBtn();
  renderHome();
  showView("home");
  showToast(t("toastAdopted", { name: customName }));
  trackEvent("event/dog-adopted", `Adopted ${dog.id}`);
  trackCampaignEvent("adopted", `Adopted (${activeCampaignSrc})`);
}

function openReplaceModal(pending) {
  const modal = document.getElementById("replace-dog-modal");
  if (!modal || !state.adopted) {
    finalizeAdoption(pending);
    return;
  }
  pendingReplaceAdoption = pending;
  const oldName = state.adopted.customName;
  const newName = pending.customName;
  const streakLabel = formatStreakLabel(state.adopted.streak);
  const bondVal = state.adopted.bond ?? 12;
  document.getElementById("replace-modal-title").textContent = t("replaceTitle", { oldName, newName });
  document.getElementById("replace-modal-body").textContent = t(
    state.waitlistEmail ? "replaceBodyWaitlist" : "replaceBody",
    { oldName, newName, streak: streakLabel, bond: bondVal }
  );
  const keepBtn = document.getElementById("btn-replace-keep");
  const confirmBtn = document.getElementById("btn-replace-confirm");
  keepBtn.textContent = t("btnKeepDog", { oldName });
  confirmBtn.textContent = t("btnSwitchDog", { newName });
  modal.hidden = false;
  keepBtn.focus();
}

function closeReplaceModal() {
  const modal = document.getElementById("replace-dog-modal");
  if (modal) modal.hidden = true;
  pendingReplaceAdoption = null;
}

function confirmAdoption(e) {
  e.preventDefault();
  const choice = getCurrentMatchChoice();
  if (!choice) return;
  const dog = resolveDogObj(choice.dog);
  const { plan } = choice;

  const customName = document.getElementById("adopt-name-input").value.trim() || dog.name;
  const morningTime = document.getElementById("adopt-am-time").value || "08:00";
  const eveningTime = document.getElementById("adopt-pm-time").value || "17:30";

  if (state.adopted) {
    if (state.adopted.dogId === dog.id && (state.adopted.disguisedLabel || null) === (dog.disguisedLabel || null)) {
      state.adopted.customName = customName;
      state.adopted.morningTime = morningTime;
      state.adopted.eveningTime = eveningTime;
      state.adopted.plan = plan;
      saveState();
      syncLandingResumeBtn();
      renderHome();
      showView("home");
      showToast(t("toastScheduleUpdated", { name: customName }));
      return;
    }
    openReplaceModal({ dog, plan, customName, morningTime, eveningTime });
    return;
  }

  finalizeAdoption({ dog, plan, customName, morningTime, eveningTime });
}

/* ---------- Home View ---------- */

function formatTime12(timeStr) {
  const [hStr, mStr] = (timeStr || "08:00").split(":");
  const h = Number(hStr);
  if (getLang() === "fr") return `${String(h).padStart(2, "0")} h ${mStr}`;
  if (getLang() === "zh") return `${String(h).padStart(2, "0")}:${mStr}`;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${ampm}`;
}

function getDogMoodLine(dog, adopted) {
  const name = adopted.customName;
  let line = dog.waitingLine;
  if (adopted.missedDays >= 2) line = dog.missed.day2;
  else if (adopted.missedDays === 1) line = dog.missed.day1;
  else if (adopted.mood === "happy") line = dog.happyLine;
  return line.replaceAll(dog.name, name);
}

function renderHome() {
  if (!state.adopted) return;
  const dog = resolveDogObj(state.adopted.dogId, state.adopted.disguisedLabel);
  const { customName, morningTime, eveningTime, plan, streak, bond, walksDone, missedDays, mood } = state.adopted;
  setDogPopTheme(dog);

  const dogCard = document.getElementById("home-dog-card");
  dogCard.classList.toggle("is-sleepy", missedDays > 0);

  const visualMood = missedDays > 0 ? "sleepy" : mood === "happy" ? "happy" : "waiting";
  const homeWrap = document.getElementById("home-dog-wrap");
  homeWrap.innerHTML = renderMascotVisual(dog, visualMood);
  applyNametagText(homeWrap, dog);
  document.getElementById("home-dog-name").textContent = customName;

  const pill = document.getElementById("home-mood-pill");
  if (missedDays >= 2) pill.textContent = t("moodMiss2");
  else if (missedDays === 1) pill.textContent = t("moodMiss1");
  else if (walksDone.am && walksDone.pm) pill.textContent = t("moodDone");
  else if (mood === "happy") pill.textContent = t("moodHappy");
  else pill.textContent = t("moodWait");

  document.getElementById("home-speech").textContent = getDogMoodLine(dog, state.adopted);
  document.getElementById("home-streak").textContent =
    streak === 1 ? t("statStreakUnit", { n: streak }) : t("statStreakUnits", { n: streak });
  document.getElementById("home-daily-goal").textContent = t("statMin", { n: plan.dailyMinutes });
  document.getElementById("home-bond-pct").textContent = `${bond}%`;
  document.getElementById("home-bond-fill").style.width = `${bond}%`;

  const slots = [
    { id: "am", title: t("walkAm"), time: formatTime12(morningTime), min: plan.morningMin, steps: plan.morningSteps, done: walksDone.am },
    { id: "pm", title: t("walkPm"), time: formatTime12(eveningTime), min: plan.eveningMin, steps: plan.eveningSteps, done: walksDone.pm }
  ];

  document.getElementById("home-walk-slots").innerHTML = slots
    .map(
      (s) => `
      <div class="walk-slot ${s.done ? "is-done" : ""}">
        <div>
          <div class="walk-slot-time">${s.time}</div>
          <div class="walk-slot-title">${s.title}</div>
          <div class="walk-slot-meta">${t("walkMeta", { min: s.min, steps: s.steps.toLocaleString() })}</div>
        </div>
        ${
          s.done
            ? `<span class="mood-pill" style="margin:0;">${t("walkDone")}</span>`
            : `<button type="button" class="btn btn-primary btn-sm" data-start-walk="${s.id}">${t("btnStartWalk")}</button>`
        }
      </div>`
    )
    .join("");

  document.getElementById("home-milestone-hint").textContent = `${t("milestonePrefix")} ${dog.milestones.day7}.`;
  document.getElementById("nudge-preview-slot").innerHTML = "";

  const shareTitle = document.getElementById("home-share-title");
  const shareSub = document.getElementById("home-share-sub");
  const shareBtn = document.getElementById("btn-home-to-share");
  const homeStage2List = document.getElementById("home-stage2-list");
  const homeFormWrap = document.getElementById("home-waitlist-form-wrap");
  const homeDoneWrap = document.getElementById("home-waitlist-done");
  if (shareTitle && shareSub && shareBtn) {
    if (state.waitlistEmail) {
      shareTitle.textContent = t("homeShareTitleDone", { name: customName });
      shareSub.textContent = t("homeShareSubDone", { name: customName });
      shareBtn.textContent = t("homeShareBtnDone");
      if (homeStage2List) homeStage2List.hidden = true;
      if (homeFormWrap) homeFormWrap.hidden = true;
      if (homeDoneWrap) {
        homeDoneWrap.hidden = false;
        homeDoneWrap.textContent = state.waitlistNotify
          ? t("waitlistDoneYes", { email: state.waitlistEmail, name: customName })
          : t("waitlistDoneNo", { email: state.waitlistEmail, name: customName });
      }
    } else {
      shareTitle.textContent = t("homeShareTitleWait", { name: customName });
      shareSub.textContent = t("homeShareSubWait");
      shareBtn.textContent = t("homeShareBtnWait");
      if (homeStage2List) homeStage2List.hidden = false;
      if (homeFormWrap) homeFormWrap.hidden = false;
      if (homeDoneWrap) homeDoneWrap.hidden = true;
    }
  }
}

function simulateMissedDay(days) {
  if (!state.adopted) return;
  state.adopted.missedDays = days;
  state.adopted.mood = "sleepy";
  state.adopted.walksDone = { am: false, pm: false };
  saveState();
  renderHome();
  showToast(days === 1 ? t("toastMiss1") : t("toastMiss2"));
}

function previewNotification() {
  if (!state.adopted) return;
  const dog = resolveDogObj(state.adopted.dogId, state.adopted.disguisedLabel);
  const slot = state.adopted.walksDone.am ? "evening" : "morning";
  const text = dog.nudges[slot].replaceAll(dog.name, state.adopted.customName);

  document.getElementById("nudge-preview-slot").innerHTML = `
    <div class="nudge-preview" role="status">
      <div class="nudge-icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="9" r="2.2"/><circle cx="12" cy="6.2" r="2.2"/><circle cx="17" cy="9" r="2.2"/><path d="M12 11.4c-3 0-5.6 2.4-5.6 5.1 0 1.8 1.5 3 3.3 3 .9 0 1.6-.4 2.3-.4s1.4.4 2.3.4c1.8 0 3.3-1.2 3.3-3 0-2.7-2.6-5.1-5.6-5.1z"/></svg>
      </div>
      <div class="nudge-body">
        <div class="nudge-head"><strong>LEASH</strong><span>${t("nudgeNow")}</span></div>
        <div>${text}</div>
      </div>
    </div>`;
}

/* ---------- Active Walk ---------- */

function startWalk(slot) {
  if (!state.adopted) return;
  const plan = state.adopted.plan;
  const targetSteps = slot === "am" ? plan.morningSteps : plan.eveningSteps;
  const targetMin = slot === "am" ? plan.morningMin : plan.eveningMin;

  state.activeWalk = {
    slot,
    targetSteps,
    steps: 0,
    targetMin,
    sniffCount: 0
  };
  saveState();
  renderWalk();
  showView("walk");
}

function renderWalk() {
  if (!state.adopted || !state.activeWalk) return;
  const dog = resolveDogObj(state.adopted.dogId, state.adopted.disguisedLabel);
  const { slot, targetSteps, steps, targetMin, sniffCount = 0 } = state.activeWalk;
  const pct = Math.min(1, steps / Math.max(1, targetSteps));
  const estMin = Math.round(pct * targetMin);

  document.getElementById("walk-title").textContent = t(slot === "am" ? "walkTitleAm" : "walkTitlePm", {
    name: state.adopted.customName
  });
  const walkWrap = document.getElementById("walk-dog-wrap");
  walkWrap.innerHTML = renderMascotVisual(dog, "happy");
  applyNametagText(walkWrap, dog);
  document.getElementById("walk-steps").textContent = `${steps.toLocaleString()} / ${targetSteps.toLocaleString()}`;
  document.getElementById("walk-time").textContent = `${estMin} / ${targetMin} min`;
  document.getElementById("walk-pct").textContent = `${Math.round(pct * 100)}%`;

  const ring = document.getElementById("walk-ring-progress");
  ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - pct)}`;

  const entries = [t("walkStartLine", { name: state.adopted.customName, vibe: dog.walkVibe })];
  for (let i = 0; i < sniffCount; i++) {
    entries.push(dog.sniffStops[i % dog.sniffStops.length].replaceAll(dog.name, state.adopted.customName));
  }

  document.getElementById("sniff-log-list").innerHTML = entries
    .slice()
    .reverse()
    .map((entry) => `<div class="sniff-entry">${entry}</div>`)
    .join("");
}

function triggerNextSniff() {
  if (!state.adopted || !state.activeWalk) return;
  state.activeWalk.sniffCount = (state.activeWalk.sniffCount || 0) + 1;
  saveState();
  renderWalk();
}

function addWalkSteps(delta) {
  if (!state.adopted || !state.activeWalk) return;
  state.activeWalk.steps = Math.min(state.activeWalk.targetSteps, state.activeWalk.steps + delta);
  if ((state.activeWalk.sniffCount || 0) < 3 && Math.random() > 0.25) triggerNextSniff();
  else {
    saveState();
    renderWalk();
  }
  if (state.activeWalk.steps >= state.activeWalk.targetSteps) setTimeout(finishWalk, 360);
}

function finishWalk() {
  if (!state.adopted || !state.activeWalk) return;
  const slot = state.activeWalk.slot;

  const wasBothDone = state.adopted.walksDone.am && state.adopted.walksDone.pm;
  state.adopted.walksDone[slot] = true;
  state.adopted.missedDays = 0;
  state.adopted.mood = "happy";
  state.adopted.bond = Math.min(100, state.adopted.bond + 12);

  if (!wasBothDone && (state.adopted.streak === 0 || (state.adopted.walksDone.am && state.adopted.walksDone.pm))) {
    state.adopted.streak += 1;
  }

  state.activeWalk = null;
  saveState();
  renderHome();
  showView("home");
  showToast(t("toastWalkDone", { name: state.adopted.customName }));
  trackEvent("event/walk-completed", "Demo walk completed");
}

/* ---------- Live Language Re-render ---------- */

function handleLanguageChange(newLang) {
  setLang(newLang);
  applyStaticTranslations();
  renderLandingRoster();
  if (state.view === "quiz") renderQuestion();
  else if (state.view === "honorary") renderHonoraryPicker();
  else if (state.view === "reveal" && state.match) renderReveal();
  else if (state.view === "adopt" && state.match) {
    const choice = getCurrentMatchChoice();
    const dog = resolveDogObj(choice.dog);
    document.getElementById("adopt-bubble").textContent = dog.bubbleQuote;
    updateAdoptPledge();
  } else if (state.view === "home" && state.adopted) renderHome();
  else if (state.view === "walk" && state.adopted && state.activeWalk) renderWalk();
  trackEvent(`event/lang/${newLang}`, `Language switched to ${newLang}`);
}

/* ---------- Events ---------- */

function bindEvents() {
  document.getElementById("lang-select").addEventListener("change", (e) => {
    handleLanguageChange(e.target.value);
  });

  document.getElementById("brand-btn").addEventListener("click", () => {
    renderInlineQ1();
    showView("landing");
  });
  document.getElementById("nav-quiz").addEventListener("click", () => {
    if (state.view === "landing") {
      document.getElementById("inline-q1-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      startQuiz();
    }
  });
  document.getElementById("nav-home").addEventListener("click", () => {
    renderHome();
    showView("home");
  });

  document.getElementById("btn-start-quiz-bottom").addEventListener("click", () => {
    if (state.view === "landing") {
      document.getElementById("inline-q1-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      startQuiz();
    }
  });
  document.getElementById("btn-resume-dog").addEventListener("click", () => {
    renderHome();
    showView("home");
  });

  const inlineOpts = document.getElementById("inline-q1-options");
  if (inlineOpts) {
    inlineOpts.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-inline-opt]");
      if (!btn) return;
      selectInlineQ1(Number(btn.dataset.inlineOpt));
    });
  }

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
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const num = Number(e.key);
    if (num < 1 || num > 6) return;
    if (state.view === "landing") {
      const q1 = QUESTIONS[0];
      if (q1 && q1.options[num - 1]) selectInlineQ1(num - 1);
    } else if (state.view === "quiz") {
      const q = QUESTIONS[state.qIndex];
      if (q && q.options[num - 1]) selectOption(num - 1);
    }
  });

  document.getElementById("btn-honorary-back")?.addEventListener("click", () => {
    state.qIndex = QUESTIONS.length - 1;
    renderQuestion();
    showView("quiz");
  });

  document.getElementById("honorary-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-honorary-id]");
    if (!btn) return;
    selectHonoraryPet(btn.dataset.honoraryId, null, false);
  });

  document.getElementById("honorary-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("honorary-input");
    const raw = input?.value || "";
    const res = resolveHonoraryPet(raw);
    selectHonoraryPet(res.id, res.disguisedLabel, res.matchedKeyword);
  });

  document.getElementById("name-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-pick-name]");
    if (!chip) return;
    state.chosenName = chip.dataset.pickName;
    saveState();
    renderReveal();
  });

  document.getElementById("btn-reroll").addEventListener("click", () => {
    const choice = getCurrentMatchChoice();
    if (choice?.dog?.isHonorary) {
      renderHonoraryPicker();
      showView("honorary");
      return;
    }
    if (!state.match || state.usedReroll) return;
    state.usedReroll = true;
    state.showingRunnerUp = true;
    state.chosenName = state.match.runnerUp.dog.name;
    saveState();
    renderReveal();
    showToast(t("toastReroll"));
    trackEvent("event/reroll-used", "Reroll used");
  });

  const rerollHintBtn = document.getElementById("reroll-hint");
  if (rerollHintBtn) {
    rerollHintBtn.addEventListener("click", () => {
      document.getElementById("btn-reroll")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const downloadIcsBtn = document.getElementById("btn-download-ics");
  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener("click", handleDownloadIcs);
  }

  document.getElementById("btn-scroll-share").addEventListener("click", () => {
    document.getElementById("share-section").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("btn-retake").addEventListener("click", startQuiz);
  document.getElementById("btn-adopt-cta").addEventListener("click", openAdopt);

  const stage2Cta = document.getElementById("btn-stage2-cta");
  if (stage2Cta) {
    stage2Cta.addEventListener("click", () => {
      if (state.view === "landing") {
        document.getElementById("inline-q1-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        startQuiz();
      }
    });
  }

  const nativeShareTop = document.getElementById("btn-native-share-top");
  if (nativeShareTop) {
    nativeShareTop.addEventListener("click", () => handleNativeShare("top"));
  }
  const nativeShareBot = document.getElementById("btn-native-share");
  if (nativeShareBot) {
    nativeShareBot.addEventListener("click", () => handleNativeShare("share-card"));
  }
  const copyLinkBtn = document.getElementById("btn-copy-link");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", handleCopyLink);
  }

  document.getElementById("btn-download-card").addEventListener("click", () => {
    const choice = getCurrentMatchChoice();
    if (!choice) return;
    downloadCanvasPng(document.getElementById("share-card-canvas"), `leash-match-${choice.dog.id}-${getLang()}.png`);
    showToast(t("toastDownload"));
    trackEvent("event/card-downloaded", `Card downloaded (${choice.dog.id}, ${getLang()})`);
    trackCampaignEvent("downloaded", `Card downloaded (${activeCampaignSrc})`);
  });

  const topCopyBtn = document.getElementById("btn-copy-reply-top");
  if (topCopyBtn) {
    topCopyBtn.addEventListener("click", () => {
      handleCopyReply({
        btn: topCopyBtn,
        fallbackWrap: document.getElementById("reply-fallback-top-wrap"),
        fallbackInput: document.getElementById("reply-fallback-top-input"),
        placement: "top"
      });
    });
  }

  document.getElementById("btn-copy-caption").addEventListener("click", () => {
    handleCopyReply({
      btn: document.getElementById("btn-copy-caption"),
      fallbackWrap: document.getElementById("reply-fallback-wrap"),
      fallbackInput: document.getElementById("reply-fallback-input"),
      placement: "share-card"
    });
  });

  document.getElementById("btn-post-x").addEventListener("click", () => {
    const choice = getCurrentMatchChoice();
    if (!choice) return;
    const locDog = resolveDogObj(choice.dog);
    const locChoice = locDog.isHonorary ? { ...choice, dog: locDog } : choice;
    const url = getPublicShareUrl();
    const text = buildShareCaption(locChoice, getActiveDisplayName(locDog), url);
    trackEvent("event/post-x-clicked", `Post on X (${locDog.id}, ${getLang()})`);
    trackCampaignEvent("post-x", `Post on X (${activeCampaignSrc})`);
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });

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

  async function submitWaitlistForm(e, emailInputId, notifyInputId, surface) {
    e.preventDefault();
    const form = e.currentTarget;
    const submitBtn = form.querySelector('button[type="submit"]');
    const email = document.getElementById(emailInputId).value.trim();
    const notifyOnLaunch = Boolean(document.getElementById(notifyInputId)?.checked);
    if (!email || !email.includes("@")) {
      showToast(t("toastInvalidEmail"));
      return;
    }

    const choice = getCurrentMatchChoice();
    const payload = {
      email,
      notifyOnLaunch,
      lang: getLang(),
      dog: choice?.dog?.id || state.adopted?.dogId || null,
      chosenName: state.adopted?.customName || (choice ? getActiveDisplayName(choice.dog) : null),
      campaignSrc: activeCampaignSrc || null,
      waitlistSurface: surface,
      source: "leash-quiz-stage-a",
      submittedAt: new Date().toISOString()
    };

    if (WAITLIST_ENDPOINT) {
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = t("waitlistSaving");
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
        showToast(t("toastWaitlistErr"));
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
    if (state.match) renderReveal();
    if (state.adopted) renderHome();
    trackEvent("event/waitlist-submitted", notifyOnLaunch ? `Waitlist (${getLang()}, ${surface}, opt-in)` : `Waitlist (${getLang()}, ${surface}, no email)`);
    trackCampaignEvent("waitlist", `Waitlist (${activeCampaignSrc}, ${surface})`);
    showToast(WAITLIST_ENDPOINT ? t("toastWaitlistOk") : t("toastWaitlistLocal"));
  }

  document.getElementById("waitlist-form").addEventListener("submit", (e) => {
    submitWaitlistForm(e, "waitlist-email", "waitlist-notify", "reveal");
  });
  const homeWaitlistForm = document.getElementById("home-waitlist-form");
  if (homeWaitlistForm) {
    homeWaitlistForm.addEventListener("submit", (e) => {
      submitWaitlistForm(e, "home-waitlist-email", "home-waitlist-notify", "home");
    });
  }

  document.getElementById("adopt-name-input").addEventListener("input", updateAdoptPledge);
  document.getElementById("adopt-form").addEventListener("submit", confirmAdoption);
  document.getElementById("btn-adopt-back").addEventListener("click", () => showView("reveal"));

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
    state.adopted.missedDays = 0;
    state.adopted.mood = "waiting";
    state.adopted.walksDone = { am: false, pm: false };
    saveState();
    renderHome();
    showToast(t("toastResetDay"));
  });
  document.getElementById("btn-new-dog").addEventListener("click", () => {
    const keepName = state.adopted ? state.adopted.customName : "";
    startQuiz();
    if (keepName) showToast(t("toastDogSafe", { name: keepName }));
  });

  const replaceModal = document.getElementById("replace-dog-modal");
  const keepBtn = document.getElementById("btn-replace-keep");
  const confirmReplaceBtn = document.getElementById("btn-replace-confirm");
  if (keepBtn) {
    keepBtn.addEventListener("click", () => {
      closeReplaceModal();
      renderHome();
      showView("home");
    });
  }
  if (confirmReplaceBtn) {
    confirmReplaceBtn.addEventListener("click", () => {
      const next = pendingReplaceAdoption;
      closeReplaceModal();
      if (next) finalizeAdoption(next);
    });
  }
  if (replaceModal) {
    replaceModal.addEventListener("click", (e) => {
      if (e.target === replaceModal) closeReplaceModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && replaceModal && !replaceModal.hidden) {
      closeReplaceModal();
    }
  });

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
  const { lang } = detectInitialLang();
  setLang(lang);
  detectCampaignSrc();
  applyStaticTranslations();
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

  const autoMsg = consumeAutoDetectedToast();
  if (autoMsg) {
    setTimeout(() => showToast(autoMsg), 450);
  }
}

boot();
