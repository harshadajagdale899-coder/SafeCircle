import { useState } from "react";
import { useApp } from "../store";
import { Page } from "../parts";
import { updateUser } from "../api";

export default function Profile() {
  const { user, setUser, contacts, history } = useApp();

  const [info, setInfo] = useState("");
  const [pw, setPw] = useState("");
  const [saving, setSaving] = useState(false);

  // Update profile information in MongoDB
  const update = async (e) => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    try {
      setSaving(true);
      setInfo("");

      const response = await updateUser({
        name: d.name,
        email: d.email,
      });

      setUser(response.data);
      setInfo("Profile updated successfully!");
    } catch (err) {
      setInfo(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Password change is not connected to the backend yet
  const change = (e) => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    if (d.next !== d.again) {
      setPw("New passwords do not match.");
      return;
    }

    setPw("Password change is not available yet.");
    e.target.reset();
  };

  return (
    <Page
      title="Your Profile"
      sub={`${contacts.length} contacts, ${history.length} SOS records`}
    >
      <div className="grid">
        <form className="card" onSubmit={update}>
          <h3>Information</h3>

          <input
            name="name"
            defaultValue={user?.name || ""}
            placeholder="Name"
            aria-label="Name"
            required
          />

          <input
            name="email"
            type="email"
            defaultValue={user?.email || ""}
            placeholder="Email"
            aria-label="Email"
            required
          />

          <button className="btn" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>

          {info && <p className="note">{info}</p>}
        </form>

        <form className="card" onSubmit={change}>
          <h3>Change password</h3>

          {[
            ["old", "Current password"],
            ["next", "New password"],
            ["again", "Repeat new password"],
          ].map(([n, l]) => (
            <input
              key={n}
              name={n}
              type="password"
              placeholder={l}
              aria-label={l}
              minLength={8}
              required
            />
          ))}

          <button className="btn">Change password</button>

          {pw && <p className="note">{pw}</p>}
        </form>
      </div>
    </Page>
  );
}
