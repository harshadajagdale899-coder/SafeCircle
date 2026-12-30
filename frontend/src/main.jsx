import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet } from 'react-router-dom'
import { Provider, useApp } from './store'
import { Login, Register, Forgot } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import { Location, SOS, History } from './pages/Safety'
import Profile from './pages/Profile'
import './styles.css'

function Layout() {
  const { user, logout } = useApp()
  if (!user) return <Navigate to="/login" replace />
  const links = [['/', 'Dashboard'], ['/contacts', 'Contacts'], ['/location', 'Location'], ['/sos', 'SOS'], ['/history', 'History'], ['/profile', 'Profile']]
  return <>
    <nav><b className="logo">🛡 SafeCircle</b>
      <div>{links.map(([to, t]) => <NavLink key={to} to={to} end>{t}</NavLink>)}
        <button className="btn small" onClick={logout}>Sign out</button></div>
    </nav>
    <Outlet />
  </>
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider><BrowserRouter><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/forgot" element={<Forgot />} />
    <Route element={<Layout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/contacts" element={<Contacts />} />
      <Route path="/location" element={<Location />} />
      <Route path="/sos" element={<SOS />} />
      <Route path="/history" element={<History />} />
      <Route path="/profile" element={<Profile />} />
    </Route>
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></BrowserRouter></Provider>
)
