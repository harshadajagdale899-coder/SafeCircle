import { useState } from 'react'
import { useApp } from '../store'
import { Page } from '../parts'

export default function Profile() {
  const { user, setUser, contacts, history } = useApp()
  const [info, setInfo] = useState(''), [pw, setPw] = useState('')
  const update = e => { e.preventDefault(); setUser(Object.fromEntries(new FormData(e.target))); setInfo('Profile saved') }
  const change = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target))
    if (d.next !== d.again) return setPw('New passwords do not match.')
    setPw('Demo only: password changes need your backend API.'); e.target.reset()
  }
  return <Page title="Your Profile" sub={`${contacts.length} contacts, ${history.length} SOS records`}>
    <div className="grid">
      <form className="card" onSubmit={update}><h3>Information</h3>
        {['name', 'email', 'phone'].map(k => <input key={k} name={k} defaultValue={user[k]} placeholder={k} aria-label={k} required />)}
        <button className="btn">Save changes</button>{info && <p className="note">{info}</p>}
      </form>
      <form className="card" onSubmit={change}><h3>Change password</h3>
        {[['old', 'Current password'], ['next', 'New password'], ['again', 'Repeat new password']].map(([n, l]) =>
          <input key={n} name={n} type="password" placeholder={l} aria-label={l} minLength={8} required />)}
        <button className="btn">Change password</button>{pw && <p className="note">{pw}</p>}
      </form>
    </div>
  </Page>
}
