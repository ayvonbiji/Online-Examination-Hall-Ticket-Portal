import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Captcha, { CaptchaHandle } from "../components/Captcha";
import { api, extractError } from "../utils/api";
import "./Registration.css";

export default function Registration() {
  const navigate = useNavigate();
  const captchaRef = useRef<CaptchaHandle>(null);

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [dob, setDob] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!registrationNumber.trim() || !dob) {
      setError("Please enter both your Registration Number and Date of Birth.");
      return;
    }

    if (!captchaRef.current?.isValid(captchaInput)) {
      setError("The CAPTCHA text you entered does not match. Please try again.");
      captchaRef.current?.refresh();
      setCaptchaInput("");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/candidates/lookup", {
        registrationNumber: registrationNumber.trim(),
        dob
      });
      sessionStorage.setItem("hall_ticket_payload", JSON.stringify(res.data));
      navigate("/hall-ticket");
    } catch (err) {
      setError(extractError(err, "Unable to find your hall ticket. Please verify your details."));
      captchaRef.current?.refresh();
      setCaptchaInput("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page container fade-in">
      <div className="registration-layout">
        <div className="card registration-card">
          <span className="badge">Candidate Registration</span>
          <h1>Generate Your Hall Ticket</h1>
          <p className="registration-sub">
            Enter your Registration Number and Date of Birth exactly as submitted during
            application. All other details will be fetched automatically.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="regNo">Registration Number</label>
              <input
                id="regNo"
                type="text"
                placeholder="e.g. REG2026001"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="dob">Date of Birth</label>
              <input
                id="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="captcha">Security Verification (CAPTCHA)</label>
              <Captcha ref={captchaRef} />
              <input
                id="captcha"
                type="text"
                placeholder="Enter the text shown above"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                autoComplete="off"
                required
                style={{ marginTop: 10 }}
              />
            </div>

            <button type="submit" className="btn btn-primary registration-submit" disabled={loading}>
              {loading ? "Searching..." : "Generate Hall Ticket"}
            </button>
          </form>

          <div className="registration-hint">
            <strong>Demo credentials:</strong> Try Registration No.{" "}
            <code>REG2026001</code> with DOB <code>2001-05-14</code>.
          </div>
        </div>

        <aside className="registration-side card">
          <h3>Before You Proceed</h3>
          <ul>
            <li>Ensure your Registration Number matches your application confirmation.</li>
            <li>Enter your Date of Birth in the same format used during registration.</li>
            <li>Your Name, Roll Number, Exam Centre and other details are fetched automatically — you do not need to enter them.</li>
            <li>If your hall ticket is not found, please contact the examination authority.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
