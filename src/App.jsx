import { useState, useCallback } from 'react'
import Landing from './components/Landing.jsx'
import Birth from './components/Birth.jsx'
import ChildhoodPath from './components/ChildhoodPath.jsx'
import MainScreen from './components/MainScreen.jsx'
import MapScreen from './components/MapScreen.jsx'
import { REGIONS } from './data/regionsData.js'

export default function App() {
  const [screen, setScreen] = useState('landing')
  const [birthData, setBirthData] = useState(null)
  const [player, setPlayer] = useState(null)
  const [events, setEvents] = useState([
    ['Day 1', 'You helped Eli repair his cart.'],
    ['Day 1', 'The mill has resumed work.'],
    ['Day 1', 'You received 12 silver.'],
  ])

  const logEvent = useCallback((text) => {
    setEvents(prev => [['Day 1', text], ...prev].slice(0, 8))
  }, [])

  const beginLife = useCallback(() => {
    setPlayer(null)
    setBirthData(null)
    setScreen('birth')
  }, [])

  const handleBirthGenerated = useCallback((data) => {
    setBirthData(data)
  }, [])

  const handleChildhoodComplete = useCallback((finalStats, finalAge) => {
    setPlayer(prev => ({
      name: birthData.name,
      gender: birthData.gender,
      species: birthData.species,
      socialStanding: birthData.socialStanding,
      regionKey: birthData.regionKey,
      region: REGIONS[birthData.regionKey] || birthData.region,
      stats: finalStats,
      age: finalAge,
      startTimestamp: Date.now(),
    }))
    setScreen('main')
  }, [birthData])

  const handleStatsChange = useCallback((deltas) => {
    setPlayer(prev => {
      if (!prev) return prev
      const newStats = { ...prev.stats }
      Object.entries(deltas).forEach(([key, delta]) => {
        if (newStats[key] !== undefined) {
          newStats[key] = Math.max(1, Math.min(20, newStats[key] + delta))
        }
      })
      return { ...prev, stats: newStats }
    })
  }, [])

  return (
    <div className="app">
      <div id="screen-landing" className={`screen ${screen === 'landing' ? 'active' : ''}`}>
        <Landing onBeginLife={beginLife} />
      </div>

      <div id="screen-birth" className={`screen ${screen === 'birth' ? 'active' : ''}`}>
        {screen === 'birth' && (
          <Birth onContinue={() => setScreen('childhood')} onBirthGenerated={handleBirthGenerated} />
        )}
      </div>

      <div id="screen-childhood" className={`screen ${screen === 'childhood' ? 'active' : ''}`}>
        {screen === 'childhood' && birthData && (
          <ChildhoodPath onComplete={handleChildhoodComplete} />
        )}
      </div>

      <div id="screen-main" className={`screen ${screen === 'main' ? 'active' : ''}`}>
        {player && (
          <MainScreen
            player={player}
            events={events}
            logEvent={logEvent}
            onNavigateMap={() => setScreen('map')}
            onStatsChange={handleStatsChange}
          />
        )}
      </div>

      <div id="screen-map" className={`screen ${screen === 'map' ? 'active' : ''}`}>
        <MapScreen onBack={() => setScreen('main')} />
      </div>
    </div>
  )
}
