// api/generate-event.js
// Generates a single short world-event line, used for the periodically
// refreshing World Pulse / Active Rumors feed. Lightweight tier - cheap,
// fast, high frequency by design (called every 15s while a player is active).

import { generate } from './lib/groq.js';

const SYSTEM_PROMPT = `You generate ONE short line of world news for a fantasy chronicle's background event feed. Do not show reasoning - output ONLY the JSON object immediately.

Rules:
- One short sentence, news-ticker style. Under 15 words.
- Roughly 70% of the time, generate a CONFIRMED event (something that definitely happened). Roughly 30% of the time, generate an unconfirmed RUMOR (something that might not be true, phrased with uncertainty - "It's said that...", "Word is spreading that...").
- Draw from ordinary world texture: weather, trade, politics, small crime, festivals, travel, minor conflicts. Rarely (not every time), something more significant.
- Do not repeat the same topic as recent events given to you.
- Keep it grounded in the given region/world context, but events can also come from elsewhere in the world reaching this region as news.

Respond with ONLY this JSON:
{
  "text": "the event line",
  "category": "confirmed" | "rumor",
  "location": "short place name this is about"
}`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { regionName, capital, recentEventTexts } = req.body || {};

    const userPrompt = `World context: the player is currently in ${capital || 'a village'}, ${regionName || 'a fantasy kingdom'}.
Recent events already shown (don't repeat these topics): ${(recentEventTexts || []).slice(0, 6).join(' | ') || 'none yet'}

Generate one new event line now.`;

    const result = await generate({
      tier: 'light',
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      expectJson: true,
      temperature: 1.1,
    });

    return res.status(200).json({ ok: true, event: result.json });
  } catch (err) {
    console.error('generate-event error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Unknown error generating event' });
  }
}
