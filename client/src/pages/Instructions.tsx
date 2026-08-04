import { useEffect, useState } from "react";
import { api } from "../utils/api";
import type { Instruction } from "../types";
import "./Instructions.css";

export default function Instructions() {
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/instructions")
      .then((res) => setInstructions(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page container fade-in">
      <div className="instructions-header">
        <span className="badge">Please Read Carefully</span>
        <h1>Examination Instructions</h1>
        <p>
          All candidates must comply with the following instructions. Failure to follow these
          guidelines may result in denial of entry or disqualification from the examination.
        </p>
      </div>

      <div className="card instructions-card">
        {loading && <p>Loading instructions...</p>}
        {!loading && instructions.length === 0 && <p>No instructions have been published yet.</p>}
        <ol className="instructions-list">
          {instructions.map((item) => (
            <li key={item.id}>{item.content}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
