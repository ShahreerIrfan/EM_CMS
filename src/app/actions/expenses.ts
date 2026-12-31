"use server";

import { db } from "@/prisma/db";
import type { Category, Expense, ExpenseStatus } from "@/types/expense";

function toCategory(row: {
  id: number;
  name: string;
  color: string;
  icon: string;
  budget: string | null;
}): Category {
  return {
    id: String(row.id),
    name: row.name,
    color: row.color,
    icon: row.icon,
    budget: row.budget !== null ? Number(row.budget) : undefined,
  };
}

function toExpense(row: {
  id: number;
  title: string;
  description: string | null;
  amount: string;
  date: string;
  status: ExpenseStatus;
  submittedBy: string;
  receipt: string | null;
  notes: string | null;
  approvedBy: string | null;
  rejectedReason: string | null;
  category: { name: string } | null;
}): Expense {
  return {
    id: String(row.id),
    title: row.title,
    description: row.description ?? "",
    amount: Number(row.amount),
    category: row.category?.name ?? "",
    date: row.date,
    status: row.status,
    submittedBy: row.submittedBy,
    receipt: row.receipt ?? undefined,
    notes: row.notes ?? undefined,
    approvedBy: row.approvedBy ?? undefined,
    rejectedReason: row.rejectedReason ?? undefined,
  };
}

export async function getInitialData(): Promise<{ categories: Category[]; expenses: Expense[] }> {
  const [categoryRows, expenseRows] = await Promise.all([
    db.orm.public.Category.orderBy((c) => c.id.asc()).all(),
    db.orm.public.Expense
      .include("category", (c) => c.select("name"))
      .orderBy((e) => e.date.desc())
      .all(),
  ]);
  return {
    categories: categoryRows.map(toCategory),
    expenses: expenseRows.map(toExpense),
  };
}

async function findCategoryIdByName(name: string): Promise<number | null> {
  const cat = await db.orm.public.Category.where((c) => c.name.eq(name)).first();
  return cat ? cat.id : null;
}

export async function createExpenseAction(input: Omit<Expense, "id">): Promise<Expense> {
  const categoryId = await findCategoryIdByName(input.category);
  if (categoryId === null) throw new Error(`Unknown category: ${input.category}`);
  const row = await db.orm.public.Expense
    .include("category", (c) => c.select("name"))
    .create({
      title: input.title,
      description: input.description || null,
      amount: String(input.amount),
      date: input.date,
      status: input.status,
      submittedBy: input.submittedBy,
      receipt: input.receipt ?? null,
      notes: input.notes ?? null,
      approvedBy: input.approvedBy ?? null,
      rejectedReason: input.rejectedReason ?? null,
      categoryId,
    });
  return toExpense(row);
}

export async function updateExpenseAction(id: string, updates: Partial<Expense>): Promise<Expense> {
  const expenseId = Number(id);
  let categoryId: number | undefined;
  if (updates.category !== undefined) {
    const found = await findCategoryIdByName(updates.category);
    if (found === null) throw new Error(`Unknown category: ${updates.category}`);
    categoryId = found;
  }
  const row = await db.orm.public.Expense
    .where({ id: expenseId })
    .include("category", (c) => c.select("name"))
    .updateFirst({
      ...(updates.title !== undefined && { title: updates.title }),
      ...(updates.description !== undefined && { description: updates.description || null }),
      ...(updates.amount !== undefined && { amount: String(updates.amount) }),
      ...(updates.date !== undefined && { date: updates.date }),
      ...(updates.status !== undefined && { status: updates.status }),
      ...(updates.submittedBy !== undefined && { submittedBy: updates.submittedBy }),
      ...(updates.receipt !== undefined && { receipt: updates.receipt ?? null }),
      ...(updates.notes !== undefined && { notes: updates.notes ?? null }),
      ...(updates.approvedBy !== undefined && { approvedBy: updates.approvedBy ?? null }),
      ...(updates.rejectedReason !== undefined && { rejectedReason: updates.rejectedReason ?? null }),
      ...(categoryId !== undefined && { categoryId }),
    });
  if (!row) throw new Error(`Expense not found: ${id}`);
  return toExpense(row);
}

export async function deleteExpenseAction(id: string): Promise<void> {
  await db.orm.public.Expense.where({ id: Number(id) }).deleteFirst();
}

export async function approveExpenseAction(id: string): Promise<Expense> {
  const row = await db.orm.public.Expense
    .where({ id: Number(id) })
    .include("category", (c) => c.select("name"))
    .updateFirst({ status: "Approved", approvedBy: "Admin", rejectedReason: null });
  if (!row) throw new Error(`Expense not found: ${id}`);
  return toExpense(row);
}

export async function rejectExpenseAction(id: string, reason: string): Promise<Expense> {
  const row = await db.orm.public.Expense
    .where({ id: Number(id) })
    .include("category", (c) => c.select("name"))
    .updateFirst({ status: "Rejected", rejectedReason: reason, approvedBy: null });
  if (!row) throw new Error(`Expense not found: ${id}`);
  return toExpense(row);
}

export async function createCategoryAction(input: Omit<Category, "id">): Promise<Category | null> {
  const name = input.name.trim();
  const existing = await db.orm.public.Category
    .where((c) => c.name.ilike(name))
    .first();
  if (existing) return null;
  const row = await db.orm.public.Category.create({
    name,
    color: input.color,
    icon: input.icon,
    budget: input.budget !== undefined ? String(input.budget) : null,
  });
  return toCategory(row);
}

export async function updateCategoryAction(id: string, updates: Partial<Category>): Promise<Category | null> {
  const categoryId = Number(id);
  if (updates.name !== undefined) {
    const nextName = updates.name.trim();
    const duplicate = await db.orm.public.Category
      .where((c) => c.name.ilike(nextName))
      .where((c) => c.id.neq(categoryId))
      .first();
    if (duplicate) return null;
  }
  const row = await db.orm.public.Category.where({ id: categoryId }).updateFirst({
    ...(updates.name !== undefined && { name: updates.name.trim() }),
    ...(updates.color !== undefined && { color: updates.color }),
    ...(updates.icon !== undefined && { icon: updates.icon }),
    ...(updates.budget !== undefined && { budget: updates.budget !== undefined ? String(updates.budget) : null }),
  });
  if (!row) return null;
  return toCategory(row);
}

export async function isCategoryInUseAction(id: string): Promise<boolean> {
  const count = await db.orm.public.Expense
    .where((e) => e.categoryId.eq(Number(id)))
    .aggregate((a) => ({ total: a.count() }));
  return count.total > 0;
}

export async function deleteCategoryAction(id: string): Promise<boolean> {
  const inUse = await isCategoryInUseAction(id);
  if (inUse) return false;
  await db.orm.public.Category.where({ id: Number(id) }).deleteFirst();
  return true;
}
