import { useState } from "react";
import { api, extractError } from "../utils/api";
import "./Contact.css";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("idle");
    setError("");
    setLoading(true);
    try {
      await api.post("/contact", form);
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setError(extractError(err, "Unable to send your message. Please try again later."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page container fade-in">
      <div className="contact-header">
        <span className="badge">Get in Touch</span>
        <h1>Contact Us</h1>
        <p>Have a question about your hall ticket or examination? Reach out to our support team.</p>
      </div>

      <div className="contact-layout">
        <div className="card contact-form-card">
          <h3>Send Us a Message</h3>
          {status === "success" && (
            <div className="alert alert-success">
              Your message has been sent successfully. Our team will respond shortly.
            </div>
          )}
          {status === "error" && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="subject">Subject</label>
              <input
                id="subject"
                type="text"
                value={form.subject}
                onChange={(e) => update("subject", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>

        <div className="card contact-info-card">
          <h3>Contact Information</h3>
          <div className="contact-info-item">
            <strong>Support Email</strong>
            <span>support@examportal.gov.in</span>
          </div>
          <div className="contact-info-item">
            <strong>Phone Number</strong>
            <span>1800-123-4567 (Toll Free)</span>
          </div>
          <div className="contact-info-item">
            <strong>Office Address</strong>
            <span>Examination Authority, Plot 24, Sector 15, Civic Complex Road, New Delhi - 110001</span>
          </div>
          <div className="contact-info-item">
            <strong>Office Working Hours</strong>
            <span>Monday - Saturday, 9:00 AM - 6:00 PM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
