import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { RowDataPacket } from "mysql2";
import type { EmploymentType, SeekerProfileRow } from "../types.js";

export async function createSeekerProfile(input: {
  userId: string;
  fullName: string;
}): Promise<string> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO seeker_profiles (id, user_id, full_name) VALUES (?, ?, ?)",
    [id, input.userId, input.fullName],
  );
  return id;
}

export async function getSeekerProfileByUserId(
  userId: string,
): Promise<SeekerProfileRow | null> {
  const [rows] = await pool.query<(SeekerProfileRow & RowDataPacket)[]>(
    "SELECT * FROM seeker_profiles WHERE user_id = ? LIMIT 1",
    [userId],
  );
  return rows[0] ?? null;
}

export async function getSeekerProfileById(id: string): Promise<SeekerProfileRow | null> {
  const [rows] = await pool.query<(SeekerProfileRow & RowDataPacket)[]>(
    "SELECT * FROM seeker_profiles WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

export type ProfileCoreInput = {
  fullName: string;
  fatherName?: string | null;
  motherName?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  maritalStatus?: string | null;
  nationality?: string | null;
  religion?: string | null;
  alternatePhone?: string | null;
  presentAddress?: string | null;
  permanentAddress?: string | null;
  districtId?: string | null;
  headline?: string | null;
  careerObjective?: string | null;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  salaryNegotiable?: boolean;
  availability?: string | null;
};

export async function updateSeekerProfileCore(
  profileId: string,
  input: ProfileCoreInput,
): Promise<void> {
  await pool.query(
    `UPDATE seeker_profiles SET
      full_name = ?, father_name = ?, mother_name = ?, date_of_birth = ?,
      gender = ?, marital_status = ?, nationality = ?, religion = ?,
      alternate_phone = ?, present_address = ?, permanent_address = ?, district_id = ?,
      headline = ?, career_objective = ?,
      expected_salary_min = ?, expected_salary_max = ?, salary_negotiable = ?, availability = ?
    WHERE id = ?`,
    [
      input.fullName,
      input.fatherName ?? null,
      input.motherName ?? null,
      input.dateOfBirth ?? null,
      input.gender ?? null,
      input.maritalStatus ?? null,
      input.nationality ?? null,
      input.religion ?? null,
      input.alternatePhone ?? null,
      input.presentAddress ?? null,
      input.permanentAddress ?? null,
      input.districtId ?? null,
      input.headline ?? null,
      input.careerObjective ?? null,
      input.expectedSalaryMin ?? null,
      input.expectedSalaryMax ?? null,
      input.salaryNegotiable ?? true,
      input.availability ?? null,
      profileId,
    ],
  );
}

export async function setNidPassport(
  profileId: string,
  encryptedValue: string | null,
): Promise<void> {
  await pool.query("UPDATE seeker_profiles SET nid_passport_encrypted = ? WHERE id = ?", [
    encryptedValue,
    profileId,
  ]);
}

export async function setProfilePhoto(profileId: string, photoUrl: string): Promise<void> {
  await pool.query("UPDATE seeker_profiles SET photo_url = ? WHERE id = ?", [
    photoUrl,
    profileId,
  ]);
}

export async function setProfileCv(
  profileId: string,
  cvUrl: string,
  originalName: string,
): Promise<void> {
  await pool.query(
    "UPDATE seeker_profiles SET cv_url = ?, cv_original_name = ? WHERE id = ?",
    [cvUrl, originalName, profileId],
  );
}

export async function setProfileCompleteness(
  profileId: string,
  completeness: number,
): Promise<void> {
  await pool.query("UPDATE seeker_profiles SET profile_completeness = ? WHERE id = ?", [
    completeness,
    profileId,
  ]);
}

export async function getPreferredEmploymentTypes(profileId: string): Promise<EmploymentType[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT employment_type FROM seeker_preferred_employment_types WHERE seeker_profile_id = ?",
    [profileId],
  );
  return rows.map((r) => r.employment_type as EmploymentType);
}

export async function setPreferredEmploymentTypes(
  profileId: string,
  types: EmploymentType[],
): Promise<void> {
  await pool.query("DELETE FROM seeker_preferred_employment_types WHERE seeker_profile_id = ?", [
    profileId,
  ]);
  for (const type of types) {
    await pool.query(
      "INSERT INTO seeker_preferred_employment_types (seeker_profile_id, employment_type) VALUES (?, ?)",
      [profileId, type],
    );
  }
}

export async function getPreferredCategoryIds(profileId: string): Promise<string[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT category_id FROM seeker_preferred_categories WHERE seeker_profile_id = ?",
    [profileId],
  );
  return rows.map((r) => r.category_id as string);
}

export async function setPreferredCategories(
  profileId: string,
  categoryIds: string[],
): Promise<void> {
  await pool.query("DELETE FROM seeker_preferred_categories WHERE seeker_profile_id = ?", [
    profileId,
  ]);
  for (const categoryId of categoryIds) {
    await pool.query(
      "INSERT INTO seeker_preferred_categories (seeker_profile_id, category_id) VALUES (?, ?)",
      [profileId, categoryId],
    );
  }
}

export async function getPreferredDistrictIds(profileId: string): Promise<string[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT district_id FROM seeker_preferred_districts WHERE seeker_profile_id = ?",
    [profileId],
  );
  return rows.map((r) => r.district_id as string);
}

export async function setPreferredDistricts(
  profileId: string,
  districtIds: string[],
): Promise<void> {
  await pool.query("DELETE FROM seeker_preferred_districts WHERE seeker_profile_id = ?", [
    profileId,
  ]);
  for (const districtId of districtIds) {
    await pool.query(
      "INSERT INTO seeker_preferred_districts (seeker_profile_id, district_id) VALUES (?, ?)",
      [profileId, districtId],
    );
  }
}
