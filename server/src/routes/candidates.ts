import { Router } from "express";
import { db } from "../db";
import { requireAdmin, AuthedRequest } from "../middleware/auth";
import { upload } from "../utils/upload";
import { ensureHallTicket, buildFullHallTicketPayload, CandidateRow } from "../utils/hallTicket";

const router = Router();

// Public: candidate looks up their hall ticket with reg number + DOB.
router.post("/lookup", async (req, res) => {
  const { registrationNumber, dob } = req.body as { registrationNumber?: string; dob?: string };
  if (!registrationNumber || !dob) {
    return res.status(400).json({ error: "Registration number and date of birth are required." });
  }

  const candidate = db
    .prepare("SELECT * FROM candidates WHERE registration_number = ? COLLATE NOCASE")
    .get(registrationNumber.trim()) as CandidateRow | undefined;

  if (!candidate || candidate.dob !== dob) {
    return res.status(404).json({
      error: "No matching candidate found. Please check your Registration Number and Date of Birth."
    });
  }

  if (!candidate.exam_id || !candidate.centre_id) {
    return res.status(409).json({
      error: "Your hall ticket has not been fully prepared yet. Please contact the examination authority."
    });
  }

  await ensureHallTicket(candidate);
  const payload = buildFullHallTicketPayload(candidate.id);
  res.json(payload);
});

// Admin: list all candidates (optional search query)
router.get("/", requireAdmin, (req, res) => {
  const q = (req.query.q as string) || "";
  const rows = db
    .prepare(
      `SELECT c.*, e.name AS exam_name, ec.name AS centre_name,
              ht.ticket_number AS ticket_number, ht.generated_at AS ticket_generated_at
       FROM candidates c
       LEFT JOIN exams e ON e.id = c.exam_id
       LEFT JOIN exam_centres ec ON ec.id = c.centre_id
       LEFT JOIN hall_tickets ht ON ht.candidate_id = c.id
       WHERE c.registration_number LIKE ? OR c.roll_number LIKE ? OR c.name LIKE ?
       ORDER BY c.created_at DESC`
    )
    .all(`%${q}%`, `%${q}%`, `%${q}%`);
  res.json(rows);
});

router.get("/:id", requireAdmin, (req, res) => {
  const payload = buildFullHallTicketPayload(Number(req.params.id));
  if (!payload) return res.status(404).json({ error: "Candidate not found." });
  res.json(payload);
});

router.post("/:id/generate-hallticket", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const candidate = db.prepare("SELECT * FROM candidates WHERE id = ?").get(id) as
    | CandidateRow
    | undefined;
  if (!candidate) return res.status(404).json({ error: "Candidate not found." });
  if (!candidate.exam_id || !candidate.centre_id) {
    return res.status(409).json({ error: "Assign an exam and exam centre before generating a hall ticket." });
  }
  await ensureHallTicket(candidate);
  res.json(buildFullHallTicketPayload(id));
});

router.post("/", requireAdmin, (req, res) => {
  const b = req.body as Partial<CandidateRow> & { registration_number?: string };
  if (!b.registration_number || !b.roll_number || !b.name || !b.dob) {
    return res.status(400).json({ error: "Registration number, roll number, name and DOB are required." });
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO candidates
          (registration_number, roll_number, name, dob, email, phone, exam_id, centre_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        b.registration_number,
        b.roll_number,
        b.name,
        b.dob,
        b.email || null,
        b.phone || null,
        b.exam_id || null,
        b.centre_id || null
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err: any) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "A candidate with this Registration Number already exists." });
    }
    res.status(500).json({ error: "Failed to create candidate." });
  }
});

router.put("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body as Partial<CandidateRow>;
  const existing = db.prepare("SELECT * FROM candidates WHERE id = ?").get(id) as
    | CandidateRow
    | undefined;
  if (!existing) return res.status(404).json({ error: "Candidate not found." });

  db.prepare(
    `UPDATE candidates SET
      registration_number = ?, roll_number = ?, name = ?, dob = ?,
      email = ?, phone = ?, exam_id = ?, centre_id = ?
     WHERE id = ?`
  ).run(
    b.registration_number ?? existing.registration_number,
    b.roll_number ?? existing.roll_number,
    b.name ?? existing.name,
    b.dob ?? existing.dob,
    b.email ?? existing.email,
    b.phone ?? existing.phone,
    b.exam_id ?? existing.exam_id,
    b.centre_id ?? existing.centre_id,
    id
  );
  // Regenerate hall ticket if it doesn't exist yet and exam/centre are set.
  const updated = db.prepare("SELECT * FROM candidates WHERE id = ?").get(id) as unknown as CandidateRow;
  res.json(updated);
});

router.delete("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM candidates WHERE id = ?").run(id);
  res.json({ success: true });
});

router.post(
  "/:id/photo",
  requireAdmin,
  upload.single("photo"),
  (req, res) => {
    const id = Number(req.params.id);
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    db.prepare("UPDATE candidates SET photo_path = ? WHERE id = ?").run(req.file.filename, id);
    res.json({ photo_path: req.file.filename });
  }
);

router.post(
  "/:id/signature",
  requireAdmin,
  upload.single("signature"),
  (req, res) => {
    const id = Number(req.params.id);
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    db.prepare("UPDATE candidates SET signature_path = ? WHERE id = ?").run(req.file.filename, id);
    res.json({ signature_path: req.file.filename });
  }
);

export default router;
