import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { RowDataPacket } from "mysql2";
import type { FraudReportRow, FraudReportStatus } from "../types.js";

export async function createFraudReport(
  jobId: string,
  reporterId: string | null,
  reason: string,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO fraud_reports (id, job_id, reporter_id, reason) VALUES (?, ?, ?, ?)",
    [id, jobId, reporterId, reason],
  );
  return id;
}

export type FraudReportWithJob = FraudReportRow & { job_title: string; job_slug: string; company_name: string };

export async function listFraudReports(status: FraudReportStatus): Promise<FraudReportWithJob[]> {
  const [rows] = await pool.query<(FraudReportWithJob & RowDataPacket)[]>(
    `SELECT fr.*, j.title as job_title, j.slug as job_slug, c.name as company_name
     FROM fraud_reports fr
     JOIN jobs j ON j.id = fr.job_id
     JOIN companies c ON c.id = j.company_id
     WHERE fr.status = ?
     ORDER BY fr.created_at DESC`,
    [status],
  );
  return rows;
}

export async function getFraudReportById(id: string): Promise<FraudReportRow | null> {
  const [rows] = await pool.query<(FraudReportRow & RowDataPacket)[]>(
    "SELECT * FROM fraud_reports WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

export async function resolveFraudReport(
  id: string,
  status: "RESOLVED" | "DISMISSED",
): Promise<void> {
  await pool.query("UPDATE fraud_reports SET status = ?, resolved_at = NOW() WHERE id = ?", [
    status,
    id,
  ]);
}

export async function countOpenFraudReports(): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM fraud_reports WHERE status = 'OPEN'",
    [],
  );
  return rows[0].total as number;
}
