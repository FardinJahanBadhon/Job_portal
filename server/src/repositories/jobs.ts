import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { JobRow, JobStatus } from "../types.js";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function generateUniqueSlug(title: string, companyName: string): Promise<string> {
  const base = slugify(`${title}-${companyName}`).slice(0, 200) || "job";
  let slug = base;
  let suffix = 2;
  for (;;) {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM jobs WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows.length === 0) return slug;
    slug = `${base}-${suffix}`;
    suffix++;
  }
}

/** If a published job's deadline has passed, flips it to EXPIRED and returns the updated row. */
async function applyLazyExpiry(job: JobRow): Promise<JobRow> {
  if (job.status === "PUBLISHED" && new Date(job.deadline).getTime() < Date.now()) {
    await pool.query("UPDATE jobs SET status = 'EXPIRED' WHERE id = ?", [job.id]);
    return { ...job, status: "EXPIRED" };
  }
  return job;
}

export async function getJobById(id: string): Promise<JobRow | null> {
  const [rows] = await pool.query<(JobRow & RowDataPacket)[]>(
    "SELECT * FROM jobs WHERE id = ? LIMIT 1",
    [id],
  );
  const job = rows[0];
  return job ? applyLazyExpiry(job) : null;
}

export async function getJobBySlug(slug: string): Promise<JobRow | null> {
  const [rows] = await pool.query<(JobRow & RowDataPacket)[]>(
    "SELECT * FROM jobs WHERE slug = ? LIMIT 1",
    [slug],
  );
  const job = rows[0];
  return job ? applyLazyExpiry(job) : null;
}

/** Bulk-flips any published jobs past their deadline to EXPIRED. Cheap enough to run before every public listing query. */
export async function expireOverdueJobs(): Promise<void> {
  await pool.query("UPDATE jobs SET status = 'EXPIRED' WHERE status = 'PUBLISHED' AND deadline < NOW()");
}

export type JobSearchFilters = {
  q?: string;
  categoryId?: string[];
  districtId?: string;
  remote?: boolean;
  employmentType?: string[];
  experienceYears?: number;
  educationLevel?: string[];
  salaryMin?: number;
  salaryMax?: number;
  postedWithin?: "24h" | "3d" | "7d" | "30d";
  deadlineWithin?: "24h" | "3d" | "7d" | "30d";
};

export type JobSort = "relevance" | "newest" | "deadline" | "salary";

const INTERVAL_HOURS: Record<"24h" | "3d" | "7d" | "30d", number> = {
  "24h": 24,
  "3d": 72,
  "7d": 168,
  "30d": 720,
};

export type PublicJobListItem = JobRow & { company_name: string; company_logo_url: string | null };

export async function searchPublicJobs(
  filters: JobSearchFilters,
  sort: JobSort,
  page: number,
  pageSize: number,
): Promise<{ jobs: PublicJobListItem[]; total: number }> {
  const where: string[] = ["j.status = 'PUBLISHED'"];
  const params: unknown[] = [];

  if (filters.q) {
    where.push(
      "(j.title LIKE ? OR c.name LIKE ? OR j.description LIKE ? OR j.requirements LIKE ?)",
    );
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }
  if (filters.categoryId?.length) {
    where.push("j.category_id IN (?)");
    params.push(filters.categoryId);
  }
  if (filters.remote) {
    where.push("j.is_remote = 1");
  } else if (filters.districtId) {
    where.push("j.district_id = ?");
    params.push(filters.districtId);
  }
  if (filters.employmentType?.length) {
    where.push("j.employment_type IN (?)");
    params.push(filters.employmentType);
  }
  if (filters.experienceYears !== undefined) {
    where.push(
      "(j.experience_min_years IS NULL OR j.experience_min_years <= ?) AND (j.experience_max_years IS NULL OR j.experience_max_years >= ?)",
    );
    params.push(filters.experienceYears, filters.experienceYears);
  }
  if (filters.educationLevel?.length) {
    where.push("(j.education_level IS NULL OR j.education_level IN (?))");
    params.push(filters.educationLevel);
  }
  if (filters.salaryMin !== undefined) {
    where.push("(j.salary_max IS NULL OR j.salary_max >= ?)");
    params.push(filters.salaryMin);
  }
  if (filters.salaryMax !== undefined) {
    where.push("(j.salary_min IS NULL OR j.salary_min <= ?)");
    params.push(filters.salaryMax);
  }
  if (filters.postedWithin) {
    where.push("j.published_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)");
    params.push(INTERVAL_HOURS[filters.postedWithin]);
  }
  if (filters.deadlineWithin) {
    where.push("j.deadline <= DATE_ADD(NOW(), INTERVAL ? HOUR)");
    params.push(INTERVAL_HOURS[filters.deadlineWithin]);
  }

  const whereSql = where.join(" AND ");

  const orderSql =
    sort === "newest"
      ? "j.published_at DESC"
      : sort === "deadline"
        ? "j.deadline ASC"
        : sort === "salary"
          ? "j.salary_max IS NULL, j.salary_max DESC"
          : filters.q
            ? "(CASE WHEN j.title LIKE ? THEN 0 ELSE 1 END), j.published_at DESC"
            : "j.published_at DESC";

  const orderParams = sort === "relevance" && filters.q ? [`%${filters.q}%`] : [];

  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) as total FROM jobs j JOIN companies c ON c.id = j.company_id WHERE ${whereSql}`,
    params,
  );
  const total = countRows[0].total as number;

  const offset = Math.max(0, (page - 1) * pageSize);
  const [rows] = await pool.query<(PublicJobListItem & RowDataPacket)[]>(
    `SELECT j.*, c.name as company_name, c.logo_url as company_logo_url
     FROM jobs j JOIN companies c ON c.id = j.company_id
     WHERE ${whereSql}
     ORDER BY ${orderSql}
     LIMIT ? OFFSET ?`,
    [...params, ...orderParams, pageSize, offset],
  );

  return { jobs: rows, total };
}

export async function listJobsByCompany(
  companyId: string,
  status?: JobStatus,
): Promise<JobRow[]> {
  const [rows] = await pool.query<(JobRow & RowDataPacket)[]>(
    status
      ? "SELECT * FROM jobs WHERE company_id = ? AND status = ? ORDER BY updated_at DESC"
      : "SELECT * FROM jobs WHERE company_id = ? ORDER BY updated_at DESC",
    status ? [companyId, status] : [companyId],
  );
  return Promise.all(rows.map(applyLazyExpiry));
}

export async function createDraftJob(
  companyId: string,
  createdById: string,
  title: string,
  slug: string,
  categoryId: string,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    `INSERT INTO jobs
      (id, company_id, title, slug, category_id, employment_type, description, responsibilities,
       requirements, deadline, status, created_by_id)
     VALUES (?, ?, ?, ?, ?, 'FULL_TIME', '', '', '', DATE_ADD(NOW(), INTERVAL 30 DAY), 'DRAFT', ?)`,
    [id, companyId, title, slug, categoryId, createdById],
  );
  return id;
}

export type JobCoreInput = {
  title: string;
  categoryId: string;
  employmentType: string;
  vacancyCount?: number | null;
  experienceMinYears?: number | null;
  experienceMaxYears?: number | null;
  educationLevel?: string | null;
  description: string;
  responsibilities: string;
  requirements: string;
  districtId?: string | null;
  isRemote?: boolean;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryNegotiable?: boolean;
  salaryPeriod?: string;
  genderPreference?: string | null;
  ageMin?: number | null;
  ageMax?: number | null;
  preferenceJustification?: string | null;
  benefits?: string | null;
  deadline: string;
};

export async function updateJobCore(
  id: string,
  companyId: string,
  input: JobCoreInput,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE jobs SET
      title = ?, category_id = ?, employment_type = ?, vacancy_count = ?,
      experience_min_years = ?, experience_max_years = ?, education_level = ?,
      description = ?, responsibilities = ?, requirements = ?, district_id = ?, is_remote = ?,
      salary_min = ?, salary_max = ?, salary_negotiable = ?, salary_period = ?,
      gender_preference = ?, age_min = ?, age_max = ?, preference_justification = ?,
      benefits = ?, deadline = ?
     WHERE id = ? AND company_id = ?`,
    [
      input.title,
      input.categoryId,
      input.employmentType,
      input.vacancyCount ?? null,
      input.experienceMinYears ?? null,
      input.experienceMaxYears ?? null,
      input.educationLevel ?? null,
      input.description,
      input.responsibilities,
      input.requirements,
      input.districtId ?? null,
      input.isRemote ?? false,
      input.salaryMin ?? null,
      input.salaryMax ?? null,
      input.salaryNegotiable ?? false,
      input.salaryPeriod ?? "MONTHLY",
      input.genderPreference ?? null,
      input.ageMin ?? null,
      input.ageMax ?? null,
      input.preferenceJustification ?? null,
      input.benefits ?? null,
      input.deadline,
      id,
      companyId,
    ],
  );
  return result.affectedRows > 0;
}

export async function setJobStatus(
  id: string,
  companyId: string,
  status: JobStatus,
  options?: { clearModerationNote?: boolean; setPublishedAt?: boolean },
): Promise<boolean> {
  const clauses = ["status = ?"];
  const params: unknown[] = [status];
  if (options?.clearModerationNote) {
    clauses.push("moderation_note = NULL");
  }
  if (options?.setPublishedAt) {
    clauses.push("published_at = NOW()");
  }
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE jobs SET ${clauses.join(", ")} WHERE id = ? AND company_id = ?`,
    [...params, id, companyId],
  );
  return result.affectedRows > 0;
}

export async function deleteJob(id: string, companyId: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM jobs WHERE id = ? AND company_id = ? AND status = 'DRAFT'",
    [id, companyId],
  );
  return result.affectedRows > 0;
}

export async function cloneJob(
  sourceId: string,
  companyId: string,
  companyName: string,
  createdById: string,
): Promise<string | null> {
  const source = await getJobById(sourceId);
  if (!source || source.company_id !== companyId) return null;

  const newId = randomUUID();
  const slug = await generateUniqueSlug(source.title, companyName);
  await pool.query(
    `INSERT INTO jobs
      (id, company_id, title, slug, category_id, employment_type, vacancy_count,
       experience_min_years, experience_max_years, education_level, description, responsibilities,
       requirements, district_id, is_remote, salary_min, salary_max, salary_negotiable,
       salary_period, gender_preference, age_min, age_max, preference_justification, benefits,
       deadline, status, created_by_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY), 'DRAFT', ?)`,
    [
      newId,
      companyId,
      source.title,
      slug,
      source.category_id,
      source.employment_type,
      source.vacancy_count,
      source.experience_min_years,
      source.experience_max_years,
      source.education_level,
      source.description,
      source.responsibilities,
      source.requirements,
      source.district_id,
      source.is_remote,
      source.salary_min,
      source.salary_max,
      source.salary_negotiable,
      source.salary_period,
      source.gender_preference,
      source.age_min,
      source.age_max,
      source.preference_justification,
      source.benefits,
      createdById,
    ],
  );
  return newId;
}

const REQUIRED_FOR_SUBMISSION: (keyof JobRow)[] = [
  "title",
  "category_id",
  "employment_type",
  "description",
  "responsibilities",
  "requirements",
  "deadline",
];

export function getSubmissionBlockers(job: JobRow): string[] {
  const blockers: string[] = [];
  for (const field of REQUIRED_FOR_SUBMISSION) {
    const value = job[field];
    if (value === null || value === undefined || value === "") {
      blockers.push(field.replace(/_/g, " "));
    }
  }
  if (new Date(job.deadline).getTime() < Date.now()) {
    blockers.push("deadline must be in the future");
  }
  return blockers;
}

// ---------- Admin ----------

export type AdminJobListItem = JobRow & { company_name: string };

export async function listJobsForAdmin(
  status: JobStatus | undefined,
  q: string | undefined,
): Promise<AdminJobListItem[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (status) {
    where.push("j.status = ?");
    params.push(status);
  }
  if (q) {
    where.push("(j.title LIKE ? OR c.name LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const [rows] = await pool.query<(AdminJobListItem & RowDataPacket)[]>(
    `SELECT j.*, c.name as company_name FROM jobs j JOIN companies c ON c.id = j.company_id
     ${whereSql} ORDER BY j.updated_at DESC LIMIT 200`,
    params,
  );
  return rows;
}

export async function adminSetJobStatus(
  id: string,
  status: JobStatus,
  moderationNote: string | null,
  setPublishedAt: boolean,
): Promise<void> {
  const clauses = ["status = ?", "moderation_note = ?"];
  const params: unknown[] = [status, moderationNote];
  if (setPublishedAt) {
    clauses.push("published_at = NOW()");
  }
  await pool.query(`UPDATE jobs SET ${clauses.join(", ")} WHERE id = ?`, [...params, id]);
}

export async function countJobsByStatus(status: JobStatus): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM jobs WHERE status = ?",
    [status],
  );
  return rows[0].total as number;
}

export type TopJob = {
  id: string;
  title: string;
  slug: string;
  companyName: string;
  applicantCount: number;
};

export async function listTopJobsByApplicants(limit: number): Promise<TopJob[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT j.id, j.title, j.slug, c.name as companyName, COUNT(a.id) as applicantCount
     FROM jobs j
     JOIN companies c ON c.id = j.company_id
     LEFT JOIN applications a ON a.job_id = j.id
     WHERE j.status = 'PUBLISHED'
     GROUP BY j.id, j.title, j.slug, c.name
     ORDER BY applicantCount DESC
     LIMIT ?`,
    [limit],
  );
  return rows.map((r) => ({
    id: r.id as string,
    title: r.title as string,
    slug: r.slug as string,
    companyName: r.companyName as string,
    applicantCount: r.applicantCount as number,
  }));
}

export async function countPublishedJobsByCategory(
  limit: number,
): Promise<{ categoryName: string; count: number }[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT c.name as categoryName, COUNT(*) as total
     FROM jobs j
     JOIN categories c ON c.id = j.category_id
     WHERE j.status = 'PUBLISHED'
     GROUP BY c.id, c.name
     ORDER BY total DESC
     LIMIT ?`,
    [limit],
  );
  return rows.map((r) => ({ categoryName: r.categoryName as string, count: r.total as number }));
}
