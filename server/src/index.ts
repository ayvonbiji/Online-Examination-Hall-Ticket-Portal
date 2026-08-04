import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { initSchema } from "./db";
import { uploadsDir } from "./utils/upload";

import authRoutes from "./routes/auth";
import candidateRoutes from "./routes/candidates";
import examRoutes from "./routes/exams";
import centreRoutes from "./routes/centres";
import contactRoutes from "./routes/contact";
import instructionRoutes from "./routes/instructions";
import adminRoutes from "./routes/admin";

initSchema();

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/centres", centreRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/instructions", instructionRoutes);
app.use("/api/admin", adminRoutes);

const clientDist = path.join(__dirname, "..", "..", "client", "dist");
app.use(express.static(clientDist));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(clientDist, "index.html"), (err) => {
    if (err) next();
  });
});

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`Hall Ticket Portal API running on http://localhost:${PORT}`);
});
