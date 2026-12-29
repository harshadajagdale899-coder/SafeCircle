// Demo data layer (localStorage). Replace with your Express/MongoDB API later.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
const Ctx = createContext()
export const useApp = () => useContext(Ctx)
export const mapLink = p => p ? `https://maps.google.com/?q=${p.lat},${p.lng}` : ''

function useSaved(key, start) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? start } catch { return start } })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)) }, [key, v])
  return [v, set]
}

export function Provider({ children }) {
  const [user, setUser] = useSaved('sc_user', null)
  const [contacts, setContacts] = useSaved('sc_contacts', [])
  const [history, setHistory] = useSaved('sc_history', [])
  const [pos, setPos] = useState(null)
  const [sharing, setSharing] = useState(false)
  const [error, setError] = useState('')
  const watch = useRef(null)
  const active = history.find(h => h.status === 'Active')

  const onPos = p => { setError(''); const v = { lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }; setPos(v); return v }
  const onErr = () => setError('Location not available. Allow location permission and try again.')
  const locate = () => new Promise(res => {
    if (!navigator.geolocation) { onErr(); return res(null) }
    navigator.geolocation.getCurrentPosition(p => res(onPos(p)), () => { onErr(); res(null) }, { timeout: 8000 })
  })
  const share = () => { if (!navigator.geolocation) return onErr(); setSharing(true); watch.current = navigator.geolocation.watchPosition(onPos, onErr) }
  const stop = () => { navigator.geolocation?.clearWatch(watch.current); setSharing(false) }

  const activate = () => {
    if (active) return
    const id = Date.now()
    setHistory(h => [{ id, time: new Date().toISOString(), status: 'Active', location: null }, ...h])
    locate().then(location => setHistory(h => h.map(x => x.id === id ? { ...x, location } : x)))
  }
  const resolve = () => setHistory(h => h.map(x => x.status === 'Active' ? { ...x, status: 'Resolved', resolvedAt: new Date().toISOString() } : x))
  const logout = () => { stop(); setUser(null) }

  return <Ctx.Provider value={{ user, setUser, logout, contacts, setContacts, history, active, activate, resolve, pos, locate, sharing, share, stop, error }}>{children}</Ctx.Provider>
}
