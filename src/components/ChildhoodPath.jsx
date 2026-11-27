import { useState, useMemo } from 'react'
import { PATHWAYS, applyPathway, rollBaselineStats } from '../data/pathways.js'
import { STAT_LEANING } from '../data/player.js'

const AGES = [3, 4, 5, 6, 7, 8, 9, 10]
const CATEGORY_MAP = { STR: 'Strength & Labor', DEX: 'Dexterity & Craft', INT: 'Intellect & Learning', WIS: 'Wisdom & Instinct', CHA: 'Charisma & Voice', VIT: 'Vitality & Endurance' }

export default function ChildhoodPath({ onComplete }) {
  const [ageIndex, setAgeIndex] = useState(0) // index into AGES
  const [stats, setStats] = useState(() => rollBaselineStats())
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [showingResult, setShowingResult] = useState(false)
  const [lastPick, setLastPick] = useState(null)

  const age = AGES[ageIndex]
  const isFinalAge = age === 10

  const grouped = useMemo(() => {
    const groups = {}
    PATHWAYS.forEach(p => {
      const cat = CATEGORY_MAP[p.primary]
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(p)
    })
    return groups
  }, [])

  function pickPathway(pathway) {
    const newStats = applyPathway(stats, pathway.id)
    setStats(newStats)
    setLastPick(pathway)
    setShowingResult(true)
  }

  function continueToNext() {
    setShowingResult(false)
    setLastPick(null)
    if (isFinalAge) {
      onComplete(stats, age)
    } else {
      setAgeIndex(i => i + 1)
    }
  }

  let topStat = 'STR'
  Object.entries(stats).forEach(([k, v]) => { if (v > stats[topStat]) topStat = k })

  // ---- Result screen after picking a pathway for this age ----
  if (showingResult) {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '40px 0' }}>
        <div className="frame reveal-box" style={{ margin: 'auto' }}>
          <span className="c-tl"></span><span className="c-br"></span>
          <div className="reveal-title">AGE {age}</div>
          <div className="ornament"><span>◆</span></div>
          <div style={{ fontSize: '17px', color: '#d8cba9', textAlign: 'center', marginBottom: '14px' }}>
            {lastPick.icon} {lastPick.label}
          </div>

          {['STR', 'DEX', 'INT', 'WIS', 'CHA', 'VIT'].map(key => (
            <div key={key} className="reveal-stat-row shown">
              <div className="reveal-stat-flavor"></div>
              <div className="reveal-stat-name">{key}</div>
              <div className="reveal-stat-num">{stats[key]}</div>
            </div>
          ))}

          {isFinalAge && (
            <div className="reveal-closing shown">
              Elders already whisper you might make a fine {STAT_LEANING[topStat]} one day — but nothing is decided yet.
            </div>
          )}

          <div className="reveal-enter shown">
            <div className="frame btn primary" onClick={continueToNext}>
              <span className="c-tl"></span><span className="c-br"></span>
              ◆ {isFinalAge ? 'Enter the World' : `Continue to Age ${AGES[ageIndex + 1]}`}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ---- Baseline reveal at age 3 (too young to choose anything yet) ----
  if (age === 3 && !lastPick && ageIndex === 0) {
    // show baseline once, then let them pick their first pathway
  }

  // ---- Choice screen for this age ----
  const categories = Object.keys(grouped)
  const visibleCategories = selectedFilter === 'all' ? categories : [CATEGORY_MAP[selectedFilter]]

  return (
    <div style={{ width: '100%', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '40px 0' }}>
      <div className="frame reveal-box" style={{ width: '820px', maxWidth: '94vw', margin: 'auto' }}>
        <span className="c-tl"></span><span className="c-br"></span>
        <div className="reveal-title">AGE {age}</div>
        <div className="ornament"><span>◆</span></div>
        <div style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '16px', textAlign: 'center', fontStyle: 'italic' }}>
          {age === 3
            ? "Too young yet to have chosen much - but even now, something starts to take shape. What draws your attention?"
            : `What do you spend your ${age}th year drawn toward?`}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '16px' }}>
          {['all', 'STR', 'DEX', 'INT', 'WIS', 'CHA', 'VIT'].map(f => (
            <div
              key={f}
              onClick={() => setSelectedFilter(f)}
              style={{
                padding: '5px 12px', fontSize: '13px', cursor: 'pointer', border: '1px solid var(--border-gold)',
                background: selectedFilter === f ? 'var(--accent-gold)' : 'transparent',
                color: selectedFilter === f ? '#1b1710' : 'var(--text-muted)',
              }}
            >
              {f === 'all' ? 'All Paths' : f}
            </div>
          ))}
        </div>

        <div style={{ maxHeight: '48vh', overflowY: 'auto', paddingRight: '6px' }}>
          {visibleCategories.map(cat => (
            <div key={cat} style={{ marginBottom: '14px' }}>
              <div style={{ fontFamily: 'MedievalSharp', fontSize: '13px', color: 'var(--accent-gold)', marginBottom: '6px' }}>{cat}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {grouped[cat].map(p => (
                  <div
                    key={p.id}
                    onClick={() => pickPathway(p)}
                    style={{
                      padding: '8px 10px', fontSize: '15px', cursor: 'pointer',
                      border: '1px solid var(--border-gold)', background: 'rgba(203,161,53,0.04)',
                      display: 'flex', alignItems: 'center', gap: '8px',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(203,161,53,0.15)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(203,161,53,0.04)'}
                  >
                    <span>{p.icon}</span><span>{p.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
