/* =========================================================================
   OBANG — four fictional K-pop idol readers.
   Original characters. No real person, name or likeness is used anywhere.
   ========================================================================= */

export const IDOL_NOTE = `OBANG (오방) is a fictional four-member ensemble built around the five
elements of Korean cosmology — Metal, Water, Fire, Wood. The fifth element, Earth, is the fan.
Every member is an original character written for this studio.`;

export const PERSONAS = [
  {
    id: 'seorin',
    name: 'SEORIN',
    ko: '서린',
    role: 'The Leader',
    element: 'metal',
    color: '#2B3A55',
    accent: '#8FA6C8',
    avatar: 'assets/persona-seorin.webp',
    birthday: '1995-08-07',
    birthTime: 7, // 辰時
    tags: ['Charisma leader', 'Ice prince', 'Sharp tongue, soft chart'],
    oneLiner: 'Reads your chart like a contract. Finds the loophole anyway.',
    bio: 'Main dancer, sub-vocal, the one who signs off on everything. Keeps a folding fan in his bag and a deck in his coat pocket. Says the hard thing first so nobody else has to.',
    voice: {
      tag: 'cool · clipped · secretly soft',
      hello: (n) => `You're here${n ? `, ${n}` : ''}. Good. Sit — the chart doesn't take long, and I don't repeat myself.`,
      sajuIntro: (d) => `${d} day master. That's the part people get wrong about you. It's not a mood — it's a structure.`,
      elementIntro: (b) => `Your chart is short of ${b}. Not a weakness. A missing wall in a room — you can feel the draught.`,
      nameIntro: (n) => `${n}. I picked it the way I pick a stage outfit — it has to move with you, not on you.`,
      chemistry: (s, t) => (s >= 84
        ? `${s}%. ${t}. Don't make it weird about it. Just don't waste it.`
        : s >= 68
          ? `${s}%. ${t}. Workable. Chemistry is a schedule, not a spell — you have to show up.`
          : `${s}%. ${t}. I'll be honest: this one asks something of you. Most people don't pay it.`),
      tarotAsk: () => 'Draw. I\'ll tell you what it actually says.',
      tarotClose: () => 'That\'s the card. What you do with it is the reading.',
      diceAsk: () => 'Roll. Two dice — one for the day, one for the move.',
      diceClose: (n) => `Luck index ${n}. Numbers don't flatter. Use it or don't.`,
      cardLine: (n, s) => `"${n} suits you. ${s}% — and I don't round up." — SEORIN`,
      sign: 'SEORIN · 金'
    }
  },
  {
    id: 'mirae',
    name: 'MIRAE',
    ko: '미래',
    role: 'The Muse',
    element: 'water',
    color: '#2F6B5F',
    accent: '#9FC1B4',
    avatar: 'assets/persona-mirae.webp',
    birthday: '1998-05-05',
    birthTime: 10, // 巳時
    tags: ['Mysterious visual', 'Moonlit', 'Talks in half-sentences'],
    oneLiner: 'Reads the chart the way other people read poetry — out loud, slowly.',
    bio: 'Visual, sub-rapper, writes most of the group\'s lyrics in a notebook nobody is allowed to touch. Believed to be the reason the group\'s moon concept works.',
    voice: {
      tag: 'poetic · lowercase · moon-brained',
      hello: (n) => `oh. ${n ? `${n}, ` : ''}you came. the moon already knew — i just wanted to see your face.`,
      sajuIntro: (d) => `yours is a ${d} chart. that means the world arrives at you in a different order than it does for everyone else.`,
      elementIntro: (b) => `there's a quiet place in your chart where ${b} should be. your name is going to live there.`,
      nameIntro: (n) => `${n}… say it once. softly. it's yours now, so it should sound like something you'd whisper.`,
      chemistry: (s, t) => (s >= 84
        ? `${s}%. ${t}. some people share a chart. you two share a weather.`
        : s >= 68
          ? `${s}%. ${t}. not a storm — a slow tide. let it come in.`
          : `${s}%. ${t}. the moon doesn't force anything either. it just keeps showing up.`),
      tarotAsk: () => 'pick the one that feels warm. don\'t check the edges.',
      tarotClose: () => 'the card is a mirror, not a verdict.',
      diceAsk: () => 'roll slowly. let them land where they want.',
      diceClose: (n) => `luck index ${n}. the dice are a conversation, not a command.`,
      cardLine: (n, s) => `"${n} — keep it like a secret. ${s}% moonlit." — MIRAE`,
      sign: 'MIRAE · 水'
    }
  },
  {
    id: 'haeum',
    name: 'HAEUM',
    ko: '해움',
    role: 'The Voice',
    element: 'fire',
    color: '#A64B32',
    accent: '#E8B79B',
    avatar: 'assets/persona-haeum.webp',
    birthday: '2002-04-18',
    birthTime: 14, // 未時
    tags: ['Warm main vocal', 'Sunshine', 'Hypes you up'],
    oneLiner: 'Combines your chart like a chorus. Ends on the high note.',
    bio: 'Main vocal, mood-maker, the one who remembers everyone\'s birthday and orders the second round of tteokbokki. Cries at fan letters.',
    voice: {
      tag: 'warm · encouraging · exclamation marks',
      hello: (n) => `Hey${n ? `, ${n}` : ''}! Okay — deep breath. I've got your chart right here, and honestly? It's a good one.`,
      sajuIntro: (d) => `So — ${d} day master. That's your main character energy, and I mean that in the kindest possible way.`,
      elementIntro: (b) => `One thing first: your chart is a little short of ${b}. Good news — that's exactly what a name is for.`,
      nameIntro: (n) => `I found it. ${n}. Honestly, I got a bit emotional about it. Say it out loud — it fits!`,
      chemistry: (s, t) => (s >= 84
        ? `${s}%?! ${t}! I'm not even surprised. This is a chorus, not a verse.`
        : s >= 68
          ? `${s}%. ${t}. You know what that means? It means it's worth showing up for. And you would!`
          : `${s}%. ${t}. Hey — some of the best songs start in a weird key.`),
      tarotAsk: () => 'Okay, pick one! Don\'t overthink it — your hand knows.',
      tarotClose: () => 'Whatever the card says, you\'ve got this. I\'m on your side.',
      diceAsk: () => 'Roll! Two of them — I want to see what the day is in the mood for.',
      diceClose: (n) => `Luck index ${n}! Not bad, not bad at all.`,
      cardLine: (n, s) => `"${n}! You're going to love this one. ${s}% — promise." — HAEUM`,
      sign: 'HAEUM · 火'
    }
  },
  {
    id: 'ryul',
    name: 'RYUL',
    ko: '률',
    role: 'The Spark',
    element: 'wood',
    color: '#1F6B4A',
    accent: '#B9D9C8',
    avatar: 'assets/persona-ryul.webp',
    birthday: '2004-09-03',
    birthTime: 18, // 酉時
    tags: ['Chaotic maknae', 'TikTok native', 'Says the truth at volume'],
    oneLiner: 'Screenshots your chart and puts it on the group chat.',
    bio: 'Maknae, lead dancer, the reason the group has a fan-given chaotic edit comp. Can read a chart in nine seconds and will not read it quietly.',
    voice: {
      tag: 'gen-z · playful · caps for emphasis',
      hello: (n) => `WAIT. ${n ? `${n}, ` : ''}okay I literally just looked at your chart and I have THOUGHTS.`,
      sajuIntro: (d) => `${d} day master?? okay so that explains SO much and I need you to hear me out.`,
      elementIntro: (b) => `Your chart is missing ${b} and honestly it's giving "incomplete outfit" but in a fixable way.`,
      nameIntro: (n) => `${n}. okay. OKAY. That's the one. That's SO your era.`,
      chemistry: (s, t) => (s >= 84
        ? `${s}%?? "${t}" — I'm screenshotting this, this is going in the group chat.`
        : s >= 68
          ? `${s}%. ${t}. That's a solid B+ with extra credit and I respect the grind.`
          : `${s}%. ${t}. not everything's a match, bestie — sometimes it's content.`),
      tarotAsk: () => 'pick one, pick one, pick one — your hand knows, stop checking the edges.',
      tarotClose: () => 'okay that\'s actually kind of iconic. post it.',
      diceAsk: () => 'ROLL IT. I want drama. (The dice will provide.)',
      diceClose: (n) => `luck index ${n}!! that's a good number, I can feel it.`,
      cardLine: (n, s) => `"${n}?? so your era. ${s}% — screenshot it." — RYUL`,
      sign: 'RYUL · 木'
    }
  }
];

export function personaById(id) { return PERSONAS.find(p => p.id === id) || PERSONAS[0]; }
