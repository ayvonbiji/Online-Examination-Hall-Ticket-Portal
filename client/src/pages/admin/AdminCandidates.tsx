import { useEffect, useState } from "react";
import { api, extractError, fileUrl } from "../../utils/api";
import type { Candidate, Exam, ExamCentre } from "../../types";
import Modal from "../../components/Modal";
import "./admin-common.css";

const NO_PHOTO_PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><rect width="56" height="56" fill="#eef4ff"/><text x="28" y="32" font-family="Arial" font-size="9" fill="#5b6b82" text-anchor="middle">No Photo</text></svg>`
  );

const emptyForm = {
  id: 0,
  registration_number: "",
  roll_number: "",
  name: "",
  dob: "",
  email: "",
  phone: "",
  exam_id: "" as string | number,
  centre_id: "" as string | number
};

export default function AdminCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [centres, setCentres] = useState<ExamCentre[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);

  async function loadCandidates(q = "") {
    const res = await api.get("/candidates", { params: { q } });
    setCandidates(res.data);
  }

  useEffect(() => {
    loadCandidates();
    api.get("/exams").then((res) => setExams(res.data));
    api.get("/centres").then((res) => setCentres(res.data));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => loadCandidates(search), 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function openCreate() {
    setForm(emptyForm);
    setEditing(false);
    setError("");
    setPhotoFile(null);
    setSignatureFile(null);
    setShowModal(true);
  }

  function openEdit(c: Candidate) {
    setForm({
      id: c.id,
      registration_number: c.registration_number,
      roll_number: c.roll_number,
      name: c.name,
      dob: c.dob,
      email: c.email || "",
      phone: c.phone || "",
      exam_id: c.exam_id || "",
      centre_id: c.centre_id || ""
    });
    setEditing(true);
    setError("");
    setPhotoFile(null);
    setSignatureFile(null);
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        registration_number: form.registration_number.trim(),
        roll_number: form.roll_number.trim(),
        name: form.name.trim(),
        dob: form.dob,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        exam_id: form.exam_id || null,
        centre_id: form.centre_id || null
      };

      let candidateId = form.id;
      if (editing) {
        await api.put(`/candidates/${form.id}`, payload);
      } else {
        const res = await api.post("/candidates", payload);
        candidateId = res.data.id;
      }

      if (photoFile) {
        const fd = new FormData();
        fd.append("photo", photoFile);
        await api.post(`/candidates/${candidateId}/photo`, fd);
      }
      if (signatureFile) {
        const fd = new FormData();
        fd.append("signature", signatureFile);
        await api.post(`/candidates/${candidateId}/signature`, fd);
      }

      setShowModal(false);
      loadCandidates(search);
    } catch (err) {
      setError(extractError(err, "Failed to save candidate."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c: Candidate) {
    if (!confirm(`Delete candidate "${c.name}" (${c.registration_number})? This cannot be undone.`)) return;
    await api.delete(`/candidates/${c.id}`);
    loadCandidates(search);
  }

  return (
    <div className="fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Candidate Management</h1>
          <p>Add, edit, search and manage candidate records.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Candidate
        </button>
      </div>

      <div className="admin-toolbar">
        <input
          className="admin-search-input"
          placeholder="Search by name, registration or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="badge">{candidates.length} candidate{candidates.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="card admin-table-card">
        {candidates.length === 0 ? (
          <div className="admin-empty-state">No candidates found.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Registration No.</th>
                <th>Roll No.</th>
                <th>Exam</th>
                <th>Centre</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id}>
                  <td>
                    <img
                      className="admin-file-preview"
                      src={fileUrl(c.photo_path) ?? NO_PHOTO_PLACEHOLDER}
                      alt=""
                    />
                  </td>
                  <td>{c.name}</td>
                  <td>{c.registration_number}</td>
                  <td>{c.roll_number}</td>
                  <td>{c.exam_name || "—"}</td>
                  <td>{c.centre_name || "—"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button className="admin-icon-btn" onClick={() => openEdit(c)}>
                        Edit
                      </button>
                      <button className="admin-icon-btn danger" onClick={() => handleDelete(c)}>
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

      {showModal && (
        <Modal title={editing ? "Edit Candidate" : "Add Candidate"} onClose={() => setShowModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid-2">
              <div className="form-field">
                <label>Registration Number</label>
                <input
                  value={form.registration_number}
                  onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Roll Number</label>
                <input
                  value={form.roll_number}
                  onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label>Full Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            <div className="form-field">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Assign Exam</label>
                <select
                  value={form.exam_id}
                  onChange={(e) => setForm({ ...form, exam_id: e.target.value })}
                >
                  <option value="">Select exam</option>
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Assign Exam Centre</label>
                <select
                  value={form.centre_id}
                  onChange={(e) => setForm({ ...form, centre_id: e.target.value })}
                >
                  <option value="">Select centre</option>
                  {centres.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label>Candidate Photo</label>
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
            </div>

            <div className="form-field">
              <label>Candidate Signature</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSignatureFile(e.target.files?.[0] || null)}
              />
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Candidate"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
