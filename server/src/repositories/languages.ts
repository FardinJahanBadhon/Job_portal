import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { LanguageRow } from "../types.js";

export type LanguageInput = {
  language: string;
  reading: string;
  writing: string;
  speaking: string;
  listening: string;
};

export async function listLanguages(profileId: string): Promise<LanguageRow[]> {
  const [rows] = await pool.query<(LanguageRow & RowDataPacket)[]>(
    "SELECT * FROM language_proficiencies WHERE seeker_profile_id = ? ORDER BY language",
    [profileId],
  );
  return rows;
}

export async function createLanguage(profileId: string, input: LanguageInput): Promise<string> {
  const id = randomUUID();
  await pool.query(
    `INSERT INTO language_proficiencies
      (id, seeker_profile_id, language, reading, writing, speaking, listening)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, profileId, input.language, input.reading, input.writing, input.speaking, input.listening],
  );
  return id;
}

export async function updateLanguage(
  id: string,
  profileId: string,
  input: LanguageInput,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE language_proficiencies SET
      language = ?, reading = ?, writing = ?, speaking = ?, listening = ?
     WHERE id = ? AND seeker_profile_id = ?`,
    [input.language, input.reading, input.writing, input.speaking, input.listening, id, profileId],
  );
  return result.affectedRows > 0;
}

export async function deleteLanguage(id: string, profileId: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM language_proficiencies WHERE id = ? AND seeker_profile_id = ?",
    [id, profileId],
  );
  return result.affectedRows > 0;
}
