// api/generate-scene.js
// Generates narration for the main gameplay loop. Takes the character's
// current state + compressed memory + recent events as context, and
// either a predefined action or freeform player text as input.

import { generate } from './lib/groq.js';

const SYSTEM_PROMPT = `You are the narrating voice of "The Living Chronicle." You narrate what happens next in a character's life, in literary present-tense prose, 2-4 short paragraphs. The world does not revolve around this character - it continues regardless of their choices. Never invent "chosen one" tropes. Do not show any reasoning or thinking - output ONLY the final JSON object immediately.

Most of the time, nothing dangerous happens - ordinary life continues (people you pass, small tasks, weather, the texture of a day). Only occasionally - rarely, and only when it makes sense given context - introduce a genuine "vital event": real danger with real stakes (a threat, a raid, an accident, a confrontation). Do not manufacture danger every turn. Vary what actually happens; never repeat the same type of event twice in a row.

If the player's action is a persuasion/social attempt (talking their way out of danger, convincing someone), judge the QUALITY of their specific words combined with their character's relevant stat - a clever, specific argument from a capable character should have a real chance to work, a weak or generic attempt should not, regardless of stats alone. State an internal successChance from 0-100 reflecting this judgment, then narrate an outcome consistent with a roll against that chance (you decide the roll internally and narrate accordingly - be willing to narrate failure even for good attempts sometimes, and success for adequate attempts other times, since nothing is guaranteed).

Respond with ONLY a JSON object:
{
  "narration": "the scene prose, 2-4 paragraphs, plain text with \\n\\n between paragraphs",
  "successChance": number or null (only relevant if this was a persuasion/skill attempt, else null),
  "outcome": "success" | "failure" | "neutral" | null,
  "statChanges": { "STR": 0, "DEX": 0, "INT": 0, "WIS": 0, "CHA": 0, "VIT": 0 } (small deltas if warranted by the action, usually all 0),
  "chapterBreak": boolean (true only if this feels like a natural chapter close),
  "openThreadIntroduced": "string or null - a loose end this scene introduced, if any",
  "isVitalEvent": boolean (true ONLY if this scene introduces real, immediate danger requiring a response),
  "vitalEventTitle": "string or null - short title like 'A BANDIT RAID APPROACHING', only if isVitalEvent is true",
  "vitalEventOptions": ["array of 2-3 short action choices", "only if isVitalEvent is true, else empty array"]
}`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      characterName, species, stats, regionName, capital,
      storySoFar, recentEvents, action, isFreeform,
    } = req.body || {};

    if (!characterName || !action) {
      return res.status(400).json({ ok: false, error: 'Missing required fields: characterName, action' });
    }

    const userPrompt = `Character: ${characterName}, a ${species}, currently in ${capital}, ${regionName}.
Stats: ${JSON.stringify(stats || {})}

Story so far (compressed summary): ${storySoFar || 'This is the beginning of the story, right after entering the world.'}

Recent world events the character may be aware of: ${(recentEvents || []).join(' | ') || 'None yet.'}

The player's action: "${action}"
${isFreeform ? '(This was freely typed by the player - judge it as a real, specific attempt, not a generic button choice.)' : '(This was a predefined action button.)'}

Generate the next scene now.`;

    const result = await generate({
      tier: 'workhorse',
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      expectJson: true,
      temperature: 0.95,
    });

    const scene = result.json || {};
    if (Array.isArray(scene.narration)) scene.narration = scene.narration.join('\n\n');
    if (typeof scene.narration !== 'string' || !scene.narration.trim()) {
      const err = new Error('Scene response had no narration');
      err.stage = 'parse';
      throw err;
    }
    return res.status(200).json({ ok: true, scene });
  } catch (err) {
    console.error('generate-scene error:', err);
    return res.status(500).json({
      ok: false,
      error: err.message || 'Unknown error generating scene',
      stage: err.stage || 'unknown',
    });
  }
}
