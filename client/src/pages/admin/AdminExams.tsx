import { useEffect, useState } from "react";
import { api, extractError } from "../../utils/api";
import type { Exam, ExamCentre } from "../../types";
import Modal from "../../components/Modal";
import "./admin-common.css";

const emptyExam = {
  id: 0,
  name: "",
  exam_date: "",
  exam_time: "",
  reporting_time: "",
  duration: "",
  exam_type: "Closed Book Examination",
  status: "Scheduled"
};

const emptyCentre = { id: 0, name: "", address: "", city: "", state: "" };

export default function AdminExams() {
  const [tab, setTab] = useState<"exams" | "centres">("exams");
  const [exams, setExams] = useState<Exam[]>([]);
  const [centres, setCentres] = useState<ExamCentre[]>([]);

  const [examModal, setExamModal] = useState(false);
  const [examForm, setExamForm] = useState(emptyExam);
  const [examEditing, setExamEditing] = useState(false);

  const [centreModal, setCentreModal] = useState(false);
  const [centreForm, setCentreForm] = useState(emptyCentre);
  const [centreEditing, setCentreEditing] = useState(false);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function loadExams() {
    api.get("/exams").then((res) => setExams(res.data));
  }
  function loadCentres() {
    api.get("/centres").then((res) => setCentres(res.data));
  }

  useEffect(() => {
    loadExams();
    loadCentres();
  }, []);

  function openCreateExam() {
    setExamForm(emptyExam);
    setExamEditing(false);
    setError("");
    setExamModal(true);
  }
  function openEditExam(ex: Exam) {
    setExamForm({ ...ex, duration: ex.duration || "" });
    setExamEditing(true);
    setError("");
    setExamModal(true);
  }
  async function saveExam(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (examEditing) {
        await api.put(`/exams/${examForm.id}`, examForm);
      } else {
        await api.post("/exams", examForm);
      }
      setExamModal(false);
      loadExams();
    } catch (err) {
      setError(extractError(err, "Failed to save exam."));
    } finally {
      setSaving(false);
    }
  }
  async function deleteExam(ex: Exam) {
    if (!confirm(`Delete exam "${ex.name}"?`)) return;
    await api.delete(`/exams/${ex.id}`);
    loadExams();
  }

  function openCreateCentre() {
    setCentreForm(emptyCentre);
    setCentreEditing(false);
    setError("");
    setCentreModal(true);
  }
  function openEditCentre(c: ExamCentre) {
    setCentreForm({ ...c, city: c.city || "", state: c.state || "" });
    setCentreEditing(true);
    setError("");
    setCentreModal(true);
  }
  async function saveCentre(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (centreEditing) {
        await api.put(`/centres/${centreForm.id}`, centreForm);
      } else {
        await api.post("/centres", centreForm);
      }
      setCentreModal(false);
      loadCentres();
    } catch (err) {
      setError(extractError(err, "Failed to save exam centre."));
    } finally {
      setSaving(false);
    }
  }
  async function deleteCentre(c: ExamCentre) {
    if (!confirm(`Delete exam centre "${c.name}"?`)) return;
    await api.delete(`/centres/${c.id}`);
    loadCentres();
  }

  return (
    <div className="fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Examination Management</h1>
          <p>Create examinations and manage examination centres.</p>
        </div>
        <button className="btn btn-primary" onClick={tab === "exams" ? openCreateExam : openCreateCentre}>
          + {tab === "exams" ? "Create Examination" : "Add Centre"}
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-row-actions">
          <button
            className={`admin-icon-btn ${tab === "exams" ? "active" : ""}`}
            style={tab === "exams" ? { background: "#eef4ff", borderColor: "var(--color-primary-light)" } : {}}
            onClick={() => setTab("exams")}
          >
            Examinations
          </button>
          <button
            className={`admin-icon-btn ${tab === "centres" ? "active" : ""}`}
            style={tab === "centres" ? { background: "#eef4ff", borderColor: "var(--color-primary-light)" } : {}}
            onClick={() => setTab("centres")}
          >
            Exam Centres
          </button>
        </div>
      </div>

      {tab === "exams" ? (
        <div className="card admin-table-card">
          {exams.length === 0 ? (
            <div className="admin-empty-state">No examinations created yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Exam Name</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reporting</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((ex) => (
                  <tr key={ex.id}>
                    <td>{ex.name}</td>
                    <td>{ex.exam_date}</td>
                    <td>{ex.exam_time}</td>
                    <td>{ex.reporting_time}</td>
                    <td>{ex.exam_type}</td>
                    <td>{ex.status}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => openEditExam(ex)}>
                          Edit
                        </button>
                        <button className="admin-icon-btn danger" onClick={() => deleteExam(ex)}>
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
      ) : (
        <div className="card admin-table-card">
          {centres.length === 0 ? (
            <div className="admin-empty-state">No exam centres added yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Centre Name</th>
                  <th>Address</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {centres.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.address}</td>
                    <td>{c.city || "—"}</td>
                    <td>{c.state || "—"}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => openEditCentre(c)}>
                          Edit
                        </button>
                        <button className="admin-icon-btn danger" onClick={() => deleteCentre(c)}>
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
      )}

      {examModal && (
        <Modal title={examEditing ? "Edit Examination" : "Create Examination"} onClose={() => setExamModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={saveExam}>
            <div className="form-field">
              <label>Exam Name</label>
              <input
                value={examForm.name}
                onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                required
              />
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <label>Exam Date</label>
                <input
                  type="date"
                  value={examForm.exam_date}
                  onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Reporting Time</label>
                <input
                  placeholder="e.g. 08:30 AM"
                  value={examForm.reporting_time}
                  onChange={(e) => setExamForm({ ...examForm, reporting_time: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <label>Exam Time</label>
                <input
                  placeholder="e.g. 10:00 AM - 12:30 PM"
                  value={examForm.exam_time}
                  onChange={(e) => setExamForm({ ...examForm, exam_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Duration</label>
                <input
                  placeholder="e.g. 2 Hours 30 Minutes"
                  value={examForm.duration}
                  onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })}
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <label>Exam Type</label>
                <input
                  value={examForm.exam_type}
                  onChange={(e) => setExamForm({ ...examForm, exam_type: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Status</label>
                <select
                  value={examForm.status}
                  onChange={(e) => setExamForm({ ...examForm, status: e.target.value })}
                >
                  <option>Scheduled</option>
                  <option>Ongoing</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setExamModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Examination"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {centreModal && (
        <Modal title={centreEditing ? "Edit Exam Centre" : "Add Exam Centre"} onClose={() => setCentreModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={saveCentre}>
            <div className="form-field">
              <label>Centre Name</label>
              <input
                value={centreForm.name}
                onChange={(e) => setCentreForm({ ...centreForm, name: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Address</label>
              <textarea
                rows={3}
                value={centreForm.address}
                onChange={(e) => setCentreForm({ ...centreForm, address: e.target.value })}
                required
              />
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <label>City</label>
                <input
                  value={centreForm.city}
                  onChange={(e) => setCentreForm({ ...centreForm, city: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>State</label>
                <input
                  value={centreForm.state}
                  onChange={(e) => setCentreForm({ ...centreForm, state: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setCentreModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Centre"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
