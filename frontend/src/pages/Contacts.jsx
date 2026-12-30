import { useState } from "react";
import { useApp } from "../store";
import { Page } from "../parts";

export default function Contacts() {
  const { contacts, setContacts } = useApp();
  const blank = { name: "", phone: "", relation: "", priority: "1" };
  const [f, setF] = useState(blank);
  const bind = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: e.target.value }),
    required: true,
    "aria-label": k,
  });
  const save = (e) => {
    e.preventDefault();
    setContacts((c) =>
      f.id
        ? c.map((x) => (x.id === f.id ? f : x))
        : [...c, { ...f, id: Date.now() }],
    );
    setF(blank);
  };
  return (
    <Page title="Trusted Contacts" sub="People to reach when you feel unsafe.">
      <div className="grid">
        <form className="card" onSubmit={save}>
          <h3>{f.id ? "Edit contact" : "Add contact"}</h3>
          <input placeholder="Name" {...bind("name")} />
          <input placeholder="Phone" type="tel" {...bind("phone")} />
          <input placeholder="Relation" {...bind("relation")} />
          <select {...bind("priority")}>
            <option value="1">High priority</option>
            <option value="2">Medium priority</option>
            <option value="3">Low priority</option>
          </select>
          <button className="btn">
            {f.id ? "Save changes" : "Add contact"}
          </button>
          {f.id && (
            <button type="button" className="link" onClick={() => setF(blank)}>
              Cancel
            </button>
          )}
        </form>
        <section className="card">
          <h3>Your circle</h3>
          {!contacts.length && (
            <p className="muted">Add your first trusted contact.</p>
          )}
          <ul className="list">
            {[...contacts]
              .sort((a, b) => a.priority - b.priority)
              .map((c) => (
                <li key={c.id}>
                  <b>{c.name}</b> <span className="tag">P{c.priority}</span>
                  <p className="muted">
                    {c.relation}, {c.phone}
                  </p>
                  <a href={`tel:${c.phone}`}>Call</a>
                  <button className="link" onClick={() => setF(c)}>
                    Edit
                  </button>
                  <button
                    className="link red"
                    onClick={() => {
                      if (confirm(`Delete ${c.name}?`)) {
                        setContacts((l) => l.filter((x) => x.id !== c.id));
                        if (f.id === c.id) setF(blank);
                      }
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </Page>
  );
}
