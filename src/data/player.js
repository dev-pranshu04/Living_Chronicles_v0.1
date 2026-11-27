import { REGIONS } from './regionsData'

export const NAME_POOL = [
  "Aren","Sael","Mira","Tobin","Ysolde","Corin","Wren","Halric","Nyla","Doran",
  "Fenwick","Sorra","Bram","Liora","Petran","Ashka","Merik","Thalia","Gorun","Elin",
  "Kaelen","Rosalind","Ulric","Vesna","Tam","Odile","Rurik","Iona","Brennan","Selka"
]

export const WEALTH_TIERS = [
  { tier: "orphan", weight: 15, text: "an orphan — no parents of your own, taken in by whoever in the village had room at their table" },
  { tier: "poor", weight: 35, text: "a poor family, the kind that counts every coin twice before spending it" },
  { tier: "modest", weight: 30, text: "a modest household — never hungry, never comfortable either" },
  { tier: "wealthy", weight: 15, text: "a wealthy trading family, well known in the local markets" },
  { tier: "noble", weight: 5, text: "a minor noble house, though far from the seats of real power" },
]

export const STAT_LEANING = { STR: "Swordsman", DEX: "Rogue", INT: "Mage", WIS: "Alchemist", CHA: "Diplomat", VIT: "Wanderer" }

export const STAT_FLAVOR = {
  STR: v => v >= 15 ? "Even as a child, your grip could crack walnuts bare-handed." : v >= 10 ? "Sturdy enough, for a child who'd rather run than fight." : "Thin-armed, quick to tire, quicker to get back up.",
  DEX: v => v >= 15 ? "You never once fell climbing the orchard trees." : v >= 10 ? "Steady hands, steady feet, nothing remarkable yet." : "Clumsy in a way that made the other children laugh.",
  INT: v => v >= 15 ? "You asked questions the village elders couldn't answer." : v >= 10 ? "Curious enough, when something caught your attention." : "Books never held your attention for long.",
  WIS: v => v >= 15 ? "You noticed things others walked straight past." : v >= 10 ? "A quiet watchfulness, when you bothered to look." : "The world's smaller signs mostly passed you by.",
  CHA: v => v >= 15 ? "Strangers warmed to you before you said a word." : v >= 10 ? "Pleasant enough company, nothing more." : "You were never the one people remembered in a room.",
  VIT: v => v >= 15 ? "Illness never seemed to find you." : v >= 10 ? "You got sick like anyone else, and got better like anyone else." : "A frail start — more than one winter nearly took you.",
}

function weightedPick(arr) {
  const total = arr.reduce((s, x) => s + x.weight, 0)
  let r = Math.random() * total
  for (const item of arr) {
    if (r < item.weight) return item
    r -= item.weight
  }
  return arr[arr.length - 1]
}

function cleanFaction(f) {
  return f.replace(/\s*\(.*?\)\s*/g, '').trim()
}

function rollStat() {
  return Math.floor(6 + Math.random() * 13) // 6-18
}

export function generateBirth() {
  const regionKeys = Object.keys(REGIONS)
  const regionKey = regionKeys[Math.floor(Math.random() * regionKeys.length)]
  const region = REGIONS[regionKey]
  const speciesPool = region.factions.map(cleanFaction)
  const species = speciesPool[Math.floor(Math.random() * speciesPool.length)]
  const wealth = weightedPick(WEALTH_TIERS)
  const name = NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)]

  const stats = {}
  ;["STR", "DEX", "INT", "WIS", "CHA", "VIT"].forEach(s => { stats[s] = rollStat() })

  return { regionKey, region, species, wealth, name, stats, age: 16 }
}

export function buildBirthLines(p) {
  const nameLine = p.wealth.tier === "orphan"
    ? `No parent stood over your cradle to name you. It was ${["the village elder","a passing healer","the woman who found you"][Math.floor(Math.random()*3)]} who finally said, softly: "We'll call this one <span class="birth-highlight">${p.name}</span>."`
    : `Someone leans over the newborn's face for a long moment. Then, softly, as if trying it out: "We will call this one <span class="birth-highlight">${p.name}</span>."`

  return [
    `Upon the continent's reach known as <span class="birth-highlight">${p.region.name}</span> — ${p.region.epithet} — a child is about to draw its first breath. A ${p.species}, born to ${p.wealth.text}.`,
    `The child comes just before dawn. Small. Alive.`,
    nameLine,
    `Years pass in the small ways that years pass everywhere — seasons, chores, scraped knees, the slow shape of a person taking form, here in the lands ruled from ${p.region.capital}.`,
    `This is where your life begins. The rest... has not been written yet.`,
  ]
}
