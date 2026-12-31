import { useEffect, useState } from "react";
import { useApp } from "../store";
import { Page } from "../parts";
import { getContacts, addContact, updateContact, deleteContact } from "../api";

export default function Contacts() {
  const { contacts, setContacts } = useApp();

  const blank = {
    name: "",
    phone: "",
    relation: "",
    priority: "1",
  };

  const [f, setF] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load contacts from MongoDB
  useEffect(() => {
    const loadContacts = async () => {
      try {
        setError("");
        const response = await getContacts();
        setContacts(response.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadContacts();
  }, [setContacts]);

  // Handle form inputs
  const bind = (k) => ({
    value: f[k],
    onChange: (e) => setF((prev) => ({ ...prev, [k]: e.target.value })),
    required: true,
    "aria-label": k,
  });

  // Add or update contact
  const save = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const contactData = {
        name: f.name,
        phoneNo: f.phone,
        relation: f.relation,
        priority: Number(f.priority),
      };

      if (f._id) {
        const response = await updateContact(f._id, contactData);

        setContacts((current) =>
          current.map((c) => (c._id === f._id ? response.data : c)),
        );
      } else {
        const response = await addContact(contactData);

        setContacts((current) => [...current, response.data]);
      }

      setF(blank);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete contact
  const remove = async (contact) => {
    if (!confirm(`Delete ${contact.name}?`)) return;

    try {
      setError("");
      await deleteContact(contact._id);

      setContacts((current) => current.filter((c) => c._id !== contact._id));

      if (f._id === contact._id) {
        setF(blank);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Convert MongoDB contact into form values
  const edit = (contact) => {
    setF({
      _id: contact._id,
      name: contact.name,
      phone: contact.phoneNo,
      relation: contact.relation,
      priority: String(contact.priority),
    });
  };

  return (
    <Page title="Trusted Contacts" sub="People to reach when you feel unsafe.">
      <div className="grid">
        <form className="card" onSubmit={save}>
          <h3>{f._id ? "Edit contact" : "Add contact"}</h3>

          <input placeholder="Name" {...bind("name")} />
          <input placeholder="Phone" type="tel" {...bind("phone")} />
          <input placeholder="Relation" {...bind("relation")} />

          <select {...bind("priority")}>
            <option value="1">High priority</option>
            <option value="2">Medium priority</option>
            <option value="3">Low priority</option>
          </select>

          <button className="btn" disabled={saving}>
            {saving ? "Saving..." : f._id ? "Save changes" : "Add contact"}
          </button>

          {f._id && (
            <button type="button" className="link" onClick={() => setF(blank)}>
              Cancel
            </button>
          )}
        </form>

        <section className="card">
          <h3>Your circle</h3>

          {error && <p className="note">{error}</p>}

          {loading ? (
            <p className="muted">Loading contacts...</p>
          ) : !contacts.length ? (
            <p className="muted">Add your first trusted contact.</p>
          ) : (
            <ul className="list">
              {[...contacts]
                .sort((a, b) => a.priority - b.priority)
                .map((c) => (
                  <li key={c._id}>
                    <b>{c.name}</b> <span className="tag">P{c.priority}</span>
                    <p className="muted">
                      {c.relation}, {c.phoneNo}
                    </p>
                    <a href={`tel:${c.phoneNo}`}>Call</a>
                    <button
                      type="button"
                      className="link"
                      onClick={() => edit(c)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="link red"
                      onClick={() => remove(c)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}
