export default function InfoModal({ title, items, onClose }) {
  return (
    <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="frame info-modal-box scroll">
        <span className="c-tl"></span><span className="c-br"></span>
        <button className="modal-close" onClick={onClose}>✕ CLOSE</button>
        <div className="info-modal-title">{title}</div>
        <div className="ornament"><span>◆</span></div>
        <div className="info-modal-list">
          {(!items || items.length === 0) ? (
            <div className="info-modal-empty">Nothing here yet.</div>
          ) : (
            items.map((item, i) => (
              <div key={i} className="info-modal-item">
                <div className="t">{item.t}</div>
                <div className="s">{item.s}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
