import { Router } from "express";
import { pool } from "../lib/db.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({
      status: "degraded",
      database: "unreachable",
      error: error instanceof Error ? error.message : "unknown error",
    });
  }
});
