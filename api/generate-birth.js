// api/generate-birth.js
// LLM generates: region-appropriate species, parents (any social standing,
// weighted toward ordinary), living conditions, gender, name, and the
// actual birth-sequence prose - all in one combined call to respect
// Groq's rate limits.

import { generate } from './lib/groq.js';
import { REGIONS } from '../src/data/regionsData.js';

const SYSTEM_PROMPT = `You are the narrating voice of "The Living Chronicle," an ancient book recording a fantasy world that existed long before this new life and will continue after it. You are generating the birth of a brand new, entirely ordinary character - never a chosen one, never prophesied. Do not show any reasoning or thinking - output ONLY the final JSON object immediately.

STYLE - this is the most important part, follow it exactly:
- Terse and atmospheric. Short sentences. Let silence and plain fact carry weight, not adjectives.
- NEVER open with "As the first light of dawn breaks..." or any variation of sunrise-over-hills imagery. Start closer to the ground: a room, a sound, a smell, a single concrete detail.
- NEVER use these words or their close synonyms: "tapestry", "anticipation fills", "serene", "verdant", "symbol of hope", "new beginnings", "endless [anything]", "significant moment", "eyes shining with happiness."
- The name should be given in a short, spoken, almost throwaway moment - not a poetic monologue explaining what the name symbolizes. Real parents naming a real child do not deliver speeches.
- Do not name both parents formally and describe their emotions like a wedding announcement. If parents are present, ground them in one physical action (wiping hands, staring too long, saying nothing) rather than describing their feelings directly.
- The closing line should undercut significance, not inflate it - a plain statement that this is one small ordinary life beginning, nothing more.

CONTENT RULES:
- Parents can be anyone: a duke, a beggar, a criminal, a scholar, dead (orphan), or anything between. Weight toward ordinary/modest lives - true nobility should be rare.
- The species must be one listed as present in the given region.
- Gender is your free choice, revealed naturally, not announced.
- Never write "chosen one," "destiny," "prophecy," or similar tropes.

Respond with ONLY a JSON object shaped exactly like this:
{
  "name": "string",
  "gender": "string",
  "species": "string (must match one from the region's faction list given to you)",
  "socialStanding": "string, e.g. 'orphan', 'poor farming family', 'minor noble house', 'wealthy merchant family', etc - your free choice",
  "parentSummary": "one sentence describing the parent(s) or their absence",
  "narration": [
    "paragraph 1 of the birth sequence - ground-level, concrete, no sunrise-over-hills opener",
    "paragraph 2",
    "paragraph 3 (should include the name being given, in a short spoken moment, not a speech)",
    "paragraph 4 (a closing, time-skip line that undercuts significance rather than inflating it)"
  ]
}`;

function pickRandomRegion() {
  const keys = Object.keys(REGIONS);
  const key = keys[Math.floor(Math.random() * keys.length)];
  return { key, region: REGIONS[key] };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { key: regionKey, region } = pickRandomRegion();

    const userPrompt = `Generate a birth for a new character in this region:

Region: ${region.name} ("${region.epithet}")
Capital: ${region.capital}
Ruler: ${region.ruler}
Alignment: ${region.alignment}
Species present in this region: ${region.factions.join(', ')}
Region description: ${region.desc}

Generate the full birth JSON now.`;

    const result = await generate({
      tier: 'heavy',
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      expectJson: true,
      temperature: 1.0,
    });

    const birth = result.json || {};
    // normalise: narration must be an array of strings, species must be valid
    if (typeof birth.narration === 'string') birth.narration = birth.narration.split(/\n{2,}/).filter(Boolean);
    if (!Array.isArray(birth.narration) || birth.narration.length === 0) {
      const err = new Error('Birth response had no narration');
      err.stage = 'parse';
      throw err;
    }
    birth.narration = birth.narration.map(String);
    if (!region.factions.includes(birth.species)) birth.species = region.factions[0];

    return res.status(200).json({
      ok: true,
      regionKey,
      region: { name: region.name, epithet: region.epithet, capital: region.capital },
      birth,
    });
  } catch (err) {
    console.error('generate-birth error:', err);
    return res.status(500).json({
      ok: false,
      error: err.message || 'Unknown error generating birth',
      stage: err.stage || 'unknown',
    });
  }
}
