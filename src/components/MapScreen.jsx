import { useState } from 'react'
import { REGIONS } from '../data/regionsData.js'
import { BANNER_IMAGES } from '../data/regionsImages.js'
import worldmap from '../assets/worldmap.webp'

const REGION_ICONS = {
  frostnorth: '👑', silverduchy: '🛡', drakemoor: '🏰', ironhold: '🏰',
  veridian: '🛡', haldir: '🛡', stonehelm: '⚔', sungrace: '👑',
  southward: '👑', shattered: '🏝',
}

export default function MapScreen({ onBack }) {
  const [activeKey, setActiveKey] = useState(null)
  const region = activeKey ? REGIONS[activeKey] : null

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar-hud">
        <div className="frame hud-logo"><span className="c-tl"></span><span className="c-br"></span>
          <div className="t1">THE LIVING</div><div className="t2">CHRONICLE</div>
        </div>
        <div className="frame hud-block" style={{ flex: 3 }}><span className="c-tl"></span><span className="c-br"></span>
          <div className="hud-label">THE WORLD</div>
          <div className="hud-value">Click a region below to view its dossier.</div>
        </div>
      </div>

      <div className="map-body">
        <div className="map-scroll-area scroll">
          <div className="map-image-wrap">
            <img src={worldmap} alt="World Map" className="map-flat-image" />
          </div>

          <div className="region-grid">
            {Object.entries(REGIONS).map(([key, r]) => (
              <div
                key={key}
                className={`region-card ${activeKey === key ? 'active' : ''}`}
                onClick={() => setActiveKey(key)}
              >
                <span className="region-card-icon">{REGION_ICONS[key] || '📍'}</span>
                <div>
                  <div className="region-card-name">{r.name}</div>
                  <div className="region-card-epithet">{r.epithet}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="map-side">
          <div className="panel-title">MAP LEGEND</div>
          <div className="legend-row">👑 Empire</div>
          <div className="legend-row">🛡 Kingdom</div>
          <div className="legend-row">⚔ Duchy / Domain</div>
          <div className="legend-row">🏰 Wastes / Dominion</div>
          <div className="legend-row">🏝 Isles</div>
        </div>

        <div className={`dossier ${region ? 'open' : ''}`}>
          {region && (
            <>
              <button className="dossier-close" onClick={() => setActiveKey(null)}>✕ CLOSE</button>
              <img className="dossier-banner" src={BANNER_IMAGES[region.banner]} alt={region.name} />
              <div className="dossier-body">
                <div className="dossier-title">{region.name}</div>
                <div className="dossier-epithet">{region.epithet}</div>
                <div className="dossier-desc">{region.desc}</div>
                <div className="panel-title">OVERVIEW</div>
                <div className="dkv"><span>Ruler</span><span>{region.ruler}</span></div>
                <div className="dkv"><span>Capital</span><span>{region.capital}</span></div>
                <div className="dkv"><span>Population</span><span>{region.population}</span></div>
                <div className="dkv"><span>Alignment</span><span>{region.alignment}</span></div>
                <div className="dkv"><span>Exports</span><span>{region.exports}</span></div>
                <div className="panel-title" style={{ marginTop: '12px' }}>KEY LOCATIONS</div>
                <div className="dtag-list">{region.locations.map(l => <span key={l} className="dtag">{l}</span>)}</div>
                <div className="panel-title" style={{ marginTop: '12px' }}>FACTIONS</div>
                <div className="dtag-list">{region.factions.map(f => <span key={f} className="dtag">{f}</span>)}</div>
                <div className="panel-title" style={{ marginTop: '12px' }}>THREATS</div>
                <div className="dtag-list">{region.threats.map(t => <span key={t} className="dtag">{t}</span>)}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="bottom-nav">
        <div className="nav-links">
          <div className="nav-link" onClick={onBack}>← Back to Chronicle</div>
        </div>
        <div className="footer-quote">"The world is not waiting. It is becoming."</div>
      </div>
    </div>
  )
}
