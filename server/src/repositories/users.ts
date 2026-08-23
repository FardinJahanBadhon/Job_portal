import { randomUUID } from "node:crypto";
import { pool } from "../lib/db.js";
import type { Role, User } from "../types.js";
import type { RowDataPacket } from "mysql2";

export async function findUserByEmailOrPhone(
  identifier: string,
): Promise<User | null> {
  const [rows] = await pool.query<(User & RowDataPacket)[]>(
    "SELECT * FROM users WHERE email = ? OR phone = ? LIMIT 1",
    [identifier, identifier],
  );
  return rows[0] ?? null;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const [rows] = await pool.query<(User & RowDataPacket)[]>(
    "SELECT * FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  return rows[0] ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  const [rows] = await pool.query<(User & RowDataPacket)[]>(
    "SELECT * FROM users WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

export async function createUser(input: {
  email: string;
  phone?: string | null;
  passwordHash: string;
  role: Role;
}): Promise<User> {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO users (id, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)",
    [id, input.email, input.phone ?? null, input.passwordHash, input.role],
  );
  const user = await findUserById(id);
  if (!user) throw new Error("Failed to load user after insert");
  return user;
}

export async function updateUserPassword(
  userId: string,
  passwordHash: string,
): Promise<void> {
  await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [
    passwordHash,
    userId,
  ]);
}

export async function deactivateUser(userId: string): Promise<void> {
  await pool.query("UPDATE users SET deactivated_at = NOW() WHERE id = ?", [userId]);
}

export async function reactivateUser(userId: string): Promise<void> {
  await pool.query("UPDATE users SET deactivated_at = NULL WHERE id = ?", [userId]);
}

export async function deleteUser(userId: string): Promise<void> {
  await pool.query("DELETE FROM users WHERE id = ?", [userId]);
}

export type UserStatusValue = "ACTIVE" | "SUSPENDED" | "BANNED";

export async function setUserStatus(userId: string, status: UserStatusValue): Promise<void> {
  await pool.query("UPDATE users SET status = ? WHERE id = ?", [status, userId]);
}

export async function searchUsers(filters: {
  q?: string;
  role?: Role;
  status?: UserStatusValue;
}): Promise<User[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filters.q) {
    where.push("(email LIKE ? OR phone LIKE ?)");
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }
  if (filters.role) {
    where.push("role = ?");
    params.push(filters.role);
  }
  if (filters.status) {
    where.push("status = ?");
    params.push(filters.status);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const [rows] = await pool.query<(User & RowDataPacket)[]>(
    `SELECT * FROM users ${whereSql} ORDER BY created_at DESC LIMIT 200`,
    params,
  );
  return rows;
}

export async function countSignupsSince(since: Date): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM users WHERE created_at >= ?",
    [since],
  );
  return rows[0].total as number;
}

export async function countSignupsBetween(start: Date, end: Date): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM users WHERE created_at >= ? AND created_at < ?",
    [start, end],
  );
  return rows[0].total as number;
}

export async function countUsers(): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) as total FROM users");
  return rows[0].total as number;
}

export async function countActiveUsers(): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) as total FROM users WHERE status = 'ACTIVE'",
  );
  return rows[0].total as number;
}
