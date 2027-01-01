/* Leash — Honorary Dogs Easter egg (Marmalade, Chomp, Boots, Puddles + cardboard-sign Barnaby)
   Purely client-side keyword routing, zero backend/AI cost, sanitized cardboard stamp. */

import { getLang } from "./i18n/index.js?v=13";

export const HONORARY_IDS = ["marmalade", "chomp", "boots", "puddles"];
export const DISGUISE_ID = "barnaby_disguise";

const BLOCKED_SUBSTRINGS = [
  "fuck", "shit", "bitch", "cunt", "dick", "cock", "pussy", "slut", "whore",
  "nigg", "fagg", "rape", "nazi", "hitler", "porn", "sex", "penis", "vagina",
  "asshole", "bastard", "motherf", "kill", "suicid", "dead", "murder",
  "merde", "putain", "salope", "connard", "encul", "nique",
  "mierda", "puta", "pendej", "coño", "cabron", "verga", "joder",
  "操", "傻逼", "尼玛", "死"
];

const KEYWORD_MAP = [
  {
    id: "marmalade",
    words: [
      "cat", "cats", "kitty", "kitten", "feline", "tabby", "calico", "siamese", "meow", "neko",
      "chat", "chaton", "minou", "gato", "gata", "gatito", "michi", "猫", "猫咪", "小猫", "橘猫"
    ]
  },
  {
    id: "chomp",
    words: [
      "dino", "dinosaur", "dinosaurs", "t-rex", "trex", "tyrannosaurus", "raptor", "stego",
      "triceratops", "dragon", "godzilla", "dinosaure", "dinosaurio", "恐龙", "霸王龙", "龙"
    ]
  },
  {
    id: "boots",
    words: [
      "alligator", "gator", "croc", "crocodile", "caiman", "lizard", "iguana", "gecko",
      "turtle", "tortoise", "reptile", "frog", "toad", "croco", "cocodrilo",
      "lagarto", "tortuga", "rana", "鳄鱼", "蜥蜴", "乌龟", "青蛙"
    ]
  },
  {
    id: "puddles",
    words: [
      "duck", "duckling", "goose", "swan", "bird", "birb", "penguin", "chicken", "pigeon",
      "owl", "crow", "parrot", "canard", "oie", "oiseau", "pingouin", "poule", "pato",
      "ganso", "pajaro", "pinguino", "pollo", "鸭", "鸭子", "小鸭", "企鹅", "鹅", "鸟"
    ]
  }
];

const BASE_META = {
  marmalade: {
    id: "marmalade",
    isHonorary: true,
    image: "assets/honorary/marmalade.jpg",
    pronounObj: "her",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#D97C3A",
    popSoft: "#FAECE0",
    traits: { energy: 1, morning: 1, routine: 2, social: 1, sass: 5 },
    burst: false,
    paceModifier: "sniff"
  },
  chomp: {
    id: "chomp",
    isHonorary: true,
    image: "assets/honorary/chomp.jpg",
    pronounObj: "him",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#E15F4E",
    popSoft: "#FCE8E4",
    traits: { energy: 4, morning: 3, routine: 4, social: 3, sass: 4 },
    burst: true,
    paceModifier: "brisk"
  },
  boots: {
    id: "boots",
    isHonorary: true,
    image: "assets/honorary/boots.jpg",
    pronounObj: "him",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#C58D2B",
    popSoft: "#FAF0D9",
    traits: { energy: 1, morning: 1, routine: 3, social: 3, sass: 2 },
    burst: false,
    paceModifier: "sniff"
  },
  puddles: {
    id: "puddles",
    isHonorary: true,
    image: "assets/honorary/puddles.jpg",
    pronounObj: "him",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#4D90C4",
    popSoft: "#E3EFF8",
    traits: { energy: 3, morning: 3, routine: 3, social: 4, sass: 4 },
    burst: false,
    paceModifier: "standard"
  },
  [DISGUISE_ID]: {
    id: DISGUISE_ID,
    isHonorary: true,
    isDisguise: true,
    image: "assets/honorary/barnaby-nametag.jpg",
    pronounObj: "him",
    accent: "#234736",
    accentSoft: "#DCE7DC",
    popColor: "#E15F4E",
    popSoft: "#FCE8E4",
    traits: { energy: 2, morning: 3, routine: 3, social: 5, sass: 3 },
    burst: false,
    paceModifier: "sniff"
  }
};

const COPY = {
  en: {
    marmalade: {
      name: "Marmalade",
      altNames: ["Marmalade", "Miso", "Toast"],
      breed: "House Cat",
      age: "6 yrs",
      traitChips: ["Aloof icon", "Sunbeam scout", "Judgmental"],
      bubbleQuote: "I am sitting near the door. Not waiting. Just sitting.",
      tagline: "Technically walking you.",
      shareHook: "I told Leash I’m not a dog person — so I got Marmalade, a cat who is technically walking me.",
      walkVibe: "Short, unhurried loops at whatever time she approves. Sunny steps included.",
      backstory: "Marmalade doesn’t believe in leashes, schedules, or enthusiasm before 9 a.m. She joined the shelter purely because the sunbeam by the door had good ratings. If you actually walk together, consider yourself tolerated — which, from a cat, is basically a parade.",
      sniffStops: [
        "Froze in front of a brick wall for 40 seconds. Either a mouse or a ghost. She’s not telling.",
        "Slow-blinked at a neighbor’s window. You are now bonded to that apartment building.",
        "Stepped delicately around one tiny leaf like it offended her ancestors."
      ],
      nudges: {
        morning: "I am sitting near the door. Not waiting for you. Just sitting.",
        evening: "The evening patrol is open. You may escort me for 10 minutes."
      },
      missed: {
        day1: "Claimed your warm keyboard and slept 14 hours. Doesn’t mind. Probably didn’t even notice.",
        day2: "Still curled up in the exact patch of sun. One short loop earns a slow blink."
      },
      waitingLine: "Sitting near the doormat with her tail curled neatly. Not waiting. Definitely not.",
      happyLine: "One polite slow blink. That’s a standing ovation in cat.",
      milestones: { day7: "Tiny sunbeam rug unlocked", day30: "One distinguished white whisker" }
    },
    chomp: {
      name: "Chomp",
      altNames: ["Chomp", "Pebble", "Rexy"],
      breed: "Tiny T-Rex",
      age: "65M yrs",
      traitChips: ["Tiny arms", "Big stride", "Cardio critic"],
      bubbleQuote: "If I can manage 10 minutes, so can you.",
      tagline: "Arms too short for fetch. Strong cardio opinions.",
      shareHook: "I told Leash I’m not a dog person — so I got Chomp, a tiny T-Rex with strong cardio opinions.",
      walkVibe: "Two stompy, upbeat loops — big stride energy packed into a toaster-sized body.",
      backstory: "Chomp survived 65 million years just to watch you take the elevator for one floor. He can’t tie his shoes, can’t clap properly, and definitely can’t catch a tennis ball — yet somehow he still showed up by the front door ready to move.",
      sniffStops: [
        "Chomp paused to stare down a pigeon. Respect for an old cousin, obviously.",
        "Tried to boop a fern. Arms came up four inches short. Still counts.",
        "Did three tiny stomps on a crunchy leaf for maximum Jurassic acoustics."
      ],
      nudges: {
        morning: "Tiny stomp check. 10 minutes outside before the coffee wears off.",
        evening: "Sun’s dipping. One brisk Jurassic loop and I’ll stop judging the couch."
      },
      missed: {
        day1: "Big prehistoric nap. Tail wrapped around the coffee table. Tomorrow’s loop is still on.",
        day2: "Resting in the pillow fort like a tiny green fossil. One block wakes him right up."
      },
      waitingLine: "By the door waving both stubby arms in quiet enthusiasm.",
      happyLine: "Best stomp session since the late Cretaceous.",
      milestones: { day7: "Tiny stomp greeting unlocked", day30: "Cozy knitted winter scarf" }
    },
    boots: {
      name: "Boots",
      altNames: ["Boots", "Pickle", "Gus"],
      breed: "Sleepy Alligator",
      age: "8 yrs",
      traitChips: ["Warm asphalt fan", "Log mode", "Polite tooth"],
      bubbleQuote: "Easy 10-minute drift whenever you’re up.",
      tagline: "Low-energy sidewalk loafer. Loves warm asphalt.",
      shareHook: "I told Leash I’m not a dog person — so I got Boots, a sleepy alligator who loves warm sidewalks.",
      walkVibe: "Slow, flat, sunny routes. No stairs. No rushing. Maximum basking.",
      backstory: "Boots takes life at roughly the speed of a gently drifting log. He respects quiet blocks, warm pavement patches, and people who refuse to pretend they enjoy sprinting at 6:30 a.m. He’ll sit politely by the doormat with one tiny tooth showing until you’re ready.",
      sniffStops: [
        "Found a 2-foot rectangle of afternoon sun. Walk officially paused for basking.",
        "Paused next to a puddle to check if it was a swamp. Just rain. Slightly disappointed.",
        "Watched a skateboard roll by without blinking once. Peak composure."
      ],
      nudges: {
        morning: "Morning warm-up is slow today. Easy 10-minute drift whenever you’re up.",
        evening: "Last warm sidewalk of the day. One lazy lap, then straight back to the rug."
      },
      missed: {
        day1: "Went full log mode on the living-room rug. Still grinning. Tomorrow counts.",
        day2: "Half-asleep in a beam of light, eyes shut, smiling politely. Ready when you are."
      },
      waitingLine: "Parked on the sunny edge of the doormat with one tiny tooth peeking out.",
      happyLine: "Tail gave one slow, deeply satisfied thump.",
      milestones: { day7: "Sun-bask spot unlocked", day30: "Tiny woven doormat badge" }
    },
    puddles: {
      name: "Puddles",
      altNames: ["Puddles", "Quackers", "Pip"],
      breed: "Dramatic Duck",
      age: "4 yrs",
      traitChips: ["Puddle critic", "Crosswalk diva", "Zero training"],
      bubbleQuote: "The block expects our morning appearance.",
      tagline: "No leash training. Walks anyway.",
      shareHook: "I told Leash I’m not a dog person — so I got Puddles, a dramatic duck with no leash training.",
      walkVibe: "Slightly zigzaggy neighborhood parades with mandatory puddle inspections.",
      backstory: "Puddles was never formally trained for anything and carries himself with the confidence of a tiny mayor. He treats every crosswalk like a red carpet, narrates mild weather like breaking news, and considers wet sidewalks a personal invitation.",
      sniffStops: [
        "Spotted a puddle the size of a dinner plate. Full theatrical inspection underway.",
        "Honked once at a recycling bin for looking suspicious. Situation contained.",
        "Practiced his dramatic head tilt in front of a bakery window."
      ],
      nudges: {
        morning: "The block expects our morning appearance. Shoes on, feathers smoothed.",
        evening: "Golden hour strut? Puddles is already practicing his dramatic head tilt."
      },
      missed: {
        day1: "Tucked his beak under one wing and sighed like an opera singer. Ready tomorrow.",
        day2: "Floating quietly on the couch cushion. One quick lap brings the strut right back."
      },
      waitingLine: "By the door fluffing his crest feathers and rehearsing a grand entrance.",
      happyLine: "Flawless strut. The crosswalk gave us a solid 10/10.",
      milestones: { day7: "Crosswalk fanfare unlocked", day30: "Tiny yellow rain-boots badge" }
    },
    [DISGUISE_ID]: {
      name: "Barnaby",
      altNames: ["Barnaby", "Otis", "Milo"],
      breed: "“{label}” disguise",
      age: "9 yrs",
      traitChips: ["Cardboard badge", "Trying his best", "Honorary"],
      bubbleQuote: "Completely convincing. Do not ask questions.",
      tagline: "Completely convincing. Do not ask questions.",
      shareHook: "I told Leash I’m not a dog person and asked for a {labelLower} — they sent Barnaby wearing a paper nametag.",
      walkVibe: "Two slow, curious sniff walks — pretending to be a {labelLower} the whole way.",
      backstory: "The shelter is fresh out of {labelLower}s — so Barnaby put on a taped-on cardboard nametag, held his ears up for three seconds, and promised to play along. Honestly, he’s trying his best.",
      sniffStops: [
        "Barnaby froze by a cedar hedge and did a very earnest impression of a {labelLower}.",
        "Adjusted his cardboard sign twice so the neighbors got the full illusion.",
        "Stopped to sniff the same hydrant twice. Very authentic {labelLower} behavior."
      ],
      nudges: {
        morning: "7:15 a.m. Barnaby taped his “{label}” sign back on. Short loop?",
        evening: "Evening shift as a {labelLower} starts now. Leash is by the door."
      },
      missed: {
        day1: "Set the cardboard sign down for a big bagel nap. Tomorrow’s disguise is ready.",
        day2: "Chin resting on your sneaker, nametag slightly crooked. Ready whenever you are."
      },
      waitingLine: "By the door wearing his crooked “{label}” sign with quiet pride.",
      happyLine: "Best {labelLower} walk on the whole block.",
      milestones: { day7: "Backup masking tape unlocked", day30: "Deluxe laminated nametag" }
    }
  },
  fr: {
    marmalade: {
      name: "Marmalade",
      altNames: ["Marmalade", "Miso", "Toast"],
      breed: "Chat de salon",
      age: "6 ans",
      traitChips: ["Icône distante", "Chasseuse de soleil", "Jugeante"],
      bubbleQuote: "Je suis près de la porte. Je ne t’attends pas.",
      tagline: "En réalité, c’est elle qui te promène.",
      shareHook: "J’ai dit à Leash que je ne suis pas trop chien — j’ai eu Marmalade, une chatte qui me promène.",
      walkVibe: "Petits tours tranquilles quand elle l’accepte. Marches ensoleillées incluses.",
      backstory: "Marmalade ne croit ni aux laisses, ni aux horaires, ni à l’enthousiasme avant 9 h. Elle a rejoint le refuge uniquement parce que le rayon de soleil près de la porte avait de bons avis.",
      sniffStops: [
        "Figée devant un mur pendant 40 secondes. Souris ou fantôme — elle ne dira rien.",
        "A cligné lentement vers une fenêtre. Tu es désormais liée à cet immeuble."
      ],
      nudges: {
        morning: "Je suis assise près de la porte. Je ne t’attends pas.",
        evening: "La patrouille du soir ouvre. Tu peux m’escorter 10 minutes."
      },
      missed: {
        day1: "A dormi 14 h sur ton clavier chaud. N’a probablement rien remarqué.",
        day2: "Toujours roulée dans son rayon de soleil. Un petit tour vaut un clin d’œil lent."
      },
      waitingLine: "Assise près du paillasson, queue bien enroulée. Elle ne t’attend pas (si).",
      happyLine: "Un lent clignement d’yeux poli. Une ovation, version chat.",
      milestones: { day7: "Petit tapis ensoleillé", day30: "Une moustache blanche distinguée" }
    },
    chomp: {
      name: "Chomp",
      altNames: ["Chomp", "Pebble", "Rexy"],
      breed: "Mini T-Rex",
      age: "65 M ans",
      traitChips: ["Petits bras", "Grand pas", "Coach cardio"],
      bubbleQuote: "Si je fais 10 minutes, toi aussi.",
      tagline: "Bras trop courts pour la balle. Avis tranché sur le cardio.",
      shareHook: "J’ai dit à Leash que je ne suis pas trop chien — j’ai eu Chomp, un mini T-Rex fan de cardio.",
      walkVibe: "Deux boucles dynamiques et joyeuses dans un corps taille grille-pain.",
      backstory: "Chomp a survécu 65 millions d’années juste pour te voir prendre l’ascenseur pour un étage. Il ne peut pas attraper de balle, mais il attend quand même devant la porte prêt à bouger.",
      sniffStops: [
        "Chomp a fixé un pigeon avec respect. Un vieux cousin, évidemment.",
        "A essayé de toucher une fougère. Il manquait 10 cm. Ça compte."
      ],
      nudges: {
        morning: "Petit check de pas. 10 minutes dehors avant la fin du café.",
        evening: "Le soleil descend. Un tour jurassique et j’arrête de juger le canapé."
      },
      missed: {
        day1: "Grosse sieste préhistorique. On remet ça demain.",
        day2: "Caché dans le fort de coussins comme un petit fossile vert. Un bloc le réveille."
      },
      waitingLine: "Devant la porte en agitant ses deux mini-bras avec calme.",
      happyLine: "La meilleure balade depuis la fin du Crétacé.",
      milestones: { day7: "Accueil petit pas", day30: "Écharpe tricotée d’hiver" }
    },
    boots: {
      name: "Boots",
      altNames: ["Boots", "Pickle", "Gus"],
      breed: "Alligator rêveur",
      age: "8 ans",
      traitChips: ["Fan d’asphalte chaud", "Mode bûche", "Dent polie"],
      bubbleQuote: "10 minutes tranquillement quand tu veux.",
      tagline: "Flâneur de trottoir. Adore le bitume tiède.",
      shareHook: "J’ai dit à Leash que je ne suis pas trop chien — j’ai eu Boots, un alligator tout calme.",
      walkVibe: "Tours plats, lents et ensoleillés. Pas d’escaliers. Pas de course.",
      backstory: "Boots vit à la vitesse d’une bûche paisible. Il respecte les rues calmes et ceux qui refusent de courir à 6 h 30. Il s’assoit poliment sur le paillasson avec une petite dent qui dépasse.",
      sniffStops: [
        "A trouvé un rectangle de soleil. Balade officiellement en pause.",
        "A vérifié si une flaque était un marais. Juste de la pluie."
      ],
      nudges: {
        morning: "Réveil en douceur. 10 minutes tranquilles quand tu es prêt(e).",
        evening: "Dernier trottoir tiède de la journée, puis retour au tapis."
      },
      missed: {
        day1: "Mode bûche complet sur le tapis. Toujours souriant. Demain compte.",
        day2: "À moitié endormi dans un rayon de soleil. Prêt quand tu veux."
      },
      waitingLine: "Posé au soleil près du paillasson avec sa petite dent polie.",
      happyLine: "Un seul coup de queue lent et très satisfait.",
      milestones: { day7: "Coin soleil débloqué", day30: "Badge paillasson tissé" }
    },
    puddles: {
      name: "Puddles",
      altNames: ["Puddles", "Quackers", "Pip"],
      breed: "Canard théâtral",
      age: "4 ans",
      traitChips: ["Critique de flaques", "Star du passage", "Sans dressage"],
      bubbleQuote: "Le quartier attend notre apparition.",
      tagline: "Aucun dressage. Il marche quand même.",
      shareHook: "J’ai dit à Leash que je ne suis pas trop chien — j’ai eu Puddles, un canard théâtral.",
      walkVibe: "Défilés en zigzag avec inspection obligatoire des flaques.",
      backstory: "Puddles n’a jamais été dressé et marche avec la confiance d’un petit maire. Chaque passage piéton est un tapis rouge et chaque trottoir mouillé une invitation.",
      sniffStops: [
        "A repéré une flaque géante. Inspection théâtrale en cours.",
        "A klaxonné devant un bac de recyclage suspect. Situation maîtrisée."
      ],
      nudges: {
        morning: "Le quartier attend notre apparition. Chaussures prêtes.",
        evening: "Parade dorée ? Puddles prépare déjà sa tête penchée dramatique."
      },
      missed: {
        day1: "Bec sous l’aile et soupir d’opéra. Prêt demain.",
        day2: "Flotte doucement sur un coussin. Un petit tour relance la parade."
      },
      waitingLine: "Devant la porte en lissant sa huppe pour une grande entrée.",
      happyLine: "Défilé parfait. Un solide 10/10 au passage piéton.",
      milestones: { day7: "Fanfare de trottoir", day30: "Petites bottes de pluie jaunes" }
    },
    [DISGUISE_ID]: {
      name: "Barnaby",
      altNames: ["Barnaby", "Otis", "Milo"],
      breed: "« {label} » déguisé",
      age: "9 ans",
      traitChips: ["Pancarte en carton", "Fait son possible", "Honoraire"],
      bubbleQuote: "Totalement crédible. Ne pose pas de questions.",
      tagline: "Totalement crédible. Ne pose pas de questions.",
      shareHook: "J’ai demandé un {labelLower} à Leash — ils m’ont envoyé Barnaby avec une pancarte en carton.",
      walkVibe: "Deux balades tranquilles en jouant au {labelLower} tout du long.",
      backstory: "Le refuge n’a plus de {labelLower} — alors Barnaby a scotché une pancarte en carton, dressé ses oreilles trois secondes et promis de jouer le jeu.",
      sniffStops: [
        "Barnaby a fait une imitation très sérieuse de {labelLower} devant une haie.",
        "A réajusté sa pancarte pour que les voisins admirent l’illusion."
      ],
      nudges: {
        morning: "7 h 15. Barnaby a rescotché sa pancarte « {label} ». Petit tour ?",
        evening: "Le tour du soir en {labelLower} commence. La laisse est prête."
      },
      missed: {
        day1: "A posé sa pancarte pour une grosse sieste. Prêt demain.",
        day2: "Museau sur ta basket, pancarte un peu de travers. Quand tu veux."
      },
      waitingLine: "Près de la porte avec sa pancarte « {label} » un peu de travers.",
      happyLine: "La meilleure balade de {labelLower} du quartier.",
      milestones: { day7: "Scotch de secours", day30: "Badge plastifié de luxe" }
    }
  },
  es: {
    marmalade: {
      name: "Marmalade",
      altNames: ["Marmalade", "Miso", "Toast"],
      breed: "Gata casera",
      age: "6 años",
      traitChips: ["Independiente", "Buscasoles", "Jueza silenciosa"],
      bubbleQuote: "Estoy junto a la puerta. No te espero.",
      tagline: "Técnicamente te saca a pasear a ti.",
      shareHook: "Le dije a Leash que no soy mucho de perros — me tocó Marmalade, una gata que me pasea a mí.",
      walkVibe: "Paseos cortos y sin prisa cuando ella los aprueba. Escalones al sol incluidos.",
      backstory: "Marmalade no cree en correas, horarios ni entusiasmo antes de las 9. Entró al refugio solo porque el rayo de sol junto a la puerta tenía buenas reseñas.",
      sniffStops: [
        "Se quedó mirando una pared 40 segundos. Ratón o fantasma — no lo contará.",
        "Parpadeó despacio hacia una ventana vecina. Ahora tienes vínculo con ese edificio."
      ],
      nudges: {
        morning: "Estoy junto a la puerta. No espero. Solo estoy.",
        evening: "La patrulla de la tarde está abierta. Puedes escoltarme 10 minutos."
      },
      missed: {
        day1: "Durmió 14 h sobre tu teclado tibio. Seguramente ni se enteró.",
        day2: "Sigue hecha bola en el mismo rayo de sol. Una vuelta corta gana un parpadeo lento."
      },
      waitingLine: "Junto al felpudo con la cola bien enrollada. No espera (sí).",
      happyLine: "Un parpadeo lento y educado. Ovación total en idioma gato.",
      milestones: { day7: "Alfombra al sol", day30: "Un bigote blanco distinguido" }
    },
    chomp: {
      name: "Chomp",
      altNames: ["Chomp", "Pebble", "Rexy"],
      breed: "Mini T-Rex",
      age: "65 M años",
      traitChips: ["Brazos cortos", "Gran paso", "Fan del cardio"],
      bubbleQuote: "Si yo hago 10 minutos, tú también.",
      tagline: "Brazos cortos para la pelota. Opiniones fuertes sobre el cardio.",
      shareHook: "Le dije a Leash que no soy mucho de perros — me tocó Chomp, un mini T-Rex.",
      walkVibe: "Dos vueltas alegres y con paso firme en un cuerpo tamaño tostadora.",
      backstory: "Chomp sobrevivió 65 millones de años solo para verte tomar el ascensor un piso. No alcanza una pelota, pero igual te espera junto a la puerta listo para caminar.",
      sniffStops: [
        "Chomp miró fijamente a una paloma. Respeto por un primo antiguo.",
        "Intentó tocar un helecho. Le faltaron 10 cm. Igual cuenta."
      ],
      nudges: {
        morning: "Chequeo de pisadas. 10 minutos afuera antes de que se enfríe el café.",
        evening: "Baja el sol. Una vuelta jurásica y dejo de juzgar el sofá."
      },
      missed: {
        day1: "Gran siesta prehistórica. Mañana seguimos.",
        day2: "Descansando entre cojines como un pequeño fósil verde. Una cuadra lo despierta."
      },
      waitingLine: "En la puerta agitando sus bracitos con calma.",
      happyLine: "La mejor caminata desde el Cretácico.",
      milestones: { day7: "Saludo de pisadita", day30: "Bufanda tejida de invierno" }
    },
    boots: {
      name: "Boots",
      altNames: ["Boots", "Pickle", "Gus"],
      breed: "Caimán dormilón",
      age: "8 años",
      traitChips: ["Asfalto tibio", "Modo tronco", "Diente simpático"],
      bubbleQuote: "10 minutos suaves cuando te despiertes.",
      tagline: "Paseador relajado. Amante del asfalto tibio.",
      shareHook: "Le dije a Leash que no soy mucho de perros — me tocó Boots, un caimán dormilón.",
      walkVibe: "Rutas planas, lentas y soleadas. Sin escaleras. Sin prisas.",
      backstory: "Boots se toma la vida a la velocidad de un tronco flotando. Respeta las calles tranquilas y a quienes no corren a las 6:30. Te espera sentado con un dientito asomando.",
      sniffStops: [
        "Encontró un cuadrado de sol. Paseo pausado oficialmente para tomar calor.",
        "Revisó si un charco era pantano. Solo lluvia."
      ],
      nudges: {
        morning: "Arranque lento hoy. 10 minutos fáciles cuando te levantes.",
        evening: "Última acera tibia del día. Una vuelta y al tapete."
      },
      missed: {
        day1: "Modo tronco total en la alfombra. Sigue sonriendo. Mañana cuenta.",
        day2: "Medio dormido en un rayo de sol. Listo cuando tú estés."
      },
      waitingLine: "En el lado soleado del felpudo con un dientito asomando.",
      happyLine: "Un solo golpe de cola lento y feliz.",
      milestones: { day7: "Rincón al sol", day30: "Insignia de tapete tejido" }
    },
    puddles: {
      name: "Puddles",
      altNames: ["Puddles", "Quackers", "Pip"],
      breed: "Pato dramático",
      age: "4 años",
      traitChips: ["Crítico de charcos", "Diva de esquina", "Sin correa"],
      bubbleQuote: "La cuadra espera nuestra aparición.",
      tagline: "Sin entrenamiento de correa. Camina igual.",
      shareHook: "Le dije a Leash que no soy mucho de perros — me tocó Puddles, un pato dramático.",
      walkVibe: "Desfiles en zigzag con inspección obligatoria de charcos.",
      backstory: "Puddles nunca fue entrenado y camina con la seguridad de un pequeño alcalde. Cada cruce es una alfombra roja y cada acera mojada una invitación.",
      sniffStops: [
        "Detectó un charco tamaño plato. Inspección teatral en curso.",
        "Le graznó a un cubo de reciclaje sospechoso. Situación controlada."
      ],
      nudges: {
        morning: "La cuadra espera nuestra aparición. Zapatos puestos.",
        evening: "¿Paseo dorado? Puddles ya practica su giro de cabeza."
      },
      missed: {
        day1: "Pico bajo el ala y suspiro de ópera. Listo mañana.",
        day2: "Flotando en el cojín. Una vuelta rápida devuelve el estilo."
      },
      waitingLine: "En la puerta acomodándose el copete para su gran entrada.",
      happyLine: "Desfile impecable. Un 10/10 en el cruce.",
      milestones: { day7: "Fanfarria de esquina", day30: "Botitas de lluvia amarillas" }
    },
    [DISGUISE_ID]: {
      name: "Barnaby",
      altNames: ["Barnaby", "Otis", "Milo"],
      breed: "«{label}» disfraz",
      age: "9 años",
      traitChips: ["Cartel de cartón", "Hace lo que puede", "Honorario"],
      bubbleQuote: "Totalmente convincente. No hagas preguntas.",
      tagline: "Totalmente convincente. No hagas preguntas.",
      shareHook: "Pedí un {labelLower} en Leash — me mandaron a Barnaby con un cartel de cartón.",
      walkVibe: "Dos paseos tranquilos fingiendo ser un {labelLower} todo el camino.",
      backstory: "Al refugio se le acabaron los {labelLower} — así que Barnaby se pegó un cartel de cartón, levantó las orejas tres segundos y prometió seguir el juego.",
      sniffStops: [
        "Barnaby hizo una imitación muy seria de {labelLower} junto a un seto.",
        "Se acomodó el cartel dos veces para que los vecinos lo vieran bien."
      ],
      nudges: {
        morning: "7:15. Barnaby volvió a pegarse su cartel «{label}». ¿Paseo corto?",
        evening: "Turno de tarde como {labelLower}. La correa está lista."
      },
      missed: {
        day1: "Dejó el cartel para echar una siesta enorme. Listo mañana.",
        day2: "Barbilla en tu tenis, cartel un poco torcido. Cuando quieras."
      },
      waitingLine: "En la puerta con su cartel «{label}» torcido y mucho orgullo.",
      happyLine: "El mejor paseo de {labelLower} de la cuadra.",
      milestones: { day7: "Cinta extra desbloqueada", day30: "Gafete laminado de lujo" }
    }
  },
  zh: {
    marmalade: {
      name: "Marmalade",
      altNames: ["Marmalade", "Miso", "Toast"],
      breed: "傲娇家猫",
      age: "6 岁",
      traitChips: ["高冷派", "追光选手", "眼神评审"],
      bubbleQuote: "我只是刚好坐在门口。不是在等你。",
      tagline: "严格来说，是她在遛你。",
      shareHook: "我告诉 Leash 我不太喜欢狗——结果领到了傲娇猫 Marmalade，其实是她在遛我。",
      walkVibe: "在她允许的时间里慢慢走一小圈，顺便视察向阳台阶。",
      backstory: "Marmalade 不信牵引绳、不信日程表，也不信早上 9 点前的热情。她来这里只是因为门口那块阳光好评很高。",
      sniffStops: [
        "盯着一堵砖墙 40 秒。不是老鼠就是幽灵，反正她不打算告诉你。",
        "朝邻居窗户慢眨了下眼——你现在和那栋楼绑定了。"
      ],
      nudges: {
        morning: "我坐在门口附近。没在等你，只是坐坐。",
        evening: "晚间巡逻开始，允许你护送 10 分钟。"
      },
      missed: {
        day1: "占着你热乎的键盘睡了 14 小时。大概压根没发现。",
        day2: "还蜷在同一块阳光里。走一小圈就奖励一个慢眨眼。"
      },
      waitingLine: "盘着尾巴坐在门垫旁。她才没有等你（其实有）。",
      happyLine: "礼貌地慢眨了一下眼——猫界最高起立鼓掌。",
      milestones: { day7: "解锁向阳小地毯", day30: "长出一根优雅白胡须" }
    },
    chomp: {
      name: "Chomp",
      altNames: ["Chomp", "Pebble", "Rexy"],
      breed: "迷你霸王龙",
      age: "6500万岁",
      traitChips: ["小短手", "大步流星", "有氧监工"],
      bubbleQuote: "我都能走 10 分钟，你也可以。",
      tagline: "手太短接不住球，但对有氧很有意见。",
      shareHook: "我告诉 Leash 我不太喜欢狗——结果领到了迷你霸王龙 Chomp！",
      walkVibe: "两趟跺脚轻快的散步，烤面包机身材里装着满满活力。",
      backstory: "Chomp 熬过了 6500 万年，就是为了看你一层楼也要坐电梯。虽然接不到球，但他依然准时在门口等你出门。",
      sniffStops: [
        "Chomp 严肃地盯着一只鸽子——毕竟是远房表亲。",
        "试图轻拍蕨类叶子，短了 10 厘米。也算成功！"
      ],
      nudges: {
        morning: "小跺脚点名：趁咖啡没凉，出门走 10 分钟。",
        evening: "太阳落山啦，走一圈侏罗纪散步我就不盯着沙发了。"
      },
      missed: {
        day1: "史前大午睡，尾巴绕着茶几。明天继续算数。",
        day2: "像块小绿化石一样窝在抱枕里。出门一圈立刻醒。"
      },
      waitingLine: "在门口挥着两只小短手安静地等你。",
      happyLine: "白垩纪以来最棒的一次跺脚散步！",
      milestones: { day7: "解锁跺脚欢迎", day30: "暖暖的针织围巾" }
    },
    boots: {
      name: "Boots",
      altNames: ["Boots", "Pickle", "Gus"],
      breed: "瞌睡小鳄鱼",
      age: "8 岁",
      traitChips: ["爱晒路面", "原木模式", "乖巧小牙"],
      bubbleQuote: "等你醒了，慢慢溜达 10 分钟就行。",
      tagline: "低能耗人行道慢行家，热爱晒暖的柏油路。",
      shareHook: "我告诉 Leash 我不太喜欢狗——结果领到了超治愈的瞌睡小鳄鱼 Boots。",
      walkVibe: "平缓、晒太阳的慢节奏散步。不爬楼，不赶路。",
      backstory: "Boots 的生活节奏约等于一根漂浮的原木。他尊重安静的街区，也尊重拒绝清晨 6 点半冲刺的人。他会露出一颗小牙在门垫边乖乖等你。",
      sniffStops: [
        "找到一块温暖的长方形阳光，散步暂停晒太阳。",
        "蹲在水坑边确认是不是沼泽。只是雨水，略微失望。"
      ],
      nudges: {
        morning: "今天慢慢热身，等你准备好了漂 10 分钟。",
        evening: "趁人行道还暖和，溜达一圈就回地毯。"
      },
      missed: {
        day1: "在地毯上开启完全原木模式，微笑依旧。明天算数。",
        day2: "在光束里半梦半醒地微笑。你随时 ready 它都行。"
      },
      waitingLine: "趴在门垫最暖和的一角，露出一颗小牙乖乖等你。",
      happyLine: "尾巴慢慢拍了一下地面，超级满足。",
      milestones: { day7: "解锁晒太阳宝座", day30: "编织小门垫徽章" }
    },
    puddles: {
      name: "Puddles",
      altNames: ["Puddles", "Quackers", "Pip"],
      breed: "戏精鸭鸭",
      age: "4 岁",
      traitChips: ["水坑评委", "路口主角", "零训练"],
      bubbleQuote: "整条街都在等我们亮相。",
      tagline: "完全没学过牵引绳，照样大摇大摆。",
      shareHook: "我告诉 Leash 我不太喜欢狗——结果领到了毫无训练的戏精鸭 Puddles。",
      walkVibe: "略带 Z 字形的街区巡游，水坑必检。",
      backstory: "Puddles 从没接受过训练，却自带小市长的气场。每条斑马线都是红毯，每片湿路面都是专属邀请函。",
      sniffStops: [
        "发现一个盘子大的水坑，正在进行戏剧性安检。",
        "对可疑的回收箱叫了一声，险情解除。"
      ],
      nudges: {
        morning: "整条街都在等我们亮相。鞋子穿好。",
        evening: "黄金时刻走秀？Puddles 已经在练歪头杀了。"
      },
      missed: {
        day1: "把嘴巴塞进翅膀叹了口歌剧式的气。明天见。",
        day2: "安静飘在沙发靠垫上。出门一圈立刻找回台步。"
      },
      waitingLine: "在门口整理头顶小呆毛，彩排华丽出场。",
      happyLine: "完美台步，斑马线满分 10/10！",
      milestones: { day7: "解锁路口出场礼", day30: "迷你黄色小雨靴" }
    },
    [DISGUISE_ID]: {
      name: "Barnaby",
      altNames: ["Barnaby", "Otis", "Milo"],
      breed: "“{label}” 伪装中",
      age: "9 岁",
      traitChips: ["纸板铭牌", "尽力营业", "荣誉成员"],
      bubbleQuote: "非常逼真，请勿提问。",
      tagline: "非常逼真，请勿提问。",
      shareHook: "我跟 Leash 说想要 {label}——他们直接给 Barnaby 挂了块纸板牌。",
      walkVibe: "两趟悠闲的闻闻散步——全程努力扮演 {label}。",
      backstory: "领养站刚好没有 {label} 了——所以 Barnaby 自己贴了块纸板名牌，竖了三秒耳朵，发誓认真配合。老实说，他真的很努力。",
      sniffStops: [
        "Barnaby 在树篱边超级认真地模仿了一回 {label}。",
        "悄悄把纸板牌摆正了两次，生怕邻居看穿。"
      ],
      nudges: {
        morning: "7:15，Barnaby 重新贴好了“{label}”牌子。走一小圈？",
        evening: "晚间“{label}”角色班开始啦，牵引绳在门口。"
      },
      missed: {
        day1: "先把纸板牌放一边打个大盹，明天继续营业。",
        day2: "下巴搭在你鞋面上，名牌有点歪。等你准备好。"
      },
      waitingLine: "挂着有点歪的“{label}”纸板牌，骄傲地坐在门口。",
      happyLine: "整条街最棒的一次 {label} 散步。",
      milestones: { day7: "解锁备用胶带", day30: "豪华过塑名牌" }
    }
  }
};

export function sanitizeAnimalInput(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, " ")
    .slice(0, 12)
    .trim();
  if (!cleaned) return "Mystery";
  const lower = cleaned.toLowerCase();
  if (BLOCKED_SUBSTRINGS.some((bad) => lower.includes(bad))) {
    return "Mystery";
  }
  return cleaned;
}

const CJK_RE = /[\u4e00-\u9fff]/;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wordBoundaryHit(text, word) {
  if (CJK_RE.test(word)) return text.includes(word);
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRe(word)}(?:$|[^\\p{L}\\p{N}])`, "u").test(text);
}

export function matchHonoraryKeyword(raw) {
  const lower = String(raw || "").trim().toLowerCase();
  if (!lower) return null;
  // Pass 1: exact match across all groups
  for (const group of KEYWORD_MAP) {
    if (group.words.some((w) => lower === w)) return group.id;
  }
  // Pass 2: word-boundary match for Latin (prevents "gato" hitting "gator"/"alligator"), substring for CJK
  for (const group of KEYWORD_MAP) {
    if (group.words.some((w) => wordBoundaryHit(lower, w))) return group.id;
  }
  return null;
}

export function resolveHonoraryPet(rawInput) {
  const safe = sanitizeAnimalInput(rawInput);
  if (safe === "Mystery") {
    return { id: DISGUISE_ID, disguisedLabel: "Mystery", matchedKeyword: false };
  }
  const hit = matchHonoraryKeyword(safe);
  if (hit) return { id: hit, disguisedLabel: null, matchedKeyword: true };
  return {
    id: DISGUISE_ID,
    disguisedLabel: safe,
    matchedKeyword: false
  };
}

export function getLocalizedHonorary(id, disguisedLabel = null) {
  const base = BASE_META[id] || BASE_META[DISGUISE_ID];
  const lang = getLang();
  const pack = COPY[lang] || COPY.en;
  const tr = pack[base.id] || COPY.en[base.id];
  if (!base.isDisguise) return { ...base, ...tr, disguisedLabel: null };

  const label = sanitizeAnimalInput(disguisedLabel || "Mystery");
  const labelDisplay = /[\u4e00-\u9fff]/.test(label) ? label : label.toUpperCase();
  const labelLower = /[\u4e00-\u9fff]/.test(label) ? label : label.toLowerCase();
  const replaceLabel = (val) => {
    if (typeof val === "string") {
      return val.replaceAll("{labelLower}", labelLower).replaceAll("{label}", labelDisplay);
    }
    if (Array.isArray(val)) return val.map(replaceLabel);
    if (val && typeof val === "object") {
      const out = {};
      for (const [k, v] of Object.entries(val)) out[k] = replaceLabel(v);
      return out;
    }
    return val;
  };
  return {
    ...base,
    ...replaceLabel(tr),
    disguisedLabel: labelDisplay
  };
}

export function getHonoraryList() {
  return HONORARY_IDS.map((id) => getLocalizedHonorary(id));
}

export function isHonoraryId(id) {
  return Boolean(id && id in BASE_META);
}
