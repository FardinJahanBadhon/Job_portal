import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { WorkExperienceRow } from "../types.js";

export type WorkExperienceInput = {
  company: string;
  designation: string;
  department?: string | null;
  industry?: string | null;
  employmentType?: string | null;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  currentlyWorking: boolean;
  responsibilities?: string | null;
};

export async function listWorkExperiences(profileId: string): Promise<WorkExperienceRow[]> {
  const [rows] = await pool.query<(WorkExperienceRow & RowDataPacket)[]>(
    "SELECT * FROM work_experiences WHERE seeker_profile_id = ? ORDER BY start_date DESC",
    [profileId],
  );
  return rows;
}

export async function createWorkExperience(
  profileId: string,
  input: WorkExperienceInput,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    `INSERT INTO work_experiences
      (id, seeker_profile_id, company, designation, department, industry, employment_type,
       location, start_date, end_date, currently_working, responsibilities)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      profileId,
      input.company,
      input.designation,
      input.department ?? null,
      input.industry ?? null,
      input.employmentType ?? null,
      input.location ?? null,
      input.startDate,
      input.currentlyWorking ? null : (input.endDate ?? null),
      input.currentlyWorking,
      input.responsibilities ?? null,
    ],
  );
  return id;
}

export async function updateWorkExperience(
  id: string,
  profileId: string,
  input: WorkExperienceInput,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE work_experiences SET
      company = ?, designation = ?, department = ?, industry = ?, employment_type = ?,
      location = ?, start_date = ?, end_date = ?, currently_working = ?, responsibilities = ?
     WHERE id = ? AND seeker_profile_id = ?`,
    [
      input.company,
      input.designation,
      input.department ?? null,
      input.industry ?? null,
      input.employmentType ?? null,
      input.location ?? null,
      input.startDate,
      input.currentlyWorking ? null : (input.endDate ?? null),
      input.currentlyWorking,
      input.responsibilities ?? null,
      id,
      profileId,
    ],
  );
  return result.affectedRows > 0;
}

export async function deleteWorkExperience(id: string, profileId: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM work_experiences WHERE id = ? AND seeker_profile_id = ?",
    [id, profileId],
  );
  return result.affectedRows > 0;
}
