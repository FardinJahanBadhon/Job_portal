import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { RowDataPacket } from "mysql2";

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export type CompanyRow = {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  cover_url: string | null;
  industry: string | null;
  size: string | null;
  founded_year: number | null;
  website: string | null;
  description: string | null;
  address: string | null;
  district_id: string | null;
  verification_status: VerificationStatus;
  verification_note: string | null;
  created_at: string;
  updated_at: string;
};

export type VerificationDocumentRow = {
  id: string;
  company_id: string;
  doc_type: string;
  file_url: string;
  uploaded_at: string;
};

export async function createCompany(input: {
  ownerId: string;
  name: string;
}): Promise<string> {
  const id = randomUUID();
  await pool.query("INSERT INTO companies (id, owner_id, name) VALUES (?, ?, ?)", [
    id,
    input.ownerId,
    input.name,
  ]);
  return id;
}

export async function getCompanyByOwnerId(ownerId: string): Promise<CompanyRow | null> {
  const [rows] = await pool.query<(CompanyRow & RowDataPacket)[]>(
    "SELECT * FROM companies WHERE owner_id = ? LIMIT 1",
    [ownerId],
  );
  return rows[0] ?? null;
}

export async function getCompanyById(id: string): Promise<CompanyRow | null> {
  const [rows] = await pool.query<(CompanyRow & RowDataPacket)[]>(
    "SELECT * FROM companies WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

export type CompanyCoreInput = {
  name: string;
  industry?: string | null;
  size?: string | null;
  foundedYear?: number | null;
  website?: string | null;
  description?: string | null;
  address?: string | null;
  districtId?: string | null;
};

export async function updateCompanyCore(id: string, input: CompanyCoreInput): Promise<void> {
  await pool.query(
    `UPDATE companies SET
      name = ?, industry = ?, size = ?, founded_year = ?, website = ?,
      description = ?, address = ?, district_id = ?
     WHERE id = ?`,
    [
      input.name,
      input.industry ?? null,
      input.size ?? null,
      input.foundedYear ?? null,
      input.website ?? null,
      input.description ?? null,
      input.address ?? null,
      input.districtId ?? null,
      id,
    ],
  );
}

export async function setCompanyLogo(id: string, url: string): Promise<void> {
  await pool.query("UPDATE companies SET logo_url = ? WHERE id = ?", [url, id]);
}

export async function setCompanyCover(id: string, url: string): Promise<void> {
  await pool.query("UPDATE companies SET cover_url = ? WHERE id = ?", [url, id]);
}

export async function addVerificationDocument(
  companyId: string,
  docType: string,
  fileUrl: string,
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO verification_documents (id, company_id, doc_type, file_url) VALUES (?, ?, ?, ?)",
    [id, companyId, docType, fileUrl],
  );
  // Re-uploading documents resets a rejected company back to pending review.
  await pool.query(
    "UPDATE companies SET verification_status = 'PENDING', verification_note = NULL WHERE id = ? AND verification_status = 'REJECTED'",
    [companyId],
  );
  return id;
}

export async function listVerificationDocuments(
  companyId: string,
): Promise<VerificationDocumentRow[]> {
  const [rows] = await pool.query<(VerificationDocumentRow & RowDataPacket)[]>(
    "SELECT * FROM verification_documents WHERE company_id = ? ORDER BY uploaded_at DESC",
    [companyId],
  );
  return rows;
}

export async function setVerificationStatus(
  companyId: string,
  status: VerificationStatus,
  note: string | null,
): Promise<void> {
  await pool.query("UPDATE companies SET verification_status = ?, verification_note = ? WHERE id = ?", [
    status,
    note,
    companyId,
  ]);
}

export async function listCompaniesByVerificationStatus(
  status: VerificationStatus,
): Promise<CompanyRow[]> {
  const [rows] = await pool.query<(CompanyRow & RowDataPacket)[]>(
    "SELECT * FROM companies WHERE verification_status = ? ORDER BY created_at",
    [status],
  );
  return rows;
}

export async function countCompaniesByVerificationStatus(
  status: VerificationStatus,
): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM companies WHERE verification_status = ?",
    [status],
  );
  return rows[0].total as number;
}
