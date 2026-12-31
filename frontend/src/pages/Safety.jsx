import { useEffect, useState } from "react";
import { useApp, mapLink } from "../store";
import { notifyContacts } from "../api";
import { Page, HoldSOS, Records } from "../parts";

export function Location() {
  const { pos, locate, sharing, share, stop, error } = useApp();

  const send = () =>
    navigator.share
      ? navigator
          .share({ text: `My location: ${mapLink(pos)}` })
          .catch(() => {})
      : navigator.clipboard
          .writeText(mapLink(pos))
          .then(() => alert("Location link copied"));

  return (
    <Page
      title="Live Location"
      sub={
        sharing
          ? "Tracking is on. Send the link to share it."
          : "Tracking is off."
      }
    >
      <section className="card">
        {error && <p className="note">{error}</p>}

        {pos ? (
          <>
            <p>
              Latitude {pos.lat}, longitude {pos.lng}
            </p>
            <iframe title="Map" src={`${mapLink(pos)}&output=embed`} />
          </>
        ) : (
          <p className="muted">Location not fetched yet.</p>
        )}

        <button className="btn" onClick={locate}>
          Get current location
        </button>

        <button className="btn" onClick={sharing ? stop : share}>
          {sharing ? "Stop sharing" : "Start sharing"}
        </button>

        {pos && (
          <button className="btn" onClick={send}>
            Send location link
          </button>
        )}
      </section>
    </Page>
  );
}

export function SOS() {
  const {
    active,
    activate,
    activating,
    resolve,
    contacts,
    error,
    pos,
    locate,
  } = useApp();

  const [notifying, setNotifying] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState("");

  // Fetch GPS location when the SOS page opens
  useEffect(() => {
    if (!active && !pos) {
      locate();
    }
  }, []);

  const location =
    active && active.latitude !== undefined && active.longitude !== undefined
      ? {
          lat: active.latitude,
          lng: active.longitude,
        }
      : null;

  const text = encodeURIComponent(`SOS! I need help. ${mapLink(location)}`);

  const sendNotifications = async () => {
    if (!active || notifying) return;

    setNotifying(true);
    setNotifyMessage("");

    try {
      await notifyContacts(active._id);
      setNotifyMessage("Notification request completed successfully.");
    } catch (err) {
      setNotifyMessage(err.message || "Unable to notify trusted contacts.");
    } finally {
      setNotifying(false);
    }
  };

  return (
    <Page
      title="Emergency SOS"
      sub="Hold the button for 3 seconds. In real danger, call 112."
    >
      <section className="card center">
        <HoldSOS onFire={activate} disabled={!!active} loading={activating} />

        <p>
          <b>
            {active
              ? "Emergency active"
              : activating
                ? "Activating SOS..."
                : "No active emergency"}
          </b>
        </p>

        {error && <p className="note">{error}</p>}

        {active && (
          <>
            <p>
              {location
                ? "Location captured"
                : "Location information unavailable"}
            </p>

            <h3>Notify your contacts</h3>

            {!contacts.length && (
              <p className="note">No contacts yet. Call 112.</p>
            )}

            {contacts.map((c) => (
              <p key={c._id}>
                {c.name}{" "}
                <a className="btn small" href={`sms:${c.phoneNo}?body=${text}`}>
                  Send SMS
                </a>{" "}
                <a className="btn small" href={`tel:${c.phoneNo}`}>
                  Call
                </a>
              </p>
            ))}

            {contacts.length > 0 && (
              <button
                className="btn"
                onClick={sendNotifications}
                disabled={notifying}
              >
                {notifying ? "Sending notifications..." : "Notify all contacts"}
              </button>
            )}

            {notifyMessage && <p className="note">{notifyMessage}</p>}

            <button className="btn" onClick={resolve}>
              I am safe, resolve
            </button>
          </>
        )}

        <a className="btn danger" href="tel:112">
          Call 112
        </a>
      </section>
    </Page>
  );
}

export function History() {
  const { history } = useApp();

  return (
    <Page title="Emergency History" sub="Tap a record to see details.">
      <section className="card">
        <Records list={history} />
      </section>
    </Page>
  );
}
