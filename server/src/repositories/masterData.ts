import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export type CategoryRow = { id: string; name: string; slug: string; parent_id: string | null };
export type DistrictRow = { id: string; name: string; division: string };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function listCategories(): Promise<CategoryRow[]> {
  const [rows] = await pool.query<(CategoryRow & RowDataPacket)[]>(
    "SELECT id, name, slug, parent_id FROM categories ORDER BY name",
  );
  return rows;
}

export async function createCategory(name: string, parentId: string | null): Promise<string> {
  const id = randomUUID();
  await pool.query("INSERT INTO categories (id, name, slug, parent_id) VALUES (?, ?, ?, ?)", [
    id,
    name,
    slugify(name),
    parentId,
  ]);
  return id;
}

export async function updateCategory(
  id: string,
  name: string,
  parentId: string | null,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE categories SET name = ?, slug = ?, parent_id = ? WHERE id = ?",
    [name, slugify(name), parentId, id],
  );
  return result.affectedRows > 0;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>("DELETE FROM categories WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

export async function listDistricts(): Promise<DistrictRow[]> {
  const [rows] = await pool.query<(DistrictRow & RowDataPacket)[]>(
    "SELECT id, name, division FROM districts ORDER BY division, name",
  );
  return rows;
}

export async function createDistrict(name: string, division: string): Promise<string> {
  const id = randomUUID();
  await pool.query("INSERT INTO districts (id, name, division) VALUES (?, ?, ?)", [
    id,
    name,
    division,
  ]);
  return id;
}

export async function updateDistrict(
  id: string,
  name: string,
  division: string,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE districts SET name = ?, division = ? WHERE id = ?",
    [name, division, id],
  );
  return result.affectedRows > 0;
}

export async function deleteDistrict(id: string): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>("DELETE FROM districts WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
