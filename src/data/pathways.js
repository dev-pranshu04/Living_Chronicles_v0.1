// 50 childhood pathways, roughly 8 per primary stat + a few dual-stat options.
// primary: {stat, amount}, secondary: {stat, amount} (secondary is optional/smaller)

export const PATHWAYS = [
  // STR-leaning
  { id: 'p1', icon: '🪵', label: 'Hauling wood for the family hearth', primary: 'STR', amount: 4 },
  { id: 'p2', icon: '🐂', label: 'Working alongside the plow oxen', primary: 'STR', amount: 4, secondary: 'VIT', secAmount: 1 },
  { id: 'p3', icon: '🥊', label: 'Wrestling with the other children after chores', primary: 'STR', amount: 4, secondary: 'DEX', secAmount: 1 },
  { id: 'p4', icon: '⚒️', label: 'Apprenticing at the blacksmith\'s forge', primary: 'STR', amount: 5 },
  { id: 'p5', icon: '🪨', label: 'Hauling stone at the quarry edge', primary: 'STR', amount: 5 },
  { id: 'p6', icon: '🏋️', label: 'Practicing with a training weapon far too heavy for you', primary: 'STR', amount: 5, secondary: 'VIT', secAmount: 1 },
  { id: 'p7', icon: '🌾', label: 'Working the harvest fields at dawn', primary: 'STR', amount: 4, secondary: 'VIT', secAmount: 1 },
  { id: 'p8', icon: '🛠️', label: 'Helping raise barn beams and fence posts', primary: 'STR', amount: 4 },

  // DEX-leaning
  { id: 'p9', icon: '🌳', label: 'Climbing every tree in the orchard', primary: 'DEX', amount: 5 },
  { id: 'p10', icon: '🏹', label: 'Practicing with a hand-me-down sling', primary: 'DEX', amount: 4, secondary: 'STR', secAmount: 1 },
  { id: 'p11', icon: '🧵', label: 'Learning fine needlework from an aunt', primary: 'DEX', amount: 5 },
  { id: 'p12', icon: '🐟', label: 'Fishing the quiet stretch of the river', primary: 'DEX', amount: 4, secondary: 'WIS', secAmount: 1 },
  { id: 'p13', icon: '🎯', label: 'Throwing stones at targets for hours', primary: 'DEX', amount: 4 },
  { id: 'p14', icon: '🪤', label: 'Setting snares in the nearby woods', primary: 'DEX', amount: 5, secondary: 'WIS', secAmount: 1 },
  { id: 'p15', icon: '🤹', label: 'Learning tricks from a traveling performer', primary: 'DEX', amount: 5, secondary: 'CHA', secAmount: 1 },
  { id: 'p16', icon: '🧗', label: 'Sneaking along rooftops on a dare', primary: 'DEX', amount: 4 },

  // INT-leaning
  { id: 'p17', icon: '📖', label: 'Pestering the village scribe with questions', primary: 'INT', amount: 5 },
  { id: 'p18', icon: '🔢', label: 'Learning sums from the miller\'s ledgers', primary: 'INT', amount: 4 },
  { id: 'p19', icon: '🗺️', label: 'Studying old maps left in a dusty attic', primary: 'INT', amount: 5, secondary: 'WIS', secAmount: 1 },
  { id: 'p20', icon: '🪶', label: 'Copying letters until your hand cramped', primary: 'INT', amount: 4 },
  { id: 'p21', icon: '⚗️', label: 'Watching the herbalist mix her remedies', primary: 'INT', amount: 4, secondary: 'WIS', secAmount: 1 },
  { id: 'p22', icon: '🧩', label: 'Taking apart broken clocks to see how they worked', primary: 'INT', amount: 5 },
  { id: 'p23', icon: '📜', label: 'Memorizing the names of every noble house you heard of', primary: 'INT', amount: 4, secondary: 'CHA', secAmount: 1 },
  { id: 'p24', icon: '🌌', label: 'Tracking the stars from your window at night', primary: 'INT', amount: 5 },

  // WIS-leaning
  { id: 'p25', icon: '👁️', label: 'Watching people quietly instead of joining their games', primary: 'WIS', amount: 5 },
  { id: 'p26', icon: '🌿', label: 'Learning which plants were safe to eat', primary: 'WIS', amount: 4, secondary: 'VIT', secAmount: 1 },
  { id: 'p27', icon: '🐾', label: 'Following animal tracks for hours', primary: 'WIS', amount: 4, secondary: 'DEX', secAmount: 1 },
  { id: 'p28', icon: '🕯️', label: 'Sitting with the temple keeper during quiet hours', primary: 'WIS', amount: 5 },
  { id: 'p29', icon: '🌦️', label: 'Learning to read the weather from clouds and wind', primary: 'WIS', amount: 4 },
  { id: 'p30', icon: '🧓', label: 'Listening to the elders\' stories long after others lost interest', primary: 'WIS', amount: 5, secondary: 'CHA', secAmount: 1 },
  { id: 'p31', icon: '🪞', label: 'Noticing when people said one thing and meant another', primary: 'WIS', amount: 5 },
  { id: 'p32', icon: '🌙', label: 'Wandering alone at dusk, unafraid of the quiet', primary: 'WIS', amount: 4 },

  // CHA-leaning
  { id: 'p33', icon: '🎭', label: 'Telling tall tales to the younger children', primary: 'CHA', amount: 5 },
  { id: 'p34', icon: '🛒', label: 'Helping haggle prices at the market stall', primary: 'CHA', amount: 5, secondary: 'INT', secAmount: 1 },
  { id: 'p35', icon: '🎶', label: 'Singing at every festival that would have you', primary: 'CHA', amount: 4 },
  { id: 'p36', icon: '🤝', label: 'Making friends with every new face in the village', primary: 'CHA', amount: 4 },
  { id: 'p37', icon: '🍞', label: 'Talking your way into extra bread from the baker', primary: 'CHA', amount: 4, secondary: 'WIS', secAmount: 1 },
  { id: 'p38', icon: '🎪', label: 'Following a traveling troupe for a season', primary: 'CHA', amount: 5, secondary: 'DEX', secAmount: 1 },
  { id: 'p39', icon: '🗣️', label: 'Settling arguments between the other children', primary: 'CHA', amount: 5 },
  { id: 'p40', icon: '💌', label: 'Writing letters for villagers who couldn\'t write themselves', primary: 'CHA', amount: 4, secondary: 'INT', secAmount: 1 },

  // VIT-leaning
  { id: 'p41', icon: '🏃', label: 'Running the long road to the next village and back', primary: 'VIT', amount: 5 },
  { id: 'p42', icon: '❄️', label: 'Swimming in the river even in the cold months', primary: 'VIT', amount: 5 },
  { id: 'p43', icon: '🌾', label: 'Working from dawn to dusk without complaint', primary: 'VIT', amount: 4, secondary: 'STR', secAmount: 1 },
  { id: 'p44', icon: '🛌', label: 'Recovering from a long illness that nearly took you', primary: 'VIT', amount: 5 },
  { id: 'p45', icon: '🪓', label: 'Chopping firewood through every kind of weather', primary: 'VIT', amount: 4, secondary: 'STR', secAmount: 1 },
  { id: 'p46', icon: '🏔️', label: 'Wandering far into the hills and always finding your way back', primary: 'VIT', amount: 4, secondary: 'WIS', secAmount: 1 },
  { id: 'p47', icon: '🌡️', label: 'Enduring the fevers that took other children in your village', primary: 'VIT', amount: 5 },
  { id: 'p48', icon: '🐎', label: 'Riding half-broken horses no one else would touch', primary: 'VIT', amount: 4, secondary: 'DEX', secAmount: 1 },

  // dual/mixed
  { id: 'p49', icon: '⚖️', label: 'Balancing chores, study, and play in equal measure', primary: 'WIS', amount: 3, secondary: 'INT', secAmount: 2 },
  { id: 'p50', icon: '🕊️', label: 'Simply being a child, without much direction at all', primary: 'VIT', amount: 2, secondary: 'CHA', secAmount: 2 },
]

export function applyPathway(stats, pathwayId) {
  const p = PATHWAYS.find(x => x.id === pathwayId);
  if (!p) return stats;
  const next = { ...stats };
  next[p.primary] = (next[p.primary] || 0) + p.amount;
  if (p.secondary) next[p.secondary] = (next[p.secondary] || 0) + (p.secAmount || 1);
  return next;
}

export function rollBaselineStats() {
  const stats = {};
  ['STR', 'DEX', 'INT', 'WIS', 'CHA', 'VIT'].forEach(s => {
    stats[s] = Math.floor(1 + Math.random() * 3); // 1-3, a barely-formed infant baseline
  });
  return stats;
}
