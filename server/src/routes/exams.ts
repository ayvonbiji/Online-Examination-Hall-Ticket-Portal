import { Router } from "express";
import { db } from "../db";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", requireAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM exams ORDER BY exam_date DESC").all());
});

router.get("/public", (_req, res) => {
  res.json(db.prepare("SELECT id, name, exam_date, status FROM exams ORDER BY exam_date DESC").all());
});

router.post("/", requireAdmin, (req, res) => {
  const { name, exam_date, exam_time, reporting_time, duration, exam_type, status } = req.body;
  if (!name || !exam_date || !exam_time || !reporting_time) {
    return res.status(400).json({ error: "Name, exam date, exam time and reporting time are required." });
  }
  const info = db
    .prepare(
      `INSERT INTO exams (name, exam_date, exam_time, reporting_time, duration, exam_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      exam_date,
      exam_time,
      reporting_time,
      duration || null,
      exam_type || "Closed Book Examination",
      status || "Scheduled"
    );
  res.status(201).json({ id: info.lastInsertRowid });
});

router.put("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM exams WHERE id = ?").get(id) as any;
  if (!existing) return res.status(404).json({ error: "Exam not found." });
  const b = req.body;
  db.prepare(
    `UPDATE exams SET name=?, exam_date=?, exam_time=?, reporting_time=?, duration=?, exam_type=?, status=?
     WHERE id=?`
  ).run(
    b.name ?? existing.name,
    b.exam_date ?? existing.exam_date,
    b.exam_time ?? existing.exam_time,
    b.reporting_time ?? existing.reporting_time,
    b.duration ?? existing.duration,
    b.exam_type ?? existing.exam_type,
    b.status ?? existing.status,
    id
  );
  res.json(db.prepare("SELECT * FROM exams WHERE id = ?").get(id));
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM exams WHERE id = ?").run(Number(req.params.id));
  res.json({ success: true });
});

export default router;
