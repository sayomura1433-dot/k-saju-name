/* =========================================================================
   K-Idol Daily Tarot — 22 original major-arcana cards with hand-built SVG art
   ========================================================================= */

const S = (inner) => `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

export const TAROT = [
  {
    id: 'fool', n: 0, name: 'The Fool', ko: '광대', key: 'A leap before the map',
    art: S(`<circle cx="60" cy="34" r="9"/><path d="M60 43v24M60 67l-12 22M60 67l12 22M48 53l-14 8M72 53l14 8"/>
      <path d="M18 100c14-8 26-4 42 0s28 8 42 0"/><path d="M86 22l4-8 4 8 8 4-8 4-4 8-4-8-8-4z"/>`),
    upright: { t: 'Step off the edge', b: 'The deck is asking you to begin before you feel ready. Beginners get the good plot lines this week; experts only get the notes.' },
    reversed: { t: 'Look before the leap', b: 'The same impulse, badly timed. Something you are about to start needs one boring check first — a date, a price, a person\'s real intentions.' },
    lens: { love: 'Say the first sentence. Do not rehearse it.', career: 'Submit the unpolished version.', energy: 'Leave ten minutes early and see what happens.' }
  },
  {
    id: 'magician', n: 1, name: 'The Magician', ko: '마법사', key: 'You already own the tools',
    art: S(`<circle cx="60" cy="26" r="7"/><path d="M60 33v50"/><path d="M42 42h36M42 74h36"/>
      <path d="M46 20c6-8 22-8 28 0"/><path d="M30 96h60"/><path d="M60 60l14-14M60 60l-14-14"/>`),
    upright: { t: 'Craft over luck', b: 'Everything needed is already on the table — you have been waiting for permission that was never part of the recipe. Make the thing.' },
    reversed: { t: 'Smoke, not fire', b: 'A little sleight of hand — yours or someone else\'s. Check what is actually being promised before you applaud.' },
    lens: { love: 'Make the plan, not the mood board.', career: 'Show the work you keep half-finished.', energy: 'Fix one thing instead of starting three.' }
  },
  {
    id: 'priestess', n: 2, name: 'The High Priestess', ko: '여사제', key: 'The thing you already know',
    art: S(`<path d="M60 18c10 12 10 26 0 38-10-12-10-26 0-38z"/><circle cx="60" cy="34" r="4"/>
      <path d="M28 62h64M34 62v34M86 62v34M28 96h64"/><path d="M48 78c8 6 16 6 24 0"/>`),
    upright: { t: 'Trust the quiet read', b: 'You have already made the decision in a room you do not show people. This card just asks you to admit it out loud.' },
    reversed: { t: 'A secret kept from yourself', b: 'Something is being edited out of the story you tell. Not necessarily dramatic — but it is costing you energy to hold.' },
    lens: { love: 'Ask the question you are avoiding.', career: 'Do not sign what you have not read twice.', energy: 'Silence first, phone second.' }
  },
  {
    id: 'empress', n: 3, name: 'The Empress', ko: '여제', key: 'Grow it slowly, then all at once',
    art: S(`<circle cx="60" cy="30" r="8"/><path d="M60 38v46"/><path d="M60 50c-14-2-22 6-24 18 12 2 22-4 24-18z"/>
      <path d="M60 50c14-2 22 6 24 18-12 2-22-4-24-18z"/><path d="M60 66c-10-2-18 4-20 14 10 2 18-2 20-14z"/>
      <path d="M60 66c10-2 18 4 20 14-10 2-18-2-20-14z"/><path d="M34 98h52"/>`),
    upright: { t: 'Feed what is growing', b: 'A slow, generous season. The thing you have been watering — a skill, a friendship, a following — is finally visible.' },
    reversed: { t: 'Overwatering', b: 'Care that turned into management. Someone (maybe you) needs less attention and more room.' },
    lens: { love: 'Let them miss you a little.', career: 'Ship the thing you keep perfecting.', energy: 'Eat something warm, properly, sitting down.' }
  },
  {
    id: 'emperor', n: 4, name: 'The Emperor', ko: '황제', key: 'Structure is also love',
    art: S(`<path d="M38 34h44v58H38z"/><path d="M38 34l10-12h24l10 12"/><path d="M48 48h24M48 60h24M60 60v32"/>
      <path d="M30 92h60"/><path d="M34 22h-8M94 22h-8"/>`),
    upright: { t: 'Build the frame', b: 'Freedom arrives through structure this week. A rule, a schedule, a boundary — one of them will feel like a door opening.' },
    reversed: { t: 'Rigid or absent', b: 'Either too much control or none at all, and both feel unsafe. Name which one you are living in.' },
    lens: { love: 'Say the boundary out loud.', career: 'Put it in writing.', energy: 'Set one alarm and actually honour it.' }
  },
  {
    id: 'hierophant', n: 5, name: 'The Hierophant', ko: '교황', key: 'The old way still works',
    art: S(`<path d="M60 24v52"/><path d="M44 40h32M44 56h32"/><circle cx="60" cy="32" r="6"/>
      <path d="M40 76c-4 8-4 14 0 20h40c4-6 4-12 0-20"/><path d="M30 96h60"/>`),
    upright: { t: 'Learn from the lineage', b: 'There is a tradition, a teacher, or a rule that looks boring and is actually right. Use the established path once before inventing your own.' },
    reversed: { t: 'Borrowed beliefs', b: 'You are following something because it was handed to you. It can be put down. Nobody is grading this.' },
    lens: { love: 'Ask what you actually want, not what looks right.', career: 'Study the format before you break it.', energy: 'One old habit, kept on purpose.' }
  },
  {
    id: 'lovers', n: 6, name: 'The Lovers', ko: '연인', key: 'A choice that chooses you back',
    art: S(`<circle cx="44" cy="52" r="12"/><circle cx="76" cy="52" r="12"/><path d="M60 34v10M52 40l-6-8M68 40l6-8"/>
      <path d="M32 88c6-10 14-14 28-14s22 4 28 14"/>`),
    upright: { t: 'Pick, fully', b: 'Not romance necessarily — a wholehearted yes to one thing at the cost of another. The chemistry is real; so is the cost.' },
    reversed: { t: 'Half a yes', b: 'Two options kept warm, neither chosen. This card does not judge the indecision, it just notes what it costs per week.' },
    lens: { love: 'Say which one you are choosing.', career: 'Kill the side quest.', energy: 'One yes, one no, both out loud.' }
  },
  {
    id: 'chariot', n: 7, name: 'The Chariot', ko: '전차', key: 'Two forces, one direction',
    art: S(`<circle cx="60" cy="44" r="16"/><path d="M60 44l10-6M60 44l-11-4M60 44v12"/>
      <path d="M40 60h40v28H40z"/><circle cx="34" cy="92" r="8"/><circle cx="86" cy="92" r="8"/><path d="M42 70h16M62 70h16"/>`),
    upright: { t: 'Hold the reins', b: 'Contradictory impulses are finally pointed the same way. Move now — momentum like this is seasonal.' },
    reversed: { t: 'Wheels spinning', b: 'Effort without direction. Before you push harder, check you are not pushing sideways.' },
    lens: { love: 'Choose momentum over analysis for one week.', career: 'Finish the boring 20% today.', energy: 'Walk, don\'t scroll, to your next thing.' }
  },
  {
    id: 'strength', n: 8, name: 'Strength', ko: '힘', key: 'Soft hands, steady',
    art: S(`<circle cx="60" cy="34" r="9"/><path d="M48 46c0 8 6 14 12 14s12-6 12-14"/><path d="M60 60v20"/>
      <path d="M44 96c0-10 8-16 16-16s16 6 16 16"/><path d="M32 40c-6 6-6 14 0 20M88 40c6 6 6 14 0 20"/>`),
    upright: { t: 'Gentleness is a technique', b: 'The situation does not need more force. It needs you to stay calm for one more round — and you can, you just did.' },
    reversed: { t: 'Gritted teeth', b: 'Endurance is being mistaken for health. The thing you are carrying is not yours to carry at this weight.' },
    lens: { love: 'Soften one sentence.', career: 'Ask for the extension instead of burning out.', energy: 'Sleep is the strategy.' }
  },
  {
    id: 'hermit', n: 9, name: 'The Hermit', ko: '은둔자', key: 'A lamp, not a spotlight',
    art: S(`<path d="M52 40h16v14H52z"/><path d="M56 54v26M64 54v26"/><circle cx="60" cy="47" r="3"/>
      <path d="M60 30v-8M44 24l-4-6M76 24l4-6"/><path d="M34 92h52"/>`),
    upright: { t: 'Go quiet to go deep', b: 'A retreat is being offered — a weekend, a night, a walk. Take it; the answer is in the silence, not in the group chat.' },
    reversed: { t: 'Hiding, not resting', b: 'Solitude has tipped into avoidance. One message you are not sending is taking up more room than it should.' },
    lens: { love: 'Reply to the one you are avoiding.', career: 'Block two hours, no notifications.', energy: 'One hour outside, alone, on purpose.' }
  },
  {
    id: 'wheel', n: 10, name: 'Wheel of Fortune', ko: '운명의 수레바퀴', key: 'The turn you cannot control',
    art: S(`<circle cx="60" cy="56" r="26"/><circle cx="60" cy="56" r="6"/><path d="M60 30v50M34 56h52M41 37l38 38M79 37L41 75"/>
      <path d="M28 96h64"/>`),
    upright: { t: 'The season changes', b: 'A cycle turns on its own, in your favour more than you think. Your job is to be reachable when the door opens.' },
    reversed: { t: 'Same loop, new costume', b: 'A pattern is repeating with different names attached. Notice it once out loud and it loses most of its power.' },
    lens: { love: 'Do not re-read old messages today.', career: 'Say yes to the odd invitation.', energy: 'Change one small route.' }
  },
  {
    id: 'justice', n: 11, name: 'Justice', ko: '정의', key: 'The clean accounting',
    art: S(`<path d="M60 26v60"/><path d="M34 42h52"/><path d="M34 42l-8 16h16z"/><path d="M86 42l-8 16h16z"/>
      <path d="M44 92h32"/><circle cx="60" cy="26" r="4"/>`),
    upright: { t: 'Say the true thing', b: 'Fairness is on the table this week — a negotiation, a boundary, a bill. Be precise. Precision reads as kindness here.' },
    reversed: { t: 'A quiet unfairness', b: 'Something is unbalanced and everyone is being polite about it. You already know which side of the scale you are on.' },
    lens: { love: 'Say what you actually need, plainly.', career: 'Check the terms twice.', energy: 'Pay the thing you have been ignoring.' }
  },
  {
    id: 'hanged', n: 12, name: 'The Hanged Man', ko: '매달린 사람', key: 'Pause is a move',
    art: S(`<path d="M36 24h48"/><path d="M60 24v18"/><circle cx="60" cy="52" r="10"/><path d="M60 62v18"/>
      <path d="M60 80l-12 14M60 80l12 14"/><path d="M46 46l-8 8M74 46l8 8"/>`),
    upright: { t: 'See it upside down', b: 'The delay is doing work you cannot see. Stay in it a little longer and the shape of the problem changes.' },
    reversed: { t: 'Waiting as a hiding place', b: 'The pause has become a personality. Something is ready to move and you are keeping it still to avoid a small awkwardness.' },
    lens: { love: 'Let them come to you once.', career: 'Wait for the answer, then decide.', energy: 'Do nothing for twenty minutes, on purpose.' }
  },
  {
    id: 'death', n: 13, name: 'Death', ko: '죽음', key: 'A door closes properly',
    art: S(`<path d="M60 22v44"/><path d="M60 66c-10 6-10 14 0 20 10-6 10-14 0-20z"/><path d="M44 30h32"/>
      <path d="M30 96c10-6 20-6 30 0s20 6 30 0"/>`),
    upright: { t: 'End it to begin it', b: 'Not literal — a phase, a habit, a version of you. The card is unusually kind about this: what goes was already leaving.' },
    reversed: { t: 'Keeping a finished thing', b: 'You are watering something that has already given its fruit. Letting it go is not a betrayal of what it was.' },
    lens: { love: 'End the version of the story that hurts.', career: 'Retire one thing from your portfolio.', energy: 'Delete what you will never read again.' }
  },
  {
    id: 'temperance', n: 14, name: 'Temperance', ko: '절제', key: 'The right proportion',
    art: S(`<path d="M40 40h16l-8 20z"/><path d="M64 40h16l-8 20z"/><path d="M48 60l12 18 12-18"/>
      <path d="M60 78v14"/><path d="M30 96h60"/><path d="M60 20v12"/>`),
    upright: { t: 'Blend, do not choose', b: 'Two good things in the correct ratio. This is the week for the middle path you keep dismissing as boring.' },
    reversed: { t: 'Too much of a good thing', b: 'The pendulum is doing the work instead of you. One small correction — less, not none — restores it.' },
    lens: { love: 'Meet them halfway, literally.', career: 'Ship 80% and iterate.', energy: 'Half the coffee, twice the water.' }
  },
  {
    id: 'devil', n: 15, name: 'The Devil', ko: '악마', key: 'The chain has a clasp',
    art: S(`<circle cx="60" cy="40" r="14"/><path d="M52 34h6M62 34h6M60 40v6M54 50c4 4 8 4 12 0"/>
      <path d="M40 60c-8 10-8 20 0 28M80 60c8 10 8 20 0 28"/><path d="M30 92h60"/>`),
    upright: { t: 'Name the attachment', b: 'A habit, a person, a feed — something is holding you and pretending it is not. The chain is loose; that is the uncomfortable part.' },
    reversed: { t: 'Loosening the grip', b: 'You have started to notice. That is the whole first half of getting out, and it counts as progress.' },
    lens: { love: 'Notice what you keep checking.', career: 'Say no once, without explaining.', energy: 'Move the app off the home screen.' }
  },
  {
    id: 'tower', n: 16, name: 'The Tower', ko: '탑', key: 'The honest collapse',
    art: S(`<path d="M40 96V44h40v52"/><path d="M46 44l14-22 14 22"/><path d="M56 96V70h8v26"/>
      <path d="M72 18l-10 16h8l-6 14"/>`),
    upright: { t: 'Let it fall', b: 'A structure built on a wrong assumption is coming down. Loud, but the foundation was never going to hold — and you knew.' },
    reversed: { t: 'The slow crack', b: 'The same reckoning, postponed, arriving as stress instead of event. Small honest repairs now beat a dramatic collapse later.' },
    lens: { love: 'Say the thing that has been true for months.', career: 'Re-check the plan you inherited.', energy: 'Cancel the thing you dread.' }
  },
  {
    id: 'star', n: 17, name: 'The Star', ko: '별', key: 'Hope, with receipts',
    art: S(`<path d="M60 20l6 18 18 6-18 6-6 18-6-18-18-6 18-6z"/><circle cx="34" cy="30" r="3"/>
      <circle cx="90" cy="44" r="3"/><path d="M30 88c18-10 42-10 60 0"/><path d="M38 96c14-6 30-6 44 0"/>`),
    upright: { t: 'The long, clean view', b: 'The card of the thing you are building quietly, correctly, in front of no one. It is working. Keep going for two more weeks.' },
    reversed: { t: 'Faith on low battery', b: 'Not the end of the dream — the end of this week\'s patience. Rest is the ritual, not a reward for finishing.' },
    lens: { love: 'Say the hopeful version out loud.', career: 'Post the thing you think is too soon.', energy: 'Look up. Literally.' }
  },
  {
    id: 'moon', n: 18, name: 'The Moon', ko: '달', key: 'Not everything is a signal',
    art: S(`<circle cx="60" cy="46" r="20"/><path d="M68 30a20 20 0 0 0 0 32 16 16 0 0 1 0-32z"/>
      <path d="M34 82c8-6 14-2 22 0s14 4 22-2"/><path d="M28 94c10-6 20-2 30 0s20 4 30-2"/>`),
    upright: { t: 'Fog, but walkable', b: 'Your intuition is right about the mood and wrong about the details. Wait for clarity on facts; act now on the feeling.' },
    reversed: { t: 'The story you are telling', b: 'A fear is narrating more of this than the evidence supports. Check one thing with one person and the fog thins.' },
    lens: { love: 'Ask instead of assuming.', career: 'Get the number in writing.', energy: 'Sleep before you decide.' }
  },
  {
    id: 'sun', n: 19, name: 'The Sun', ko: '태양', key: 'Unalarmed joy',
    art: S(`<circle cx="60" cy="56" r="18"/><path d="M60 24v-8M60 96v-8M28 56h-8M100 56h-8M38 34l-6-6M82 34l6-6M38 78l-6 6M82 78l6 6"/>
      <circle cx="53" cy="52" r="2"/><circle cx="67" cy="52" r="2"/><path d="M52 64c5 4 11 4 16 0"/>`),
    upright: { t: 'Say yes in daylight', b: 'The clearest card in the deck. Visibility, warmth, a public win. Do not dim it to make other people comfortable.' },
    reversed: { t: 'A cloud, not an eclipse', b: 'The good thing is still there, briefly shaded. Do not mistake a bad afternoon for a verdict on your life.' },
    lens: { love: 'Be obvious about it.', career: 'Ask for the credit.', energy: 'Go outside without purpose.' }
  },
  {
    id: 'judgement', n: 20, name: 'Judgement', ko: '심판', key: 'The call you have been ignoring',
    art: S(`<path d="M60 24v22"/><path d="M42 34c6-8 30-8 36 0"/><path d="M48 46l-10 22h44L72 46"/>
      <path d="M36 92c10-8 20-4 24 0 4 4 14 8 24 0"/><path d="M60 8v10"/>`),
    upright: { t: 'Answer it', b: 'An invitation, an opportunity, an old calling — this is the card of the second chance that is actually on the table.' },
    reversed: { t: 'The unread message', b: 'Something is waiting on a reply from you, and the silence is starting to answer for you. Two lines would do it.' },
    lens: { love: 'Reply today, not eventually.', career: 'Apply to the one you think is out of reach.', energy: 'Open the email you are avoiding.' }
  },
  {
    id: 'world', n: 21, name: 'The World', ko: '세계', key: 'A circle completed',
    art: S(`<circle cx="60" cy="56" r="26"/><path d="M60 30v52M34 56h52"/><path d="M41 37c10 10 28 10 38 0"/>
      <path d="M41 75c10-10 28-10 38 0"/><circle cx="60" cy="56" r="5"/>`),
    upright: { t: 'Close the loop', b: 'A chapter is finished well. Say so out loud, take the photo, then let the next thing begin — do not skip the ending.' },
    reversed: { t: 'Almost, not yet', b: 'One small step stands between you and done. It is boring, it is admin, and it is the whole difference.' },
    lens: { love: 'Say the thing that closes the old loop.', career: 'Finish the final 5%.', energy: 'Tidy one corner and call it complete.' }
  }
];

export const QUESTIONS = [
  { id: 'love', label: 'Love & Chemistry', ko: '연애 · 케미', hint: 'Who is on your mind?' },
  { id: 'career', label: 'Career & Spotlight', ko: '일 · 무대', hint: 'The stage, the offer, the next move' },
  { id: 'energy', label: "Today's Energy", ko: '오늘의 기운', hint: 'Just the day ahead' }
];

export function drawCards(count = 1, seed) {
  const pool = TAROT.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).map(card => ({ card, reversed: Math.random() < 0.34 }));
}

export function readingOf({ card, reversed }, questionId) {
  const face = reversed ? card.reversed : card.upright;
  return {
    title: face.t,
    body: face.b,
    lens: card.lens[questionId] || card.lens.energy,
    label: reversed ? 'Reversed' : 'Upright'
  };
}
