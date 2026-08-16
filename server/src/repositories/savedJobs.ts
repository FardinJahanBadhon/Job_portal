import { pool } from "../lib/db.js";
import type { RowDataPacket } from "mysql2";
import type { JobRow } from "../types.js";

export async function saveJob(seekerProfileId: string, jobId: string): Promise<void> {
  await pool.query(
    "INSERT IGNORE INTO saved_jobs (seeker_profile_id, job_id) VALUES (?, ?)",
    [seekerProfileId, jobId],
  );
}

export async function unsaveJob(seekerProfileId: string, jobId: string): Promise<void> {
  await pool.query("DELETE FROM saved_jobs WHERE seeker_profile_id = ? AND job_id = ?", [
    seekerProfileId,
    jobId,
  ]);
}

export async function isJobSaved(seekerProfileId: string, jobId: string): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT 1 FROM saved_jobs WHERE seeker_profile_id = ? AND job_id = ? LIMIT 1",
    [seekerProfileId, jobId],
  );
  return rows.length > 0;
}

export type SavedJobItem = JobRow & { company_name: string; company_logo_url: string | null; saved_at: string };

export async function listSavedJobs(seekerProfileId: string): Promise<SavedJobItem[]> {
  const [rows] = await pool.query<(SavedJobItem & RowDataPacket)[]>(
    `SELECT j.*, c.name as company_name, c.logo_url as company_logo_url, s.saved_at
     FROM saved_jobs s
     JOIN jobs j ON j.id = s.job_id
     JOIN companies c ON c.id = j.company_id
     WHERE s.seeker_profile_id = ?
     ORDER BY s.saved_at DESC`,
    [seekerProfileId],
  );
  return rows;
}
