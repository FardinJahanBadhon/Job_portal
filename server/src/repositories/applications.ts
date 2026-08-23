import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { ApplicationRow, ApplicationStatus } from "../types.js";

export async function createApplication(
  jobId: string,
  seekerProfileId: string,
  coverLetter: string | null,
  cvSnapshotUrl: string,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO applications (id, job_id, seeker_profile_id, cover_letter, cv_snapshot_url) VALUES (?, ?, ?, ?, ?)",
    [id, jobId, seekerProfileId, coverLetter, cvSnapshotUrl],
  );
  return id;
}

export async function findApplication(
  jobId: string,
  seekerProfileId: string,
): Promise<ApplicationRow | null> {
  const [rows] = await pool.query<(ApplicationRow & RowDataPacket)[]>(
    "SELECT * FROM applications WHERE job_id = ? AND seeker_profile_id = ? LIMIT 1",
    [jobId, seekerProfileId],
  );
  return rows[0] ?? null;
}

export async function getApplicationById(id: string): Promise<ApplicationRow | null> {
  const [rows] = await pool.query<(ApplicationRow & RowDataPacket)[]>(
    "SELECT * FROM applications WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

export type ApplicationWithJob = ApplicationRow & {
  job_title: string;
  job_slug: string;
  job_status: string;
  company_name: string;
};

export async function listApplicationsBySeeker(
  seekerProfileId: string,
): Promise<ApplicationWithJob[]> {
  const [rows] = await pool.query<(ApplicationWithJob & RowDataPacket)[]>(
    `SELECT a.*, j.title as job_title, j.slug as job_slug, j.status as job_status, c.name as company_name
     FROM applications a
     JOIN jobs j ON j.id = a.job_id
     JOIN companies c ON c.id = j.company_id
     WHERE a.seeker_profile_id = ?
     ORDER BY a.applied_at DESC`,
    [seekerProfileId],
  );
  return rows;
}

export async function markApplicationViewed(id: string): Promise<void> {
  await pool.query(
    "UPDATE applications SET status = 'VIEWED', status_updated_at = NOW() WHERE id = ? AND status = 'SUBMITTED'",
    [id],
  );
}

export async function setApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<void> {
  await pool.query(
    "UPDATE applications SET status = ?, status_updated_at = NOW() WHERE id = ?",
    [status, id],
  );
}

export async function reviveApplication(
  id: string,
  coverLetter: string | null,
  cvSnapshotUrl: string,
): Promise<void> {
  await pool.query(
    `UPDATE applications
     SET status = 'SUBMITTED', cover_letter = ?, cv_snapshot_url = ?,
         applied_at = NOW(), status_updated_at = NOW()
     WHERE id = ?`,
    [coverLetter, cvSnapshotUrl, id],
  );
}

export async function withdrawApplication(
  id: string,
  seekerProfileId: string,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE applications SET status = 'WITHDRAWN', status_updated_at = NOW() WHERE id = ? AND seeker_profile_id = ? AND status != 'WITHDRAWN'",
    [id, seekerProfileId],
  );
  return result.affectedRows > 0;
}

export type RecentApplication = {
  id: string;
  seekerName: string;
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  appliedAt: string;
};

export async function listRecentApplications(limit: number): Promise<RecentApplication[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT a.id, sp.full_name as seekerName, j.title as jobTitle, c.name as companyName,
       a.status, a.applied_at as appliedAt
     FROM applications a
     JOIN seeker_profiles sp ON sp.id = a.seeker_profile_id
     JOIN jobs j ON j.id = a.job_id
     JOIN companies c ON c.id = j.company_id
     ORDER BY a.applied_at DESC
     LIMIT ?`,
    [limit],
  );
  return rows.map((r) => ({
    id: r.id as string,
    seekerName: r.seekerName as string,
    jobTitle: r.jobTitle as string,
    companyName: r.companyName as string,
    status: r.status as ApplicationStatus,
    appliedAt: r.appliedAt as string,
  }));
}

export async function countApplicantsForJob(jobId: string): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM applications WHERE job_id = ?",
    [jobId],
  );
  return rows[0].total as number;
}

export async function countApplicationsSince(since: Date): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM applications WHERE applied_at >= ?",
    [since],
  );
  return rows[0].total as number;
}

export async function countApplicationsBetween(start: Date, end: Date): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM applications WHERE applied_at >= ? AND applied_at < ?",
    [start, end],
  );
  return rows[0].total as number;
}

export async function countApplicationsByMonth(
  months: number,
): Promise<{ month: string; count: number }[]> {
  const since = new Date();
  since.setMonth(since.getMonth() - (months - 1), 1);
  since.setHours(0, 0, 0, 0);

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(applied_at, '%Y-%m') as month, COUNT(*) as total
     FROM applications
     WHERE applied_at >= ?
     GROUP BY month
     ORDER BY month`,
    [since],
  );
  const counts = new Map(rows.map((r) => [r.month as string, r.total as number]));

  const result: { month: string; count: number }[] = [];
  const cursor = new Date(since);
  for (let i = 0; i < months; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    result.push({ month: key, count: counts.get(key) ?? 0 });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return result;
}

export type ApplicantListItem = ApplicationRow & {
  full_name: string;
  headline: string | null;
  photo_url: string | null;
  district_id: string | null;
  email: string;
  total_experience_years: number;
};

export type ApplicantFilters = {
  minExperienceYears?: number;
  educationLevel?: string;
  districtId?: string;
  skill?: string;
};

export type ApplicantSort = "appliedDate" | "experience";

export async function listApplicantsForJob(
  jobId: string,
  filters: ApplicantFilters,
  sort: ApplicantSort,
): Promise<ApplicantListItem[]> {
  const where: string[] = ["a.job_id = ?"];
  const params: unknown[] = [jobId];

  if (filters.districtId) {
    where.push("sp.district_id = ?");
    params.push(filters.districtId);
  }
  if (filters.educationLevel) {
    where.push("EXISTS (SELECT 1 FROM educations e WHERE e.seeker_profile_id = sp.id AND e.level = ?)");
    params.push(filters.educationLevel);
  }
  if (filters.skill) {
    where.push(
      "EXISTS (SELECT 1 FROM seeker_skills sk WHERE sk.seeker_profile_id = sp.id AND sk.name LIKE ?)",
    );
    params.push(`%${filters.skill}%`);
  }

  const having = filters.minExperienceYears !== undefined ? "HAVING total_experience_years >= ?" : "";
  if (filters.minExperienceYears !== undefined) {
    params.push(filters.minExperienceYears);
  }

  const orderSql = sort === "experience" ? "total_experience_years DESC" : "a.applied_at DESC";

  const [rows] = await pool.query<(ApplicantListItem & RowDataPacket)[]>(
    `SELECT a.*, sp.full_name, sp.headline, sp.photo_url, sp.district_id, u.email,
       COALESCE((
         SELECT SUM(DATEDIFF(COALESCE(we.end_date, CURDATE()), we.start_date))
         FROM work_experiences we WHERE we.seeker_profile_id = sp.id
       ), 0) / 365 as total_experience_years
     FROM applications a
     JOIN seeker_profiles sp ON sp.id = a.seeker_profile_id
     JOIN users u ON u.id = sp.user_id
     WHERE ${where.join(" AND ")}
     ${having}
     ORDER BY ${orderSql}`,
    params,
  );
  return rows;
}
