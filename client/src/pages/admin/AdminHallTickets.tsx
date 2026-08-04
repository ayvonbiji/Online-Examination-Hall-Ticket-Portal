import { useEffect, useState } from "react";
import { api, extractError } from "../../utils/api";
import type { Candidate, HallTicketPayload } from "../../types";
import Modal from "../../components/Modal";
import "./admin-common.css";

export default function AdminHallTickets() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<HallTicketPayload | null>(null);
  const [error, setError] = useState("");
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  function load(q = "") {
    api.get("/candidates", { params: { q } }).then((res) => setCandidates(res.data));
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleGenerate(c: Candidate) {
    setError("");
    setGeneratingId(c.id);
    try {
      await api.post(`/candidates/${c.id}/generate-hallticket`);
      load(search);
    } catch (err) {
      setError(extractError(err, "Failed to generate hall ticket."));
    } finally {
      setGeneratingId(null);
    }
  }

  async function handleView(c: Candidate) {
    const res = await api.get(`/candidates/${c.id}`);
    setViewing(res.data);
  }

  return (
    <div className="fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Hall Ticket Management</h1>
          <p>Generate hall tickets for candidates and review issued tickets.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="admin-toolbar">
        <input
          className="admin-search-input"
          placeholder="Search candidates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card admin-table-card">
        {candidates.length === 0 ? (
          <div className="admin-empty-state">No candidates found.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Registration No.</th>
                <th>Exam</th>
                <th>Centre</th>
                <th>Ticket Number</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.registration_number}</td>
                  <td>{c.exam_name || "—"}</td>
                  <td>{c.centre_name || "—"}</td>
                  <td>{c.ticket_number || "—"}</td>
                  <td>
                    <span className="badge" style={c.ticket_number ? {} : { background: "#fdecea", color: "var(--color-danger)" }}>
                      {c.ticket_number ? "Generated" : "Not Generated"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      {c.ticket_number ? (
                        <button className="admin-icon-btn" onClick={() => handleView(c)}>
                          View
                        </button>
                      ) : (
                        <button
                          className="admin-icon-btn"
                          disabled={!c.exam_id || !c.centre_id || generatingId === c.id}
                          onClick={() => handleGenerate(c)}
                          title={!c.exam_id || !c.centre_id ? "Assign exam and centre first" : ""}
                        >
                          {generatingId === c.id ? "Generating..." : "Generate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {viewing && (
        <Modal title="Hall Ticket Details" onClose={() => setViewing(null)}>
          <table className="admin-table" style={{ minWidth: "auto" }}>
            <tbody>
              <tr><th>Name</th><td>{viewing.candidate.name}</td></tr>
              <tr><th>Registration No.</th><td>{viewing.candidate.registration_number}</td></tr>
              <tr><th>Roll No.</th><td>{viewing.candidate.roll_number}</td></tr>
              <tr><th>Exam</th><td>{viewing.exam?.name}</td></tr>
              <tr><th>Exam Date</th><td>{viewing.exam?.exam_date}</td></tr>
              <tr><th>Centre</th><td>{viewing.centre?.name}</td></tr>
              <tr><th>Ticket No.</th><td>{viewing.ticket?.ticket_number}</td></tr>
            </tbody>
          </table>
          {viewing.ticket && (
            <div style={{ display: "flex", gap: 24, marginTop: 20, alignItems: "center" }}>
              <img src={viewing.ticket.qr_data} alt="QR Code" style={{ height: 100 }} />
              <img src={viewing.ticket.barcode_data} alt="Barcode" style={{ height: 60 }} />
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
