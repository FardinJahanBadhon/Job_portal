import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { EducationRow } from "../types.js";

export type EducationInput = {
  level: string;
  institution: string;
  boardOrUniversity?: string | null;
  groupName?: string | null;
  result?: string | null;
  scale?: string | null;
  passingYear?: number | null;
};

export async function listEducations(profileId: string): Promise<EducationRow[]> {
  const [rows] = await pool.query<(EducationRow & RowDataPacket)[]>(
    "SELECT * FROM educations WHERE seeker_profile_id = ? ORDER BY passing_year DESC",
    [profileId],
  );
  return rows;
}

export async function createEducation(
  profileId: string,
  input: EducationInput,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    `INSERT INTO educations
      (id, seeker_profile_id, level, institution, board_or_university, group_name, result, scale, passing_year)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      profileId,
      input.level,
      input.institution,
      input.boardOrUniversity ?? null,
      input.groupName ?? null,
      input.result ?? null,
      input.scale ?? null,
      input.passingYear ?? null,
    ],
  );
  return id;
}

export async function updateEducation(
  id: string,
  profileId: string,
  input: EducationInput,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE educations SET
      level = ?, institution = ?, board_or_university = ?, group_name = ?,
      result = ?, scale = ?, passing_year = ?
     WHERE id = ? AND seeker_profile_id = ?`,
    [
      input.level,
      input.institution,
      input.boardOrUniversity ?? null,
      input.groupName ?? null,
      input.result ?? null,
      input.scale ?? null,
      input.passingYear ?? null,
      id,
      profileId,
    ],
  );
  return result.affectedRows > 0;
}

export async function deleteEducation(id: string, profileId: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM educations WHERE id = ? AND seeker_profile_id = ?",
    [id, profileId],
  );
  return result.affectedRows > 0;
}
