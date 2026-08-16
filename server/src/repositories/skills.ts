import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { SkillRow } from "../types.js";

export type SkillInput = {
  name: string;
  proficiency: string;
  yearsOfExperience?: number | null;
};

export async function listSkills(profileId: string): Promise<SkillRow[]> {
  const [rows] = await pool.query<(SkillRow & RowDataPacket)[]>(
    "SELECT * FROM seeker_skills WHERE seeker_profile_id = ? ORDER BY name",
    [profileId],
  );
  return rows;
}

export async function createSkill(profileId: string, input: SkillInput): Promise<string> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO seeker_skills (id, seeker_profile_id, name, proficiency, years_of_experience) VALUES (?, ?, ?, ?, ?)",
    [id, profileId, input.name, input.proficiency, input.yearsOfExperience ?? null],
  );
  return id;
}

export async function updateSkill(
  id: string,
  profileId: string,
  input: SkillInput,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE seeker_skills SET name = ?, proficiency = ?, years_of_experience = ? WHERE id = ? AND seeker_profile_id = ?",
    [input.name, input.proficiency, input.yearsOfExperience ?? null, id, profileId],
  );
  return result.affectedRows > 0;
}

export async function deleteSkill(id: string, profileId: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM seeker_skills WHERE id = ? AND seeker_profile_id = ?",
    [id, profileId],
  );
  return result.affectedRows > 0;
}
