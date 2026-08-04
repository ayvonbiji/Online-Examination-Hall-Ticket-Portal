import { Link } from "react-router-dom";
import "./Home.css";

const features = [
  {
    title: "Instant Hall Ticket Generation",
    desc: "Enter your Registration Number and Date of Birth to instantly retrieve your official hall ticket.",
    icon: "🎫"
  },
  {
    title: "Secure Verification",
    desc: "Every hall ticket includes a unique QR Code and Barcode for fast, tamper-proof identity verification.",
    icon: "🔒"
  },
  {
    title: "Download & Print",
    desc: "Download a print-ready PDF of your hall ticket or print it directly from your browser.",
    icon: "🖨️"
  },
  {
    title: "24x7 Availability",
    desc: "The portal is available around the clock so candidates can retrieve their hall ticket anytime.",
    icon: "🕐"
  }
];

const steps = [
  { step: "1", title: "Go to Registration", desc: "Navigate to the Registration page from the main menu." },
  { step: "2", title: "Enter Your Details", desc: "Provide your Registration Number and Date of Birth." },
  { step: "3", title: "Verify CAPTCHA", desc: "Complete the security CAPTCHA to confirm you are not a robot." },
  { step: "4", title: "Download Hall Ticket", desc: "View, download or print your hall ticket instantly." }
];

export default function Home() {
  return (
    <div className="fade-in">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="badge">Official Examination Portal</span>
            <h1>Online Examination Hall Ticket Portal</h1>
            <p>
              A secure, reliable and fast platform for candidates to register, verify their
              details and generate their official examination hall ticket — anytime, anywhere.
            </p>
            <div className="hero-actions">
              <Link to="/registration" className="btn btn-accent">
                Generate Hall Ticket
              </Link>
              <Link to="/instructions" className="btn btn-secondary">
                View Instructions
              </Link>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-ticket-mock card">
              <div className="hero-ticket-mock-header">
                <div className="hero-ticket-mock-logo" />
                <div>
                  <strong>Hall Ticket</strong>
                  <span>Examination Authority</span>
                </div>
              </div>
              <div className="hero-ticket-mock-body">
                <div className="hero-ticket-mock-photo" />
                <div className="hero-ticket-mock-lines">
                  <span />
                  <span />
                  <span />
                  <span style={{ width: "60%" }} />
                </div>
              </div>
              <div className="hero-ticket-mock-footer">
                <div className="hero-ticket-mock-qr" />
                <div className="hero-ticket-mock-barcode" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <h2>Why Use This Portal</h2>
          <p>Built for candidates and examination authorities who need a dependable process.</p>
        </div>
        <div className="feature-grid">
          {features.map((f) => (
            <div className="card feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="steps-section">
        <div className="container">
          <div className="section-heading">
            <h2>How It Works</h2>
            <p>Generating your hall ticket takes less than a minute.</p>
          </div>
          <div className="steps-grid">
            {steps.map((s) => (
              <div className="step-card" key={s.step}>
                <div className="step-number">{s.step}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container cta-section">
        <div className="card cta-card">
          <div>
            <h2>Ready to Generate Your Hall Ticket?</h2>
            <p>Have your Registration Number and Date of Birth ready to proceed.</p>
          </div>
          <Link to="/registration" className="btn btn-primary">
            Generate Hall Ticket
          </Link>
        </div>
      </section>
    </div>
  );
}
