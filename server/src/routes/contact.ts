import { Router } from "express";
import { db } from "../db";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.post("/", (req, res) => {
  const { name, email, subject, message } = req.body as Record<string, string>;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }
  db.prepare(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)"
  ).run(name, email, subject, message);
  res.status(201).json({ success: true });
});

router.get("/", requireAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM contact_messages ORDER BY created_at DESC").all());
});

router.patch("/:id/read", requireAdmin, (req, res) => {
  db.prepare("UPDATE contact_messages SET is_read = 1 WHERE id = ?").run(Number(req.params.id));
  res.json({ success: true });
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM contact_messages WHERE id = ?").run(Number(req.params.id));
  res.json({ success: true });
});

export default router;
