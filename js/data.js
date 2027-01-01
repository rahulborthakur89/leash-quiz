/* Leash — Quiz questions, dog dossiers, and copy rules
   Source of truth: leash_quiz_and_dogs.md */

export const TRAITS = ["energy", "morning", "routine", "social", "sass"];

export const REASON_COPY = {
  no_space: "No landlord approval required. Just two walks and a spot on your rug.",
  no_time: "Built for real schedules — short, honest loops that fit between everything else.",
  allergies: "All the loyalty by the door. No shedding, sneezing, or couch hair.",
  not_ready: "Try the daily rhythm before the vet bills and 12-year promise.",
  dreaming: "A gentle way to keep a dog in your mornings again, at your own pace."
};

export const BASELINE_PLANS = {
  low: {
    label: "Desk-to-kitchen starter",
    currentSteps: 2000,
    dailyMinutes: 20,
    dailySteps: 2400,
    morningMin: 10,
    eveningMin: 10,
    stretchPct: 20,
    note: "Soft +20% stretch so Day 1 feels genuinely winnable."
  },
  light: {
    label: "Steady beginner",
    currentSteps: 4000,
    dailyMinutes: 35,
    dailySteps: 4600,
    morningMin: 15,
    eveningMin: 20,
    stretchPct: 15,
    note: "+15% over your current errand pace — split into two manageable loops."
  },
  moderate: {
    label: "Consistent walker",
    currentSteps: 6500,
    dailyMinutes: 60,
    dailySteps: 7500,
    morningMin: 25,
    eveningMin: 35,
    stretchPct: 15,
    note: "+15% stretch to turn one good walk into a real morning/evening anchor."
  },
  active: {
    label: "Already on the move",
    currentSteps: 9000,
    dailyMinutes: 85,
    dailySteps: 10500,
    morningMin: 35,
    eveningMin: 50,
    stretchPct: 17,
    note: "+17% nudge with real structure so walks feel purposeful, not endless."
  }
};

export const QUESTIONS = [
  {
    id: "respect",
    prompt: "Pick the dog energy you secretly respect most.",
    hint: "First one — trust your gut.",
    options: [
      { key: "A", label: "Unbothered professional napper", sub: "High comfort, unbothered pace", weights: { energy: -2, sass: 1 } },
      { key: "B", label: "Enthusiastic optimist who likes everyone", sub: "Treats Tuesdays like holidays", weights: { social: 3, sass: -2 } },
      { key: "C", label: "Weirdly smart, slightly judgmental", sub: "Has strong opinions about your habits", weights: { sass: 3, routine: 1 } },
      { key: "D", label: "Loyal shadow who just wants your routine", sub: "Same door, same time, every day", weights: { routine: 3, social: 0 } }
    ]
  },
  {
    id: "mornings",
    prompt: "What do your weekday mornings honestly look like?",
    hint: "Answer for Tuesday, not the idealized version of you.",
    options: [
      { key: "A", label: "Up early, coffee in hand, quiet streets", sub: "Morning is my best hour", weights: { morning: 3, routine: 2 } },
      { key: "B", label: "Same alarm, slightly rushed, autopilot", sub: "Predictable, if not graceful", weights: { morning: 1, routine: 2 } },
      { key: "C", label: "Snooze-button negotiator", sub: "Every extra 9 minutes counts", weights: { morning: -2, routine: 0 } },
      { key: "D", label: "Chaotic — every morning hits different", sub: "No two weeks look the same", weights: { morning: -1, routine: -3 } }
    ]
  },
  {
    id: "sunday",
    prompt: "Pick your ideal Sunday afternoon.",
    hint: "No errands, no obligations.",
    options: [
      { key: "A", label: "Slow wander down a street I haven't tried", sub: "Notice gardens, bakeries, weird mailboxes", weights: { social: 3, energy: -1 } },
      { key: "B", label: "Long brisk loop with headphones", sub: "Clear my head, keep moving", weights: { energy: 3, social: -2 } },
      { key: "C", label: "Couch, blanket, maybe one trip for food", sub: "Elite horizontal recovery", weights: { energy: -3, social: -1 } },
      { key: "D", label: "Meeting friends outside or hitting a busy park", sub: "Energy from being around people", weights: { social: 2, energy: 1 } }
    ]
  },
  {
    id: "baseline",
    prompt: "On a normal weekday, how much are you actually walking right now?",
    hint: "We use this to stretch you gently — never to trap you on the couch.",
    options: [
      { key: "A", label: "Mostly desk-to-kitchen", sub: "Roughly 15 min / ~2,000 steps", baseline: "low" },
      { key: "B", label: "Errands and short breaks", sub: "Roughly 30 min / ~4,000 steps", baseline: "light" },
      { key: "C", label: "One decent walk most days", sub: "Roughly 50 min / ~6,500 steps", baseline: "moderate" },
      { key: "D", label: "Already moving a lot", sub: "70+ min / 9,000+ steps", baseline: "active" }
    ]
  },
  {
    id: "nudge",
    prompt: "When you skip a walk, what actually gets you off the couch?",
    hint: "Be honest about which voice works on you.",
    options: [
      { key: "A", label: "A warm nudge: “No rush, even 10 minutes helps.”", sub: "Kindness beats pressure every time", weights: { sass: -3, routine: 1 } },
      { key: "B", label: "Dramatic silence and side-eye across the room", sub: "Gentle judgment works surprisingly well", weights: { sass: 2, routine: 1 } },
      { key: "C", label: "Playful chaos: “If you don't move, I will.”", sub: "A little urgency wakes me up", weights: { sass: 3, energy: 2 } },
      { key: "D", label: "Just knowing someone is quietly waiting", sub: "Showing up matters more than pep talks", weights: { sass: -1, routine: 3 } }
    ]
  },
  {
    id: "pace",
    prompt: "What's your walking pace when nobody's watching?",
    hint: "Imagine a solo loop around your neighborhood.",
    options: [
      { key: "A", label: "Stop at every interesting thing; no hurry", sub: "Time outside matters more than speed", weights: { energy: -2, social: 3 } },
      { key: "B", label: "Steady cruise — enjoy the air, keep moving", sub: "Unhurried, consistent rhythm", weights: { energy: 1, social: 1 } },
      { key: "C", label: "Purposeful stride — point A to point B", sub: "Give me a loop and let me finish it", weights: { energy: 3, social: -2 } },
      { key: "D", label: "One fast burst, then immediately ready to sit", sub: "Short sprint, elite cooldown", weights: { energy: 1, social: -1 }, burst: true }
    ]
  },
  {
    id: "reason",
    prompt: "Why don't you have a dog right now?",
    hint: "Last one — no judgment, this just shapes your match card.",
    options: [
      { key: "A", label: "Apartment or landlord says no", sub: "Thin walls, small square footage, lease rules", reason: "no_space" },
      { key: "B", label: "Busy or unpredictable hours", sub: "Work, commuting, travel, or parenting", reason: "no_time" },
      { key: "C", label: "Allergies, partner, or roommates", sub: "Not everyone in the house is on board", reason: "allergies" },
      { key: "D", label: "Not ready for the real-world commitment", sub: "Cost, vet bills, or timing", reason: "not_ready" },
      { key: "E", label: "Still missing an old dog — or just dreaming", sub: "Already have one, or just here for the vibe", reason: "dreaming" },
      { key: "F", label: "Not really a dog person", sub: "Fair — pick an honorary dog instead", reason: "not_dog_person", honoraryTrigger: true }
    ]
  }
];

export const DOGS = [
  {
    id: "barnaby",
    name: "Barnaby",
    pronounObj: "him",
    altNames: ["Barnaby", "Otis", "Milo"],
    breed: "Senior Beagle",
    age: "9 yrs",
    image: "assets/barnaby.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#E15F4E",
    popSoft: "#FCE8E4",
    collarName: "Coral red",
    traitChips: ["Gentle", "Food-motivated", "Stubborn in a charming way"],
    bubbleQuote: "I have been practicing sitting by doors my whole life.",
    tagline: "Unbothered nose-first philosopher.",
    shareHook: "You got adopted by a stubborn senior beagle who treats every lamppost like breaking news.",
    traits: { energy: 2, morning: 3, routine: 3, social: 5, sass: 3 },
    burst: false,
    paceModifier: "sniff",
    walkVibe: "Two slow, curious sniff walks — pace is negotiable, smells are not.",
    backstory:
      "Barnaby is 9, slightly grey around the muzzle, and deeply committed to doing errands at 1.4 mph. He has seen things. Mostly snacks. He is looking for a warm doormat and someone who stops for every important smell.",
    sniffStops: [
      "Barnaby froze in front of a cedar hedge for 90 seconds. Something legendary happened here last Tuesday.",
      "A bakery vent just opened down the block. Negotiations are ongoing.",
      "He insists on sniffing the same hydrant twice. Second draft, probably.",
      "Stopped to inspect a damp maple leaf like it owed him money."
    ],
    nudges: {
      morning: "7:15 a.m. Barnaby checked the window twice. Short loop, maximum sniffing.",
      evening: "Evening edition of the neighborhood news just dropped. Leash is by the door."
    },
    missed: {
      day1: "Barnaby sighed so loud the couch shifted. He's curled up in a tight bagel. Tomorrow's walk still counts.",
      day2: "He moved his chin onto your sneaker and kept both eyes open. Whenever you're ready, we'll start small."
    },
    waitingLine: "By the door, nose pressed toward the crack under the frame. Ready for a slow sniff loop.",
    happyLine: "Tail sweeping slowly left to right. Best investigative walk all week.",
    milestones: {
      day7: "Ear-flop greeting unlocked on open",
      day30: "Weekly “Top Sniff Report” of your favorite blocks"
    }
  },
  {
    id: "waffles",
    name: "Waffles",
    pronounObj: "him",
    altNames: ["Waffles", "Barney", "Biscuit"],
    breed: "Pug",
    age: "5 yrs",
    image: "assets/waffles.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#D96B4A",
    popSoft: "#FAE8DF",
    collarName: "Coral bandana",
    traitChips: ["Nap enthusiast", "Snack negotiator", "Tiny dramatic icon"],
    bubbleQuote: "Even I got off the couch. Your turn.",
    tagline: "Dramatic couch supervisor with standards.",
    shareHook: "You got adopted by a pug who takes naps professionally — and still refuses to let you skip both walks.",
    traits: { energy: 1, morning: 2, routine: 3, social: 4, sass: 4 },
    burst: false,
    paceModifier: "sniff",
    walkVibe: "Short, doable loops built for easy wins and high comedy.",
    backstory:
      "Waffles believes hallways are long enough, stairs are rude, and rain is a personal attack. Yet every morning and evening he dutifully waddles to the doormat, because somebody has to keep you from turning into furniture.",
    sniffStops: [
      "Waffles stopped to make direct eye contact with a pigeon. Nobody blinked.",
      "Slight breeze detected. Waffles rotated his ears back into sport mode.",
      "Passed a neighbor. Waffles snorted like he's known them for six years.",
      "Paused halfway up a gentle curb to review his contract."
    ],
    nudges: {
      morning: "Even Waffles got up. Your turn — 10 minutes around the block, no running.",
      evening: "Sunset waddle? Waffles is already wheezing with optimism."
    },
    missed: {
      day1: "Waffles spent the evening dramatically staring at the empty leash. Still loves you. Still expects snacks.",
      day2: "He's tucked under a blanket like a warm potato. One tiny block resets the whole mood."
    },
    waitingLine: "Waddled to the doormat with one raised eyebrow. Not moving until you grab your shoes.",
    happyLine: "Maximum curling of the cinnamon-roll tail. You earned couch privileges too.",
    milestones: {
      day7: "Dramatic pre-walk tippy-tap unlocked",
      day30: "Weather reactions (raincoat sass vs. sunny strut)"
    }
  },
  {
    id: "kip",
    name: "Kip",
    pronounObj: "him",
    altNames: ["Kip", "Scout", "Dash"],
    breed: "Border Collie",
    age: "3 yrs",
    image: "assets/kip.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#4D90C4",
    popSoft: "#E3EFF8",
    collarName: "Sky blue",
    traitChips: ["On-time legend", "Brisk walker", "Overqualified manager"],
    bubbleQuote: "Walk #1 is on the calendar. Shoes on.",
    tagline: "Overqualified project manager in a fur coat.",
    shareHook: "You got adopted by a border collie who will quietly rearrange your entire evening if you skip.",
    traits: { energy: 5, morning: 4, routine: 5, social: 2, sass: 4 },
    burst: false,
    paceModifier: "brisk",
    walkVibe: "Structured, brisk loops with tiny daily missions (new turn, steady middle).",
    backstory:
      "Kip doesn't just want a walk — he wants a mission. He knows what time you usually leave down to the minute, prefers brisk loops with a purpose, and looks gently betrayed when you take a quick scroll instead of grabbing the leash.",
    sniffStops: [
      "Kip spotted a squirrel 80 meters away and drafted a three-step plan. You kept walking.",
      "New turn unlocked. Kip trotted ahead like he owns this block now.",
      "Clean pace through that whole stretch. No hesitation — Kip approves.",
      "Briefly checked the intersection like a crossing guard on double overtime."
    ],
    nudges: {
      morning: "7:00 a.m. Kip is already sitting straight as a signpost. You know the drill.",
      evening: "Walk #2 is on the calendar. Let's knock it out before the day wins."
    },
    missed: {
      day1: "Kip lined up all three shoes neatly by the door and lay down behind them. Subtle.",
      day2: "He's resting his chin on the edge of the desk, waiting for orders. Even a 10-minute reset clears the board."
    },
    waitingLine: "Sitting laser-straight beside the hallway clock. Today's mission is ready whenever you are.",
    happyLine: "Mission logged ahead of schedule. Kip looks deeply satisfied with your work ethic.",
    milestones: {
      day7: "On-time departure bonus (leave within 30 min of schedule)",
      day30: "“Trail Captain” route streaks & brisk-day badges"
    }
  },
  {
    id: "sunny",
    name: "Sunny",
    pronounObj: "him",
    altNames: ["Sunny", "Honey", "Clover"],
    breed: "Golden Retriever",
    age: "4 yrs",
    image: "assets/sunny.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#E09B33",
    popSoft: "#FCF0D6",
    collarName: "Sage green",
    traitChips: ["Pure optimist", "Stick collector", "Always cheering"],
    bubbleQuote: "You showed up, so today is already the best day.",
    tagline: "Relentless optimist who thinks you're brilliant.",
    shareHook: "You got adopted by a golden retriever who treats a Tuesday loop around the block like a trip to the beach.",
    traits: { energy: 4, morning: 4, routine: 4, social: 5, sass: 1 },
    burst: false,
    paceModifier: "standard",
    walkVibe: "Encouraging, upbeat walks for people who shut down when apps use guilt.",
    backstory:
      "Sunny's philosophy is simple: you showed up, so today is already the best day of the week. No sarcasm, no attitude — just a warm tail thump every morning and genuine delight when you actually follow through.",
    sniffStops: [
      "Sunny found a completely ordinary stick and carried it with executive pride for two blocks.",
      "A stranger smiled across the street. Sunny has decided they are best friends.",
      "Gentle sunlight hit the sidewalk. Sunny slowed down just to walk in it.",
      "Stopped to admire a golden dandelion like it won a prize."
    ],
    nudges: {
      morning: "Good morning! Sunny's ears are perked — no pressure, just fresh air together.",
      evening: "Long day? Sunny saved you the good side of the sidewalk."
    },
    missed: {
      day1: "Sunny rested his head on your knee and wagged once, slowly. No lecture — just hoping for tomorrow.",
      day2: "He brought over his favorite battered tennis ball and dropped it gently. Quick 10 minutes today?"
    },
    waitingLine: "Whole body wagging just because you looked toward your jacket.",
    happyLine: "Still holding the stick. Officially the best walk since yesterday's best walk.",
    milestones: {
      day7: "“Best Walk Ever” postcard note after each walk",
      day30: "Remembers your favorite time of day & celebrates quiet streaks"
    }
  },
  {
    id: "mochi",
    name: "Mochi",
    pronounObj: "her",
    altNames: ["Mochi", "Yuzu", "Pepper"],
    breed: "Shiba Inu",
    age: "4 yrs",
    image: "assets/mochi.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#DE8340",
    popSoft: "#FCEBDD",
    collarName: "Charcoal navy",
    traitChips: ["Dry humor", "Quietly loyal", "Respects receipts"],
    bubbleQuote: "I'm not begging. I just happen to be near the door.",
    tagline: "Independent spirit. Respects receipts.",
    shareHook: "You got adopted by a shiba inu who isn't mad you skipped — just quietly keeping score.",
    traits: { energy: 3, morning: 2, routine: 4, social: 2, sass: 5 },
    burst: false,
    paceModifier: "standard",
    walkVibe: "Calm, autonomous loops with dry humor — skip the bubbly wellness clichés.",
    backstory:
      "Mochi acts like she barely needs you, right up until you miss your regular walk window. She hates being rushed, dislikes fake enthusiasm, and loves people who quietly keep their word day after day.",
    sniffStops: [
      "Mochi paused on the corner, judged the wind direction, and picked the route herself.",
      "Another dog tried to say hi. Mochi politely looked at the horizon.",
      "You hit your exact evening window. Mochi gave one tiny nod of mutual respect.",
      "Examined a parked bicycle with mild suspicion before moving on."
    ],
    nudges: {
      morning: "Mochi isn't asking twice. Okay, maybe once — she's by the door.",
      evening: "Your evening appointment with the sidewalk is open. Noted either way."
    },
    missed: {
      day1: "Mochi is facing the wall from the far end of the sofa. Classic airplane ears. Still here tomorrow.",
      day2: "She glanced at the door, then back at you. Calm as ever. Ready whenever you lace up."
    },
    waitingLine: "Standing neatly by the door, pretending she just happened to be in the hallway.",
    happyLine: "Tiny dignified nod. You maintained your side of the agreement.",
    milestones: {
      day7: "Unlocks the rare “voluntary head lean”",
      day30: "Dry, affectionate status notes proving you won her over"
    }
  },
  {
    id: "sable",
    name: "Sable",
    pronounObj: "her",
    altNames: ["Sable", "Olive", "Junie"],
    breed: "Retired Greyhound",
    age: "6 yrs",
    image: "assets/sable.jpg",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#4E8573",
    popSoft: "#E3F0EB",
    collarName: "Eucalyptus",
    traitChips: ["Couch aristocrat", "Apartment pro", "Sprint then snooze"],
    bubbleQuote: "One crisp loop outside, then 22 hours of elite lounging.",
    tagline: "45-mph soul trapped in a weighted blanket.",
    shareHook: "You got adopted by a retired greyhound — one crisp loop outside, then 22 hours of elite lounging.",
    traits: { energy: 2, morning: 3, routine: 3, social: 2, sass: 2 },
    burst: true,
    paceModifier: "burst",
    walkVibe: "One crisp morning loop + one short sunset stretch. Graceful, low chatter.",
    backstory:
      "Sable used to be fast for a living. Now she's an apartment-sized aristocrat who sleeps upside down, appreciates one clean stride outside, and never begs for chaos. Built for busy people who thrive on short, focused outings.",
    sniffStops: [
      "Sable stepped elegantly around a puddle like it insulted her lineage.",
      "Caught a breeze on the straightaway — briefly remembered she's aerodynamic.",
      "Back on the rug inside three minutes of returning. World-class recovery.",
      "Paused gracefully under a streetlamp for a calm evening check."
    ],
    nudges: {
      morning: "Sable slid one long leg off the couch. Basically a standing ovation — let's go.",
      evening: "Short sunset loop, then straight back to doing nothing. Ideal deal."
    },
    missed: {
      day1: "Sable didn't complain — she just curled into an impossibly small croissant and waited for dusk.",
      day2: "She popped her ears up when you stood near the hallway. A quick turn around the block is plenty."
    },
    waitingLine: "Quietly stretched toward the coat rack with gentle amber eyes. Ready for a crisp loop.",
    happyLine: "Collapsing gracefully onto the rug. Optimal afternoon achieved.",
    milestones: {
      day7: "Unlocks the classic greyhound “lean against your shins”",
      day30: "Quiet, poetic weather notes for evening walks"
    }
  }
];
