import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fileUrl } from "../utils/api";
import type { HallTicketPayload } from "../types";
import "./HallTicket.css";

export default function HallTicket() {
  const navigate = useNavigate();
  const [payload, setPayload] = useState<HallTicketPayload | null>(null);
  const [downloading, setDownloading] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("hall_ticket_payload");
    if (!raw) {
      navigate("/registration");
      return;
    }
    setPayload(JSON.parse(raw));
  }, [navigate]);

  async function handleDownload() {
    if (!ticketRef.current || !payload) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf")
      ]);
      const canvas = await html2canvas(ticketRef.current, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pageWidth - 60;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 30, 30, imgWidth, imgHeight);
      pdf.save(`HallTicket_${payload.candidate.registration_number}.pdf`);
    } finally {
      setDownloading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (!payload) return null;

  const { candidate, exam, centre, ticket } = payload;

  return (
    <div className="page container fade-in">
      <div className="hall-ticket-actions no-print">
        <div>
          <span className="badge">Hall Ticket Generated</span>
          <h1>Your Examination Hall Ticket</h1>
        </div>
        <div className="hall-ticket-buttons">
          <button className="btn btn-secondary" onClick={handlePrint}>
            Print Hall Ticket
          </button>
          <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
            {downloading ? "Preparing PDF..." : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="ticket-sheet card" ref={ticketRef}>
        <div className="ticket-header">
          <div className="ticket-header-brand">
            <div className="ticket-logo" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="46" height="46">
                <rect width="64" height="64" rx="12" fill="#0b3d91" />
                <path d="M32 12l16 7v6c0 12-6.8 21.7-16 25-9.2-3.3-16-13-16-25v-6l16-7z" fill="#fff" />
                <path d="M26 32l4.5 4.5L40 27" stroke="#0b3d91" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h2>National Examination Portal</h2>
              <span>Examination Authority</span>
            </div>
          </div>
          <div className="ticket-title-block">
            <h3>HALL TICKET</h3>
            <span className="badge">Online Examination</span>
          </div>
        </div>

        <div className="ticket-body">
          <div className="ticket-photo-col">
            <div className="ticket-photo">
              {candidate.photo_path ? (
                <img src={fileUrl(candidate.photo_path) ?? undefined} alt={`Photograph of ${candidate.name}`} />
              ) : (
                <span>Photo</span>
              )}
            </div>
            <div className="ticket-signature">
              {candidate.signature_path ? (
                <img src={fileUrl(candidate.signature_path) ?? undefined} alt={`Signature of ${candidate.name}`} />
              ) : (
                <span>Signature</span>
              )}
              <label>Candidate Signature</label>
            </div>
          </div>

          <div className="ticket-details-col">
            <table className="ticket-table">
              <tbody>
                <tr>
                  <th>Candidate Name</th>
                  <td>{candidate.name}</td>
                </tr>
                <tr>
                  <th>Registration Number</th>
                  <td>{candidate.registration_number}</td>
                </tr>
                <tr>
                  <th>Roll Number</th>
                  <td>{candidate.roll_number}</td>
                </tr>
                <tr>
                  <th>Date of Birth</th>
                  <td>{candidate.dob}</td>
                </tr>
                <tr>
                  <th>Examination Name</th>
                  <td>{exam?.name ?? "—"}</td>
                </tr>
                <tr>
                  <th>Examination Date</th>
                  <td>{exam?.exam_date ?? "—"}</td>
                </tr>
                <tr>
                  <th>Examination Time</th>
                  <td>{exam?.exam_time ?? "—"}</td>
                </tr>
                <tr>
                  <th>Reporting Time</th>
                  <td>{exam?.reporting_time ?? "—"}</td>
                </tr>
                <tr>
                  <th>Examination Centre</th>
                  <td>{centre?.name ?? "—"}</td>
                </tr>
                <tr>
                  <th>Centre Address</th>
                  <td>{centre?.address ?? "—"}{centre?.city ? `, ${centre.city}` : ""}{centre?.state ? `, ${centre.state}` : ""}</td>
                </tr>
                <tr>
                  <th>Exam Type</th>
                  <td>{exam?.exam_type ?? "Closed Book Examination"}</td>
                </tr>
                <tr>
                  <th>Status</th>
                  <td>Online Examination</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="ticket-footer">
          <div className="ticket-code-block">
            {ticket?.qr_data && <img src={ticket.qr_data} alt="QR Code for verification" />}
            <span>Scan to Verify</span>
          </div>
          <div className="ticket-code-block ticket-barcode-block">
            {ticket?.barcode_data && <img src={ticket.barcode_data} alt="Candidate Barcode" />}
            <span>Ticket No: {ticket?.ticket_number}</span>
          </div>
        </div>

        <div className="ticket-declaration">
          This is a computer-generated hall ticket for an Online Examination (Closed Book
          Examination). Candidates must carry a printed copy along with a valid photo ID to the
          examination centre.
        </div>
      </div>
    </div>
  );
}
