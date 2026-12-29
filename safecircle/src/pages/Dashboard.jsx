import { Link } from 'react-router-dom'
import { useApp } from '../store'
import { HoldSOS, Records } from '../parts'

export default function Dashboard() {
  const { user, active, activate, history, contacts } = useApp()
  const tips = ['Share your live location before travelling late.', 'Keep at least 3 trusted contacts.', 'Keep your phone charged.', 'In danger, call 112 first.']
  return <>
    <header className="hero">
      <div><h1>Hi {user.name}.<br /><span>Never walk alone.</span></h1>
        <p>Status: <b>{active ? '🔴 Emergency active' : '🟢 You are marked safe'}</b></p>
        <p>{contacts.length} trusted contacts added</p>
        <a className="btn white" href="tel:112">Call 112</a> <Link className="btn ghost" to="/sos">Open SOS</Link></div>
      <div className="center"><HoldSOS onFire={activate} disabled={!!active} />
        <p>Demo app: no alert is sent automatically.</p></div>
    </header>
    <main className="grid">
      <section className="card"><h3>Recent SOS records</h3><Records list={history.slice(0, 5)} /></section>
      <section className="card"><h3>Safety tips</h3><ul>{tips.map(t => <li key={t}>{t}</li>)}</ul></section>
    </main>
  </>
}
