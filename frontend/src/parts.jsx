import { useRef, useState } from "react";

export function HoldSOS({ onFire, disabled, loading }) {
  const t = useRef();
  const [holding, set] = useState(false);

  const start = () => {
    if (disabled || loading) return;

    set(true);
    clearTimeout(t.current);

    t.current = setTimeout(() => {
      set(false);
      onFire();
    }, 3000);
  };

  const end = () => {
    set(false);
    clearTimeout(t.current);
  };

  return (
    <button
      className={`sos ${holding ? "holding" : ""}`}
      disabled={disabled || loading}
      onPointerDown={start}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onKeyDown={(e) =>
        !e.repeat && (e.key === " " || e.key === "Enter") && start()
      }
      onKeyUp={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      SOS
      <small>
        {loading ? "Activating..." : disabled ? "Active" : "Hold for 3 sec"}
      </small>
    </button>
  );
}

export const Page = ({ title, sub, children }) => (
  <>
    <header>
      <h1>{title}</h1>
      <p>{sub}</p>
    </header>
    <main>{children}</main>
  </>
);

export const Records = ({ list }) =>
  list.length === 0 ? (
    <p className="muted">No SOS records yet.</p>
  ) : (
    <ul className="list">
      {list.map((h) => {
        const id = h._id || h.id;
        const time = h.createdAt || h.time;

        const status =
          h.status === "Started"
            ? "Active"
            : h.status === "Completed"
              ? "Resolved"
              : h.status;

        const location =
          h.latitude !== undefined && h.longitude !== undefined
            ? { lat: h.latitude, lng: h.longitude }
            : h.location;

        const resolvedAt = h.resolvedAt || h.updatedAt;

        return (
          <li key={id}>
            <details>
              <summary>
                {time ? new Date(time).toLocaleString("en-IN") : "Unknown date"}{" "}
                <span className={`tag ${status}`}>{status}</span>
              </summary>

              <p>
                {location ? (
                  <a
                    href={`https://maps.google.com/?q=${location.lat},${location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View location
                  </a>
                ) : (
                  "Location not captured"
                )}
              </p>

              {status === "Resolved" && resolvedAt && (
                <p>Resolved: {new Date(resolvedAt).toLocaleString("en-IN")}</p>
              )}
            </details>
          </li>
        );
      })}
    </ul>
  );
