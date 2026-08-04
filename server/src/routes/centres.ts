import { Router } from "express";
import { db } from "../db";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", requireAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM exam_centres ORDER BY name").all());
});

router.post("/", requireAdmin, (req, res) => {
  const { name, address, city, state } = req.body;
  if (!name || !address) {
    return res.status(400).json({ error: "Centre name and address are required." });
  }
  const info = db
    .prepare("INSERT INTO exam_centres (name, address, city, state) VALUES (?, ?, ?, ?)")
    .run(name, address, city || null, state || null);
  res.status(201).json({ id: info.lastInsertRowid });
});

router.put("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM exam_centres WHERE id = ?").get(id) as any;
  if (!existing) return res.status(404).json({ error: "Centre not found." });
  const b = req.body;
  db.prepare("UPDATE exam_centres SET name=?, address=?, city=?, state=? WHERE id=?").run(
    b.name ?? existing.name,
    b.address ?? existing.address,
    b.city ?? existing.city,
    b.state ?? existing.state,
    id
  );
  res.json(db.prepare("SELECT * FROM exam_centres WHERE id = ?").get(id));
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM exam_centres WHERE id = ?").run(Number(req.params.id));
  res.json({ success: true });
});

export default router;
