"use server";

import { cookies } from "next/headers";
import { db } from "@/prisma/db";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import { hashPassword } from "@/lib/password";
import type { Employee } from "@/types/expense";

async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session || session.role !== "admin") {
    throw new Error("Only an admin can manage employee accounts.");
  }
}

function toEmployee(row: {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  designation: string | null;
}): Employee {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    designation: row.designation ?? undefined,
  };
}

export async function getEmployees(): Promise<Employee[]> {
  await requireAdmin();
  const rows = await db.orm.public.Employee
    .select("id", "name", "email", "phone", "designation")
    .orderBy((e) => e.createdAt.desc())
    .all();
  return rows.map(toEmployee);
}

export async function createEmployeeAction(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  designation?: string;
}): Promise<Employee | { error: string }> {
  await requireAdmin();

  const email = input.email.trim();
  const name = input.name.trim();
  if (!name || !email || !input.password) {
    return { error: "Name, email and password are required." };
  }
  if (input.password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const existing = await db.orm.public.Employee.where((e) => e.email.ilike(email)).first();
  if (existing) {
    return { error: "An employee with this email already exists." };
  }

  const row = await db.orm.public.Employee.create({
    name,
    email,
    passwordHash: hashPassword(input.password),
    phone: input.phone?.trim() || null,
    designation: input.designation?.trim() || null,
  });
  return toEmployee(row);
}

export async function updateEmployeeAction(
  id: string,
  input: { name?: string; phone?: string; designation?: string; password?: string }
): Promise<Employee | { error: string }> {
  await requireAdmin();
  const employeeId = Number(id);

  const row = await db.orm.public.Employee.where({ id: employeeId }).updateFirst({
    ...(input.name !== undefined && { name: input.name.trim() }),
    ...(input.phone !== undefined && { phone: input.phone.trim() || null }),
    ...(input.designation !== undefined && { designation: input.designation.trim() || null }),
    ...(input.password && { passwordHash: hashPassword(input.password) }),
  });
  if (!row) return { error: "Employee not found." };
  return toEmployee(row);
}

export async function deleteEmployeeAction(id: string): Promise<boolean> {
  await requireAdmin();
  const employeeId = Number(id);
  const result = await db.orm.public.Employee.where({ id: employeeId }).deleteFirst();
  return result !== null;
}
