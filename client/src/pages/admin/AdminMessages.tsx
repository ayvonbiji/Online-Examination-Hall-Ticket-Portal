import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import type { ContactMessage } from "../../types";
import Modal from "../../components/Modal";
import "./admin-common.css";

export default function AdminMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [viewing, setViewing] = useState<ContactMessage | null>(null);

  function load() {
    api.get("/contact").then((res) => setMessages(res.data));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleView(m: ContactMessage) {
    setViewing(m);
    if (!m.is_read) {
      await api.patch(`/contact/${m.id}/read`);
      load();
    }
  }

  async function handleDelete(m: ContactMessage) {
    if (!confirm(`Delete message from ${m.name}?`)) return;
    await api.delete(`/contact/${m.id}`);
    setViewing(null);
    load();
  }

  return (
    <div className="fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Contact Messages</h1>
          <p>Review messages submitted by candidates through the Contact Us page.</p>
        </div>
      </div>

      <div className="card admin-table-card">
        {messages.length === 0 ? (
          <div className="admin-empty-state">No messages received yet.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Name</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Received</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m.id} style={{ fontWeight: m.is_read ? 400 : 700 }}>
                  <td>
                    <span
                      className="badge"
                      style={!m.is_read ? { background: "#fdecea", color: "var(--color-danger)" } : {}}
                    >
                      {m.is_read ? "Read" : "New"}
                    </span>
                  </td>
                  <td>{m.name}</td>
                  <td>{m.email}</td>
                  <td>{m.subject}</td>
                  <td>{new Date(m.created_at).toLocaleString()}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button className="admin-icon-btn" onClick={() => handleView(m)}>
                        View
                      </button>
                      <button className="admin-icon-btn danger" onClick={() => handleDelete(m)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {viewing && (
        <Modal title={viewing.subject} onClose={() => setViewing(null)}>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", marginBottom: 4 }}>
            From: <strong>{viewing.name}</strong> ({viewing.email})
          </p>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.8rem", marginBottom: 18 }}>
            {new Date(viewing.created_at).toLocaleString()}
          </p>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{viewing.message}</p>
        </Modal>
      )}
    </div>
  );
}
