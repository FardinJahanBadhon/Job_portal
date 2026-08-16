import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { RowDataPacket } from "mysql2";
import type { AuditLogRow } from "../types.js";

export async function writeAuditLog(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  note?: string | null,
): Promise<void> {
  await pool.query(
    "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, note) VALUES (?, ?, ?, ?, ?, ?)",
    [randomUUID(), adminId, action, targetType, targetId, note ?? null],
  );
}

export type AuditLogWithAdmin = AuditLogRow & { admin_email: string };

export async function listAuditLog(limit: number, offset: number): Promise<AuditLogWithAdmin[]> {
  const [rows] = await pool.query<(AuditLogWithAdmin & RowDataPacket)[]>(
    `SELECT al.*, u.email as admin_email
     FROM audit_logs al
     JOIN users u ON u.id = al.admin_id
     ORDER BY al.created_at DESC
     LIMIT ? OFFSET ?`,
    [limit, offset],
  );
  return rows;
}
