import { createContext, useContext, useEffect, useRef, useState } from "react";

import {
  getCurrentUser,
  logoutUser,
  createSOS,
  getSOSHistory,
  resolveSOS,
} from "./api";

const Ctx = createContext();

export const useApp = () => useContext(Ctx);

export const mapLink = (p) =>
  p ? `https://maps.google.com/?q=${p.lat},${p.lng}` : "";

// Save contacts locally
function useSaved(key, start) {
  const [v, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? start;
    } catch {
      return start;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(v));
  }, [key, v]);

  return [v, set];
}

export function Provider({ children }) {
  // Authentication state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authUnavailable, setAuthUnavailable] = useState(false);

  // Contacts state
  const [contacts, setContacts] = useState([]);

  // SOS history
  const [history, setHistory] = useState([]);
  const [activating, setActivating] = useState(false);

  // Location state
  const [pos, setPos] = useState(null);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const watch = useRef(null);

  const active = history.find((h) => h.status === "Started");

  // Restore login session
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("sc_token");

      // No saved token means user is logged out
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        setUser(response.data);
        setAuthUnavailable(false);
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          // Invalid or expired token
          logoutUser();
          setUser(null);
        } else {
          // Backend or network unavailable
          // Preserve token and show connection error
          setAuthUnavailable(true);
          setError("Unable to connect to SafeCircle server. Please try again.");
        }
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Fetch SOS history after login
  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    const loadHistory = async () => {
      try {
        const response = await getSOSHistory();
        setHistory(response.data || []);
      } catch (err) {
        setError(err.message || "Unable to load SOS history.");
      }
    };

    loadHistory();
  }, [user]);

  // Save GPS coordinates
  const onPos = (p) => {
    setError("");

    const v = {
      lat: +p.coords.latitude.toFixed(5),
      lng: +p.coords.longitude.toFixed(5),
      timestamp: Date.now(),
    };

    setPos(v);
    return v;
  };

  const onErr = () =>
    setError(
      "Location not available. Allow location permission and try again.",
    );

  // Get current location
  const locate = () =>
    new Promise((res) => {
      if (!navigator.geolocation) {
        onErr();
        return res(null);
      }

      navigator.geolocation.getCurrentPosition(
        (p) => res(onPos(p)),
        () => {
          onErr();
          res(null);
        },
        {
          maximumAge: 15000,
          timeout: 8000,
          enableHighAccuracy: true,
        },
      );
    });

  // Start live location sharing
  const share = () => {
    if (!navigator.geolocation) return onErr();

    setSharing(true);
    watch.current = navigator.geolocation.watchPosition(onPos, onErr);
  };

  // Stop live location sharing
  const stop = () => {
    if (watch.current !== null) {
      navigator.geolocation?.clearWatch(watch.current);
      watch.current = null;
    }

    setSharing(false);
  };

  // Activate SOS
  const activate = async () => {
    if (active || activating) return;

    setActivating(true);
    setError("");

    try {
      // Reuse GPS location if it is not older than 15 seconds
      const location =
        pos && Date.now() - pos.timestamp <= 15000
          ? { lat: pos.lat, lng: pos.lng }
          : await locate();

      if (!location) return;

      // Save SOS in MongoDB
      const response = await createSOS(location);

      setHistory((previous) => [response.data, ...previous]);
    } catch (err) {
      setError(err.message || "Unable to activate SOS. Please try again.");
    } finally {
      setActivating(false);
    }
  };

  // Resolve active SOS
  const resolve = async () => {
    if (!active) return;

    setError("");

    try {
      const response = await resolveSOS(active._id);

      setHistory((previous) =>
        previous.map((item) =>
          item._id === active._id ? response.data : item,
        ),
      );
    } catch (err) {
      setError(err.message || "Unable to resolve SOS. Please try again.");
    }
  };

  // Logout
  const logout = () => {
    stop();
    logoutUser();
    setUser(null);
    setContacts([]);
    setHistory([]);
    setError("");
    setAuthUnavailable(false);
    setActivating(false);
  };

  return (
    <Ctx.Provider
      value={{
        user,
        setUser,
        authLoading,
        authUnavailable,
        logout,
        contacts,
        setContacts,
        history,
        active,
        activate,
        activating,
        resolve,
        pos,
        locate,
        sharing,
        share,
        stop,
        error,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
