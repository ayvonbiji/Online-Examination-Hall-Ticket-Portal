import { useEffect, useState } from "react";
import { api, extractError } from "../../utils/api";
import type { Instruction } from "../../types";
import "./admin-common.css";

export default function AdminSettings() {
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [newInstruction, setNewInstruction] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.get("/instructions").then((res) => setInstructions(res.data));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newInstruction.trim()) return;
    setError("");
    try {
      await api.post("/instructions", { content: newInstruction.trim() });
      setNewInstruction("");
      load();
    } catch (err) {
      setError(extractError(err, "Failed to add instruction."));
    }
  }

  function startEdit(item: Instruction) {
    setEditingId(item.id);
    setEditingText(item.content);
  }

  async function saveEdit(id: number) {
    if (!editingText.trim()) return;
    await api.put(`/instructions/${id}`, { content: editingText.trim() });
    setEditingId(null);
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this instruction?")) return;
    await api.delete(`/instructions/${id}`);
    load();
  }

  return (
    <div className="fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage the examination instructions shown on the public Instructions page.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 24, marginBottom: 22 }}>
        <form onSubmit={handleAdd} style={{ display: "flex", gap: 12 }}>
          <input
            className="admin-search-input"
            style={{ maxWidth: "none", flex: 1 }}
            placeholder="Add a new instruction..."
            value={newInstruction}
            onChange={(e) => setNewInstruction(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Add Instruction
          </button>
        </form>
      </div>

      <div className="card admin-table-card">
        {instructions.length === 0 ? (
          <div className="admin-empty-state">No instructions added yet.</div>
        ) : (
          <table className="admin-table">
            <tbody>
              {instructions.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ width: 36 }}>{idx + 1}</td>
                  <td style={{ whiteSpace: "normal", width: "100%" }}>
                    {editingId === item.id ? (
                      <input
                        className="admin-search-input"
                        style={{ maxWidth: "none", width: "100%" }}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        autoFocus
                      />
                    ) : (
                      item.content
                    )}
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      {editingId === item.id ? (
                        <>
                          <button className="admin-icon-btn" onClick={() => saveEdit(item.id)}>
                            Save
                          </button>
                          <button className="admin-icon-btn" onClick={() => setEditingId(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button className="admin-icon-btn" onClick={() => startEdit(item)}>
                            Edit
                          </button>
                          <button className="admin-icon-btn danger" onClick={() => handleDelete(item.id)}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
