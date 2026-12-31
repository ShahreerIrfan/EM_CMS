"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Expense, Category, ExpenseStatus } from "@/types/expense";
import {
  createExpenseAction,
  updateExpenseAction,
  deleteExpenseAction,
  approveExpenseAction,
  rejectExpenseAction,
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/expenses";

interface ExpenseContextType {
  expenses: Expense[];
  categories: Category[];
  addExpense: (expense: Omit<Expense, "id">) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  approveExpense: (id: string) => Promise<void>;
  rejectExpense: (id: string, reason: string) => Promise<void>;
  addCategory: (category: Omit<Category, "id">) => Promise<boolean>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  isCategoryInUse: (id: string) => boolean;
  getExpensesByStatus: (status: ExpenseStatus) => Expense[];
  getExpensesByCategory: () => { name: string; value: number; color: string }[];
  getTotalByStatus: (status: ExpenseStatus) => number;
  getMonthlyTrend: () => { date: string; amount: number }[];
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({
  children,
  initialExpenses,
  initialCategories,
}: {
  children: ReactNode;
  initialExpenses: Expense[];
  initialCategories: Category[];
}) {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  const addExpense = useCallback(async (expense: Omit<Expense, "id">) => {
    const created = await createExpenseAction(expense);
    setExpenses((prev) => [created, ...prev]);
  }, []);

  const updateExpense = useCallback(async (id: string, updates: Partial<Expense>) => {
    const updated = await updateExpenseAction(id, updates);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
  }, []);

  const deleteExpense = useCallback(async (id: string) => {
    await deleteExpenseAction(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const approveExpense = useCallback(async (id: string) => {
    const updated = await approveExpenseAction(id);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
  }, []);

  const rejectExpense = useCallback(async (id: string, reason: string) => {
    const updated = await rejectExpenseAction(id, reason);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
  }, []);

  const addCategory = useCallback(async (category: Omit<Category, "id">): Promise<boolean> => {
    const created = await createCategoryAction(category);
    if (!created) return false;
    setCategories((prev) => [...prev, created]);
    return true;
  }, []);

  const updateCategory = useCallback(async (id: string, updates: Partial<Category>): Promise<boolean> => {
    const current = categories.find((c) => c.id === id);
    const updated = await updateCategoryAction(id, updates);
    if (!updated) return false;
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
    if (current && updated.name !== current.name) {
      setExpenses((prev) => prev.map((e) => (e.category === current.name ? { ...e, category: updated.name } : e)));
    }
    return true;
  }, [categories]);

  const isCategoryInUse = useCallback(
    (id: string) => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return false;
      return expenses.some((e) => e.category === cat.name);
    },
    [categories, expenses]
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<boolean> => {
      const ok = await deleteCategoryAction(id);
      if (!ok) return false;
      setCategories((prev) => prev.filter((c) => c.id !== id));
      return true;
    },
    []
  );

  const getExpensesByStatus = useCallback(
    (status: ExpenseStatus) => expenses.filter((e) => e.status === status),
    [expenses]
  );

  const getExpensesByCategory = useCallback(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => {
      const cat = categories.find((c) => c.name === name);
      return { name, value, color: cat?.color || "#6b7280" };
    });
  }, [expenses, categories]);

  const getTotalByStatus = useCallback(
    (status: ExpenseStatus) =>
      expenses.filter((e) => e.status === status).reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const getMonthlyTrend = useCallback(() => {
    const sorted = [...expenses].sort((a, b) => a.date.localeCompare(b.date));
    let cumulative = 0;
    return sorted.map((e) => {
      cumulative += e.amount;
      const d = new Date(e.date);
      return {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        amount: cumulative,
      };
    });
  }, [expenses]);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        categories,
        addExpense,
        updateExpense,
        deleteExpense,
        approveExpense,
        rejectExpense,
        addCategory,
        updateCategory,
        deleteCategory,
        isCategoryInUse,
        getExpensesByStatus,
        getExpensesByCategory,
        getTotalByStatus,
        getMonthlyTrend,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error("useExpenses must be used within ExpenseProvider");
  return context;
}
