import { Router } from "express";
import { db } from "../db";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/stats", requireAdmin, (_req, res) => {
  const totalCandidates = (
    db.prepare("SELECT COUNT(*) AS c FROM candidates").get() as { c: number }
  ).c;
  const totalExams = (db.prepare("SELECT COUNT(*) AS c FROM exams").get() as { c: number }).c;
  const hallTicketsGenerated = (
    db.prepare("SELECT COUNT(*) AS c FROM hall_tickets").get() as { c: number }
  ).c;
  const registeredToday = (
    db
      .prepare("SELECT COUNT(*) AS c FROM candidates WHERE date(created_at) = date('now')")
      .get() as { c: number }
  ).c;
  const unreadMessages = (
    db.prepare("SELECT COUNT(*) AS c FROM contact_messages WHERE is_read = 0").get() as {
      c: number;
    }
  ).c;

  res.json({
    totalCandidates,
    totalExams,
    hallTicketsGenerated,
    registeredToday,
    unreadMessages
  });
});

export default router;
