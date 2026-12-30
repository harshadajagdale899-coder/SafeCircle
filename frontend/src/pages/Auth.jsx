import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../store'

function Split({ title, fields, button, onSubmit, side, text, to, cta, extra }) {
  return <div className="auth"><div className="card split">
    <form onSubmit={e => { e.preventDefault(); onSubmit(Object.fromEntries(new FormData(e.target))) }}>
      <h2>{title}</h2>
      {fields.map(([name, type, label]) => <input key={name} name={name} type={type} placeholder={label} aria-label={label} required
        minLength={type === 'password' ? 8 : undefined} pattern={type === 'tel' ? '[0-9+ ]{10,14}' : undefined} />)}
      {extra}<button className="btn">{button}</button>
    </form>
    <aside><h2>{side}</h2><p>{text}</p><Link className="btn ghost" to={to}>{cta}</Link></aside>
  </div></div>
}
const email = ['email', 'email', 'Email'], password = ['password', 'password', 'Password']

export function Login() {
  const { setUser } = useApp(), go = useNavigate()
  return <Split title="Sign In" fields={[email, password]} button="Sign In"
    onSubmit={d => { setUser(u => u?.email === d.email ? u : { name: d.email.split('@')[0], email: d.email, phone: '' }); go('/') }}
    extra={<Link to="/forgot">Forgot password?</Link>}
    side="Hello, welcome!" text="New to SafeCircle? Build your circle today." to="/register" cta="Register" />
}
export function Register() {
  const { setUser } = useApp(), go = useNavigate()
  return <Split title="Create account" button="Sign Up"
    fields={[['name', 'text', 'Full name'], email, ['phone', 'tel', 'Phone number'], password]}
    onSubmit={({ password, ...u }) => { setUser(u); go('/') }}
    side="Welcome back!" text="Already part of a circle? Sign in." to="/login" cta="Sign In" />
}
export function Forgot() {
  const [msg, set] = useState('')
  return <Split title="Forgot password" fields={[email]} button="Send reset link"
    onSubmit={d => set(`Demo only: connect your backend to email a reset link to ${d.email}.`)}
    extra={msg && <p className="note">{msg}</p>}
    side="Remembered it?" text="Go back and sign in to your account." to="/login" cta="Sign In" />
}
