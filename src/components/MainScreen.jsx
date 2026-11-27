import { useState, useEffect, useRef, useCallback } from 'react'
import { useTypewriter } from '../hooks/useTypewriter.js'
import InfoModal from './InfoModal.jsx'
import JournalModal from './JournalModal.jsx'
import { getGameClock } from '../data/gameClock.js'
import tavern from '../assets/tavern.webp'

const ACTION_BUTTONS = [
  ["💬", "Talk to NPC"], ["🔍", "Explore the area"], ["🗡", "Train your skills"],
  ["🪙", "Work for money"], ["📖", "Study and learn"], ["🌙", "Rest and sleep"],
]

const STARTING_INVENTORY = {
  orphan: [{ t: "Worn Traveler's Clothes", s: 'All you have. It will have to do.' }, { t: '2 Copper', s: 'Barely anything.' }],
  poor: [{ t: "Patched Clothes", s: "Mended more than once." }, { t: '8 Silver', s: 'A small, careful savings.' }],
  modest: [{ t: "Sturdy Clothes", s: 'Practical, unremarkable.' }, { t: '15 Silver', s: 'Enough to get by for a while.' }],
  wealthy: [{ t: "Fine Traveling Coat", s: 'Better made than most will ever own.' }, { t: '40 Silver', s: 'A comfortable sum.' }],
  noble: [{ t: "Tailored Garments", s: "Marks you as someone of standing." }, { t: '2 Gold, 20 Silver', s: 'A noble\'s modest allowance.' }, { t: 'Signet Ring', s: 'Bears a minor house crest.' }],
}

function inventoryFor(socialStanding) {
  if (!socialStanding) return STARTING_INVENTORY.modest
  const s = socialStanding.toLowerCase()
  if (s.includes('orphan')) return STARTING_INVENTORY.orphan
  if (s.includes('poor')) return STARTING_INVENTORY.poor
  if (s.includes('wealthy')) return STARTING_INVENTORY.wealthy
  if (s.includes('noble')) return STARTING_INVENTORY.noble
  return STARTING_INVENTORY.modest
}

function timeAgoLabel(timestamp) {
  const secs = Math.floor((Date.now() - timestamp) / 1000)
  if (secs < 60) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ago`
}

function buildInfoContent(key, player, events, inventory) {
  switch (key) {
    case 'relationships': return { title: '❤ RELATIONSHIPS', items: [] }
    case 'inventory': return { title: '🎒 INVENTORY', items: inventory }
    case 'settings': return { title: '⚙ SETTINGS', items: [{ t: 'Text Speed', s: 'Normal' }, { t: 'Visual Mode', s: 'Off by default' }] }
    case 'npcs': return { title: '🧑 NPCS ENCOUNTERED', items: [] }
    case 'timeline': return { title: '⏳ TIMELINE', items: events.map(([day, txt]) => ({ t: day, s: txt })) }
    case 'codex': return {
      title: '📚 CODEX', items: [
        { t: 'The Six Stats', s: 'STR, DEX, INT, WIS, CHA, VIT — the traits every life is born with, in different measure.' },
        { t: 'On Vital Events', s: 'Not every danger can be avoided by strength alone. Words, timing, and nerve matter just as much.' },
      ]
    }
    default: return { title: '', items: [] }
  }
}

export default function MainScreen({ player, events, logEvent, onNavigateMap, onStatsChange }) {
  const [visualMode, setVisualMode] = useState(false)
  const [infoKey, setInfoKey] = useState(null)
  const [freeformMain, setFreeformMain] = useState('')
  const [freeformVital, setFreeformVital] = useState('')
  const [narrationText, setNarrationText] = useState('')
  const [storySoFar, setStorySoFar] = useState('This is the very beginning - the character just finished childhood and is about to step into the world for the first time.')
  const [isThinking, setIsThinking] = useState(true)
  const [requestError, setRequestError] = useState(null)
  const [vitalEvent, setVitalEvent] = useState(null)
  const [worldEvents, setWorldEvents] = useState([]) // { text, category, timestamp }
  const [journalEntries, setJournalEntries] = useState([])
  const [gameClock, setGameClock] = useState(() => getGameClock(player.startTimestamp || Date.now()))
  const hasFetchedOpening = useRef(false)
  const inventory = inventoryFor(player.socialStanding)

  const narrationHtml = narrationText.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>')
  const { rendered } = useTypewriter(narrationHtml, 12, narrationText)

  const info = infoKey && infoKey !== 'journal' ? buildInfoContent(infoKey, player, events, inventory) : null

  // Live game clock - ticks based on real elapsed time (1 real week = 1 game year)
  useEffect(() => {
    const interval = setInterval(() => {
      setGameClock(getGameClock(player.startTimestamp || Date.now()))
    }, 15000)
    return () => clearInterval(interval)
  }, [player.startTimestamp])

  // Periodic world events every 15s - feeds both World Pulse and Active Rumors
  const fetchWorldEvent = useCallback(async () => {
    try {
      const res = await fetch('/api/generate-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regionName: player.region.name,
          capital: player.region.capital,
          recentEventTexts: worldEvents.slice(0, 6).map(e => e.text),
        }),
      })
      const data = await res.json()
      if (data.ok) {
        setWorldEvents(prev => [{ ...data.event, timestamp: Date.now() }, ...prev].slice(0, 20))
      }
    } catch (err) {
      console.error('World event fetch failed:', err)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.region, worldEvents])

  useEffect(() => {
    fetchWorldEvent() // seed one immediately
    const interval = setInterval(fetchWorldEvent, 15000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function callScene(actionText, isFreeform, isOpening = false) {
    setIsThinking(true)
    setRequestError(null)

    try {
      const res = await fetch('/api/generate-scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterName: player.name,
          species: player.species,
          stats: player.stats,
          regionName: player.region.name,
          capital: player.region.capital,
          storySoFar,
          recentEvents: events.map(([, txt]) => txt),
          action: actionText,
          isFreeform,
        }),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'The Chronicle failed to respond')

      const scene = data.scene
      setNarrationText(scene.narration || 'The Chronicle falls briefly silent.')
      setStorySoFar(prev => `${prev} Then: ${actionText} — ${(scene.narration || '').slice(0, 200)}...`)

      // Auto-journal: every scene gets logged as a compact entry
      setJournalEntries(prev => [
        { text: (scene.narration || '').split('\n')[0].slice(0, 140), timeLabel: timeAgoLabel(Date.now()), type: 'auto', timestamp: Date.now() },
        ...prev,
      ].slice(0, 30))

      if (scene.statChanges && onStatsChange) {
        const hasChange = Object.values(scene.statChanges).some(v => v && v !== 0)
        if (hasChange) onStatsChange(scene.statChanges)
      }

      if (scene.isVitalEvent) {
        setVitalEvent({
          title: scene.vitalEventTitle || 'SOMETHING IS HAPPENING',
          options: scene.vitalEventOptions && scene.vitalEventOptions.length > 0 ? scene.vitalEventOptions : ['Act', 'Wait', 'Flee'],
        })
      } else {
        setVitalEvent(null)
      }

      if (!isOpening) {
        let logLine = actionText
        if (scene.outcome && scene.outcome !== 'neutral') logLine += ` (${scene.outcome})`
        logEvent(logLine)
      }
    } catch (err) {
      console.error('Scene generation error:', err)
      setRequestError(err.message)
      if (isOpening) {
        setNarrationText('The Chronicle is momentarily silent. (Could not reach the AI: ' + err.message + ') Try refreshing, or check that your Groq API key is set correctly in Vercel.')
      } else {
        logEvent(`The Chronicle's ink faltered. (${err.message})`)
      }
    } finally {
      setIsThinking(false)
    }
  }

  useEffect(() => {
    if (hasFetchedOpening.current) return
    hasFetchedOpening.current = true
    callScene(`${player.name} steps outside for the very first time as themselves, ready to begin their life.`, false, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function submitFreeform(text, setFn) {
    const val = text.trim()
    if (!val || isThinking) return
    callScene(val, true)
    setFn('')
  }

  function performAction(actionText) {
    if (isThinking) return
    callScene(actionText, false)
  }

  function addManualJournalEntry(text) {
    setJournalEntries(prev => [{ text, timeLabel: timeAgoLabel(Date.now()), type: 'manual', timestamp: Date.now() }, ...prev])
  }

  const rumors = worldEvents.filter(e => e.category === 'rumor').slice(0, 2)
  const pulseItems = worldEvents.slice(0, 5)

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar-hud">
        <div className="frame hud-logo"><span className="c-tl"></span><span className="c-br"></span>
          <div className="t1">THE LIVING</div><div className="t2">CHRONICLE</div>
        </div>
        <div className="frame hud-block"><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">LOCATION</div>
          <div className="hud-value">{player.region.capital}</div>
          <div className="hud-sub">{player.region.name}</div>
        </div>
        <div className="frame hud-block"><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">WEATHER</div>
          <div className="hud-value"><span className="hud-icon">🌧</span>Light Rain</div>
          <div className="hud-sub">14°C</div>
        </div>
        <div className="frame hud-block"><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">VILLAGE MOOD</div>
          <div className="hud-value"><span className="hud-icon">😐</span>Calm</div>
          <div className="hud-sub">Everything seems quiet.</div>
        </div>
        <div className="frame hud-block" style={{ flex: 1.4 }}><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">ACTIVE RUMORS</div>
          {rumors.length === 0 ? (
            <div className="hud-sub">Nothing worth repeating, yet.</div>
          ) : rumors.map((r, i) => <div key={i} className="hud-sub">• {r.text}</div>)}
        </div>
        <div className="frame hud-block"><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">WORLD TIME</div>
          <div className="hud-value"><span className="hud-icon">⏳</span>{gameClock.display}</div>
          <div className="hud-sub">{gameClock.timeDisplay}</div>
        </div>
      </div>

      <div className="main-body">
        <div className="col-left">
          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">DAY &amp; TIME</div>
            <div style={{ fontSize: '19px' }}>{gameClock.display}</div>
            <div className="hud-sub">{gameClock.timeDisplay}</div>
          </div>
          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">PLAYER</div>
            <div className="player-row">
              <div className="player-portrait">👤</div>
              <div>
                <div className="player-name">{player.name}</div>
                <div className="player-sub">Age {player.age} · {player.species}</div>
                {player.socialStanding && <div className="player-sub">{player.socialStanding}</div>}
                <div className="player-sub">Reputation: Neutral</div>
              </div>
            </div>
          </div>
          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">STATS</div>
            {['STR', 'DEX', 'INT', 'WIS', 'CHA', 'VIT'].map(label => (
              <div key={label} className="stat-row">
                <div className="label">{label}</div>
                <div className="stat-bar"><i style={{ width: `${Math.min(100, player.stats[label] / 20 * 100)}%` }}></i></div>
                <div className="stat-num">{player.stats[label]}</div>
              </div>
            ))}
          </div>
          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">ENERGY</div>
            <div className="stat-row"><div className="stat-bar" style={{ height: '10px' }}><i style={{ width: '84%' }}></i></div><div className="stat-num">84</div></div>
          </div>
          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">QUICK LINKS</div>
            <div className="quicklink" onClick={onNavigateMap}>🗺 World Map ›</div>
            <div className="quicklink" onClick={() => setInfoKey('journal')}>📓 Journal ›</div>
            <div className="quicklink" onClick={() => setInfoKey('relationships')}>❤ Relationships ›</div>
            <div className="quicklink" onClick={() => setInfoKey('inventory')}>🎒 Inventory ›</div>
            <div className="quicklink" onClick={() => setInfoKey('settings')}>⚙ Settings ›</div>
          </div>
        </div>

        <div className="col-center">
          <div className="frame narration-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="narration-header">
              <span>NARRATION {isThinking && <span style={{ opacity: 0.6 }}>· the Chronicle is writing...</span>}</span>
              <div className="mode-toggle" onClick={() => setVisualMode(v => !v)}>
                <span>Visual Mode</span>
                <div className={`toggle-track ${!visualMode ? 'on' : ''}`}><div className="toggle-thumb"></div></div>
                <span>Text Mode</span>
              </div>
            </div>
            {visualMode && (
              <div className="narration-scene"><img src={tavern} alt={player.region.capital} /></div>
            )}
            <div className="narration-text scroll" style={{ opacity: isThinking && narrationText ? 0.5 : 1, transition: 'opacity 200ms ease' }} dangerouslySetInnerHTML={{ __html: rendered || (isThinking ? 'The Chronicle is writing your first moments in the world...' : '') }} />
          </div>

          <div className="frame actions-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="action-grid">
              {ACTION_BUTTONS.map(([icon, label]) => (
                <div
                  key={label}
                  className="action-btn"
                  style={{ opacity: isThinking ? 0.5 : 1, pointerEvents: isThinking ? 'none' : 'auto' }}
                  onClick={() => performAction(`${icon} ${label}`)}
                >
                  {icon} {label}
                </div>
              ))}
            </div>
            <div className="frame freeform-row"><span className="c-tl"></span><span className="c-br"></span>
              <input
                className="freeform-input" placeholder={isThinking ? "Waiting for the Chronicle..." : "Or do something else…"}
                value={freeformMain}
                disabled={isThinking}
                onChange={e => setFreeformMain(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') submitFreeform(freeformMain, setFreeformMain) }}
              />
              <div className="freeform-divider"></div>
              <div
                className="freeform-submit"
                style={{ opacity: isThinking ? 0.5 : 1, pointerEvents: isThinking ? 'none' : 'auto' }}
                onClick={() => submitFreeform(freeformMain, setFreeformMain)}
              >
                {isThinking ? '···' : 'SUBMIT →'}
              </div>
            </div>
            {requestError && (
              <div style={{ color: '#d98077', fontSize: '14px', marginTop: '8px' }}>
                The Chronicle stumbled: {requestError}. Try again.
              </div>
            )}
          </div>
        </div>

        <div className="col-right">
          {vitalEvent ? (
            <div className="frame vital-panel"><span className="c-tl"></span><span className="c-br"></span>
              <div className="vital-title">⚠ {vitalEvent.title}</div>
              <div className="vital-btns">
                {vitalEvent.options.map(opt => (
                  <div
                    key={opt}
                    className="vital-btn"
                    style={{ opacity: isThinking ? 0.5 : 1, pointerEvents: isThinking ? 'none' : 'auto' }}
                    onClick={() => performAction(opt)}
                  >
                    {opt}
                  </div>
                ))}
              </div>
              <div className="frame freeform-row compact"><span className="c-tl"></span><span className="c-br"></span>
                <input
                  className="freeform-input" placeholder="Or type your own action…"
                  value={freeformVital}
                  disabled={isThinking}
                  onChange={e => setFreeformVital(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') submitFreeform(freeformVital, setFreeformVital) }}
                />
                <div className="freeform-divider"></div>
                <div
                  className="freeform-submit"
                  style={{ opacity: isThinking ? 0.5 : 1, pointerEvents: isThinking ? 'none' : 'auto' }}
                  onClick={() => submitFreeform(freeformVital, setFreeformVital)}
                >
                  {isThinking ? '···' : 'SUBMIT →'}
                </div>
              </div>
            </div>
          ) : (
            <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
              <div className="panel-title">STATUS</div>
              <div style={{ fontSize: '15px', color: 'var(--text-muted)', fontStyle: 'italic' }}>All quiet, for now.</div>
            </div>
          )}

          <div className="frame stat-panel"><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">✦ WORLD PULSE</div>
            {pulseItems.length === 0 ? (
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontStyle: 'italic' }}>The world stirs quietly...</div>
            ) : pulseItems.map((e, i) => (
              <div key={i} className="pulse-item"><span className="txt">{e.text}</span><span className="time">{timeAgoLabel(e.timestamp)}</span></div>
            ))}
          </div>

          <div className="frame stat-panel scroll" style={{ flex: 1 }}><span className="c-tl"></span><span className="c-br"></span>
            <div className="panel-title">RECENT EVENTS</div>
            {events.map(([day, txt], i) => (
              <div key={i} className="event-item"><span className="time">{day}</span><span className="txt">{txt}</span></div>
            ))}
          </div>
        </div>
      </div>

      <div className="bottom-nav">
        <div className="nav-links">
          <div className="nav-link" onClick={onNavigateMap}>🗺 Map</div>
          <div className="nav-link" onClick={() => setInfoKey('journal')}>📓 Journal</div>
          <div className="nav-link" onClick={() => setInfoKey('npcs')}>🧑 NPCs</div>
          <div className="nav-link" onClick={() => setInfoKey('timeline')}>⏳ Timeline</div>
          <div className="nav-link" onClick={() => setInfoKey('codex')}>📚 Codex</div>
        </div>
        <div className="footer-quote">"The world is not waiting. It is becoming."</div>
      </div>

      {infoKey === 'journal' && (
        <JournalModal entries={journalEntries} onAddEntry={addManualJournalEntry} onClose={() => setInfoKey(null)} />
      )}
      {info && <InfoModal title={info.title} items={info.items} onClose={() => setInfoKey(null)} />}
    </div>
  )
}
