import { useRef, useState } from 'react'

export function HoldSOS({ onFire, disabled }) {
  const t = useRef(), [holding, set] = useState(false)
  const start = () => { if (disabled) return; set(true); clearTimeout(t.current); t.current = setTimeout(() => { set(false); onFire() }, 3000) }
  const end = () => { set(false); clearTimeout(t.current) }
  return <button className={`sos ${holding ? 'holding' : ''}`} disabled={disabled}
    onPointerDown={start} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
    onKeyDown={e => !e.repeat && (e.key === ' ' || e.key === 'Enter') && start()} onKeyUp={end}
    onContextMenu={e => e.preventDefault()}>SOS<small>{disabled ? 'Active' : 'Hold for 3 sec'}</small></button>
}

export const Page = ({ title, sub, children }) => <>
  <header><h1>{title}</h1><p>{sub}</p></header><main>{children}</main></>

export const Records = ({ list }) => list.length === 0 ? <p className="muted">No SOS records yet.</p> :
  <ul className="list">{list.map(h => <li key={h.id}>
    <details><summary>{new Date(h.time).toLocaleString('en-IN')} <span className={`tag ${h.status}`}>{h.status}</span></summary>
      <p>{h.location ? <a href={`https://maps.google.com/?q=${h.location.lat},${h.location.lng}`} target="_blank" rel="noreferrer">View location</a> : 'Location not captured'}</p>
      {h.resolvedAt && <p>Resolved: {new Date(h.resolvedAt).toLocaleString('en-IN')}</p>}
    </details></li>)}</ul>
