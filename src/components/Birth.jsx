import { useEffect, useState } from 'react'
import { useTypewriter } from '../hooks/useTypewriter.js'

export default function Birth({ onContinue, onBirthGenerated }) {
  const [lines, setLines] = useState(null)
  const [error, setError] = useState(null)
  const [visibleCount, setVisibleCount] = useState(1)
  const [allDone, setAllDone] = useState(false)

  useEffect(() => {
    fetch('/api/generate-birth', { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        if (!data.ok) throw new Error(data.error || 'Birth generation failed');
        const birth = data.birth;
        setLines(birth.narration);
        onBirthGenerated({
          name: birth.name,
          gender: birth.gender,
          species: birth.species,
          socialStanding: birth.socialStanding,
          regionKey: data.regionKey,
          region: data.region,
        });
      })
      .catch(err => {
        console.error('Birth generation error:', err);
        setError(err.message);
      });
  }, [])

  if (error) {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="frame birth-box">
          <span className="c-tl"></span><span className="c-br"></span>
          <div className="birth-line" style={{ color: '#d98077' }}>
            The Chronicle's ink ran dry for a moment. ({error})
          </div>
          <div className="birth-continue" onClick={() => window.location.reload()}>▼ try again</div>
        </div>
      </div>
    )
  }

  if (!lines) {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="frame birth-box">
          <span className="c-tl"></span><span className="c-br"></span>
          <div className="birth-line" style={{ opacity: 0.7 }}>A life is being written...</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="frame birth-box">
        <span className="c-tl"></span><span className="c-br"></span>
        {lines.slice(0, visibleCount).map((line, i) => (
          <BirthLine
            key={i}
            html={line}
            onDone={() => {
              if (i === lines.length - 1) {
                setAllDone(true)
              } else if (i === visibleCount - 1) {
                setTimeout(() => setVisibleCount(v => v + 1), 400)
              }
            }}
          />
        ))}
        {allDone && (
          <div className="birth-continue" onClick={onContinue}>▼ continue</div>
        )}
      </div>
    </div>
  )
}

function BirthLine({ html, onDone }) {
  const { rendered, done } = useTypewriter(html, 18)

  useEffect(() => {
    if (done) onDone()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return <div className="birth-line" dangerouslySetInnerHTML={{ __html: rendered }} />
}
