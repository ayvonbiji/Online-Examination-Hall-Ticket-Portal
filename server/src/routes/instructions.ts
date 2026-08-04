import { Router } from "express";
import { db } from "../db";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", (_req, res) => {
  res.json(db.prepare("SELECT * FROM instructions ORDER BY sort_order ASC").all());
});

router.post("/", requireAdmin, (req, res) => {
  const { content } = req.body as { content?: string };
  if (!content) return res.status(400).json({ error: "Instruction content is required." });
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), -1) AS m FROM instructions").get() as { m: number }
  ).m;
  const info = db
    .prepare("INSERT INTO instructions (content, sort_order) VALUES (?, ?)")
    .run(content, maxOrder + 1);
  res.status(201).json({ id: info.lastInsertRowid });
});

router.put("/:id", requireAdmin, (req, res) => {
  const { content } = req.body as { content?: string };
  if (!content) return res.status(400).json({ error: "Instruction content is required." });
  db.prepare("UPDATE instructions SET content = ? WHERE id = ?").run(content, Number(req.params.id));
  res.json({ success: true });
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM instructions WHERE id = ?").run(Number(req.params.id));
  res.json({ success: true });
});

export default router;
