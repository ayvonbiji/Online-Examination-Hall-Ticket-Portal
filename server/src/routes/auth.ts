import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { signAdminToken, requireAdmin, AuthedRequest } from "../middleware/auth";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const admin = db
    .prepare("SELECT * FROM admins WHERE username = ?")
    .get(username) as
    | { id: number; username: string; password_hash: string; name: string }
    | undefined;

  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const token = signAdminToken({ id: admin.id, username: admin.username, name: admin.name });
  res.json({ token, admin: { id: admin.id, username: admin.username, name: admin.name } });
});

router.get("/me", requireAdmin, (req: AuthedRequest, res) => {
  res.json({ admin: req.admin });
});

export default router;
