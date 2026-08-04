import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import type { Stats } from "../../types";
import "./Dashboard.css";

const cards = [
  { key: "totalCandidates", label: "Total Candidates", icon: "🧑‍🎓", color: "#0b3d91" },
  { key: "totalExams", label: "Total Exams", icon: "📝", color: "#1e5bc6" },
  { key: "hallTicketsGenerated", label: "Hall Tickets Generated", icon: "🎫", color: "#1b8a5a" },
  { key: "registeredToday", label: "Registered Candidates Today", icon: "📅", color: "#f2a900" }
] as const;

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get("/admin/stats").then((res) => setStats(res.data));
  }, []);

  return (
    <div className="fade-in">
      <h1 className="dashboard-title">Dashboard Overview</h1>
      <p className="dashboard-sub">A quick snapshot of examination portal activity.</p>

      <div className="stats-grid">
        {cards.map((c) => (
          <div className="card stat-card" key={c.key}>
            <div className="stat-icon" style={{ background: `${c.color}1a`, color: c.color }}>
              {c.icon}
            </div>
            <div>
              <div className="stat-value">{stats ? stats[c.key] : "—"}</div>
              <div className="stat-label">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      {stats && stats.unreadMessages > 0 && (
        <div className="alert alert-error dashboard-notice">
          You have {stats.unreadMessages} unread contact message
          {stats.unreadMessages > 1 ? "s" : ""}. Visit Contact Messages to review them.
        </div>
      )}
    </div>
  );
}
