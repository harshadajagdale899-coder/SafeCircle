import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
} from "react-router-dom";

import { Provider, useApp } from "./store";
import { Login, Register, Forgot } from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Contacts from "./pages/Contacts";
import { Location, SOS, History } from "./pages/Safety";
import Profile from "./pages/Profile";

import "./styles.css";

// Protected layout
function Layout() {
  const { user, logout, authLoading, authUnavailable, error } = useApp();

  if (authLoading) {
    return <p>Loading SafeCircle...</p>;
  }

  // Show server connection error instead of redirecting to login
  if (authUnavailable) {
    return (
      <main className="card center">
        <h2>Server unavailable</h2>
        <p className="note">
          {error || "Unable to connect to SafeCircle server."}
        </p>
        <p>Please restart the backend and refresh this page.</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const links = [
    ["/", "Dashboard"],
    ["/contacts", "Contacts"],
    ["/location", "Location"],
    ["/sos", "SOS"],
    ["/history", "History"],
    ["/profile", "Profile"],
  ];

  return (
    <>
      <nav>
        <b className="logo">🛡️ SafeCircle</b>

        <div>
          {links.map(([to, title]) => (
            <NavLink key={to} to={to} end>
              {title}
            </NavLink>
          ))}

          <button className="btn small" onClick={logout}>
            Sign out
          </button>
        </div>
      </nav>

      <Outlet />
    </>
  );
}

// Application routes
function App() {
  const { user, authLoading, authUnavailable, error } = useApp();

  if (authLoading) {
    return <p>Loading SafeCircle...</p>;
  }

  // Handle backend failure on all routes
  if (authUnavailable) {
    return (
      <main className="card center">
        <h2>Server unavailable</h2>
        <p className="note">
          {error || "Unable to connect to SafeCircle server."}
        </p>
        <p>Please restart the backend and refresh this page.</p>
      </main>
    );
  }

  return (
    <Routes>
      {/* Authentication pages */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      <Route
        path="/forgot"
        element={user ? <Navigate to="/" replace /> : <Forgot />}
      />

      {/* Protected pages */}
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/location" element={<Location />} />
        <Route path="/sos" element={<SOS />} />
        <Route path="/history" element={<History />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Render application
ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>,
);
