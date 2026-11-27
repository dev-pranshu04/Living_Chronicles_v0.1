import { useState } from 'react'

export default function JournalModal({ entries, onAddEntry, onClose }) {
  const [draft, setDraft] = useState('')

  function submit() {
    const val = draft.trim()
    if (!val) return
    onAddEntry(val)
    setDraft('')
  }

  return (
    <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="frame info-modal-box scroll">
        <span className="c-tl"></span><span className="c-br"></span>
        <button className="modal-close" onClick={onClose}>✕ CLOSE</button>
        <div className="info-modal-title">📓 JOURNAL</div>
        <div className="ornament"><span>◆</span></div>

        <div className="frame freeform-row" style={{ marginBottom: '16px' }}>
          <span className="c-tl"></span><span className="c-br"></span>
          <input
            className="freeform-input"
            placeholder="Write your own entry…"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submit() }}
          />
          <div className="freeform-divider"></div>
          <div className="freeform-submit" onClick={submit}>WRITE →</div>
        </div>

        <div className="info-modal-list">
          {entries.length === 0 ? (
            <div className="info-modal-empty">Nothing written yet.</div>
          ) : (
            entries.map((e, i) => (
              <div key={i} className="info-modal-item">
                <div className="t">{e.type === 'manual' ? '✍️ ' : ''}{e.text}</div>
                <div className="s">{e.timeLabel}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
