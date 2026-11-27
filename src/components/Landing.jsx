import { useState } from 'react'
import landingBg from '../assets/landing.webp'

const PASSAGES = [
  "This book has been open for a long time.",
  "Kingdoms have risen in its pages, and turned to dust between chapters.",
  "Somewhere in it, a life is about to begin — small, unwritten, unremarkable for now.",
  "Nothing about who that life becomes has been decided yet.",
]

const PATH_ROWS = [
  ["STR", "Physical power", "Swordsman / Warrior"],
  ["DEX", "Speed & precision", "Rogue / Archer"],
  ["INT", "Reasoning & magecraft", "Mage / Scholar"],
  ["WIS", "Insight & instinct", "Alchemist / Priest"],
  ["CHA", "Presence & influence", "Summoner / Diplomat / Merchant"],
  ["VIT", "Endurance & survival", "Strengthens every path"],
]

export default function Landing({ onBeginLife }) {
  const [guideOpen, setGuideOpen] = useState(false)

  return (
    <div
      style={{
        width: '100%', minHeight: '100%', backgroundImage: `url(${landingBg})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}
    >
      <div className="landing-inner">
        <div className="landing-eyebrow">THE LIVING</div>
        <div className="landing-title">CHRONICLE</div>
        <div className="ornament"><span>◆</span></div>
        {PASSAGES.map((p, i) => (
          <div key={i} className="landing-passage" style={{ animationDelay: `${200 + i * 250}ms` }}>{p}</div>
        ))}
        <div className="landing-buttons">
          <div className="frame btn primary" onClick={onBeginLife}>
            <span className="c-tl"></span><span className="c-br"></span>◆ Begin a Life
          </div>
          <div className="frame btn" onClick={() => setGuideOpen(true)}>
            <span className="c-tl"></span><span className="c-br"></span>The Path Guide
          </div>
        </div>
      </div>

      <div className={`modal-overlay ${guideOpen ? 'open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setGuideOpen(false) }}>
        <div className="frame modal-box scroll">
          <span className="c-tl"></span><span className="c-br"></span>
          <button className="modal-close" onClick={() => setGuideOpen(false)}>✕ CLOSE</button>
          <div className="modal-title">📖 THE PATH GUIDE</div>
          <div className="ornament"><span>◆</span></div>
          <table className="path-table">
            <thead><tr><th>STAT</th><th>GOVERNS</th><th>LEANING</th></tr></thead>
            <tbody>
              {PATH_ROWS.map(([s, g, l]) => (
                <tr key={s}><td>{s}</td><td>{g}</td><td>{l}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="path-note">No stat is chosen. What grows from them is.</div>
        </div>
      </div>
    </div>
  )
}
