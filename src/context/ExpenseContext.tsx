"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Expense, Category, ExpenseStatus } from "@/types/expense";

const defaultCategories: Category[] = [
  { id: "cat-1", name: "Office & Rent", color: "#1a7a4c", icon: "Building2", budget: 10000 },
  { id: "cat-2", name: "Salaries & Benefits", color: "#3b82f6", icon: "Users", budget: 50000 },
  { id: "cat-3", name: "Marketing", color: "#f59e0b", icon: "Megaphone", budget: 8000 },
  { id: "cat-4", name: "Travel", color: "#8b5cf6", icon: "Plane", budget: 5000 },
  { id: "cat-5", name: "Utilities", color: "#06b6d4", icon: "Zap", budget: 3000 },
  { id: "cat-6", name: "Software & Tools", color: "#ec4899", icon: "Monitor", budget: 4000 },
  { id: "cat-7", name: "Meals & Entertainment", color: "#ef4444", icon: "UtensilsCrossed", budget: 2000 },
  { id: "cat-8", name: "Miscellaneous", color: "#6b7280", icon: "Package", budget: 2000 },
];

const defaultExpenses: Expense[] = [
  { id: "exp-1", title: "Office Stationery", description: "Pens, papers, folders for Q4", amount: 125, category: "Office & Rent", date: "2026-12-29", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-2", title: "Client Meeting (Lunch)", description: "Lunch with ACME client team", amount: 320, category: "Marketing", date: "2026-12-28", status: "Pending", submittedBy: "Rahim Uddin" },
  { id: "exp-3", title: "Team Travel – Dhaka", description: "Round trip tickets for 3 team members", amount: 1200, category: "Travel", date: "2026-12-27", status: "Approved", submittedBy: "Sumi Akter", approvedBy: "Admin" },
  { id: "exp-4", title: "Internet Bill", description: "Monthly internet subscription", amount: 85, category: "Office & Rent", date: "2026-12-26", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-5", title: "Google Workspace", description: "Annual subscription renewal", amount: 1440, category: "Software & Tools", date: "2026-12-25", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-6", title: "Office Supplies", description: "Printer ink, toner cartridges", amount: 420, category: "Office & Rent", date: "2026-12-24", status: "Pending", submittedBy: "Rahim Uddin" },
  { id: "exp-7", title: "Facebook Ads", description: "December campaign budget", amount: 850, category: "Marketing", date: "2026-12-23", status: "Pending", submittedBy: "Tanvir Hasan" },
  { id: "exp-8", title: "Business Travel", description: "Flight to Chittagong for client visit", amount: 1850, category: "Travel", date: "2026-12-22", status: "Pending", submittedBy: "Sumi Akter" },
  { id: "exp-9", title: "Team Dinner", description: "Year-end celebration dinner", amount: 780, category: "Meals & Entertainment", date: "2026-12-21", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-10", title: "Electricity Bill", description: "December electricity payment", amount: 650, category: "Utilities", date: "2026-12-20", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-11", title: "Marketing Campaign", description: "Instagram influencer collaboration", amount: 2500, category: "Marketing", date: "2026-12-19", status: "Rejected", submittedBy: "Tanvir Hasan", rejectedReason: "Budget exceeded for this quarter" },
  { id: "exp-12", title: "Office Renovation", description: "New furniture for meeting room", amount: 3200, category: "Office & Rent", date: "2026-12-18", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-13", title: "AWS Hosting", description: "Monthly cloud hosting charges", amount: 890, category: "Software & Tools", date: "2026-12-17", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-14", title: "Courier Service", description: "Document delivery to Sylhet office", amount: 45, category: "Miscellaneous", date: "2026-12-16", status: "Approved", submittedBy: "Rahim Uddin", approvedBy: "Admin" },
  { id: "exp-15", title: "Conference Tickets", description: "TechConf 2026 for 2 developers", amount: 720, category: "Travel", date: "2026-12-15", status: "Rejected", submittedBy: "Sumi Akter", rejectedReason: "Conference not relevant to current projects" },
  { id: "exp-16", title: "Water Bill", description: "Monthly water supply", amount: 120, category: "Utilities", date: "2026-12-14", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-17", title: "Slack Subscription", description: "Team communication tool", amount: 350, category: "Software & Tools", date: "2026-12-13", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
  { id: "exp-18", title: "Taxi Fare", description: "Client site visit transportation", amount: 55, category: "Travel", date: "2026-12-12", status: "Approved", submittedBy: "Tanvir Hasan", approvedBy: "Admin" },
  { id: "exp-19", title: "Printing Services", description: "Brochures for trade show", amount: 480, category: "Marketing", date: "2026-12-11", status: "Approved", submittedBy: "Rahim Uddin", approvedBy: "Admin" },
  { id: "exp-20", title: "Staff Lunch", description: "Friday team lunch", amount: 340, category: "Meals & Entertainment", date: "2026-12-10", status: "Approved", submittedBy: "Irfan Hossain", approvedBy: "Admin" },
];

interface ExpenseContextType {
  expenses: Expense[];
  categories: Category[];
  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  approveExpense: (id: string) => void;
  rejectExpense: (id: string, reason: string) => void;
  addCategory: (category: Omit<Category, "id">) => boolean;
  updateCategory: (id: string, updates: Partial<Category>) => boolean;
  deleteCategory: (id: string) => boolean;
  isCategoryInUse: (id: string) => boolean;
  getExpensesByStatus: (status: ExpenseStatus) => Expense[];
  getExpensesByCategory: () => { name: string; value: number; color: string }[];
  getTotalByStatus: (status: ExpenseStatus) => number;
  getMonthlyTrend: () => { date: string; amount: number }[];
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(defaultExpenses);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);

  const addExpense = useCallback((expense: Omit<Expense, "id">) => {
    const id = `exp-${Date.now()}`;
    setExpenses((prev) => [{ ...expense, id }, ...prev]);
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<Expense>) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const approveExpense = useCallback((id: string) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "Approved" as const, approvedBy: "Admin" } : e))
    );
  }, []);

  const rejectExpense = useCallback((id: string, reason: string) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "Rejected" as const, rejectedReason: reason } : e))
    );
  }, []);

  const addCategory = useCallback((category: Omit<Category, "id">): boolean => {
    let created = false;
    setCategories((prev) => {
      const exists = prev.some((c) => c.name.toLowerCase() === category.name.trim().toLowerCase());
      if (exists) return prev;
      created = true;
      const id = `cat-${Date.now()}`;
      return [...prev, { ...category, name: category.name.trim(), id }];
    });
    return created;
  }, []);

  const updateCategory = useCallback((id: string, updates: Partial<Category>): boolean => {
    let updated = false;
    setCategories((prev) => {
      const current = prev.find((c) => c.id === id);
      if (!current) return prev;
      const nextName = updates.name?.trim();
      if (nextName) {
        const duplicate = prev.some(
          (c) => c.id !== id && c.name.toLowerCase() === nextName.toLowerCase()
        );
        if (duplicate) return prev;
      }
      updated = true;
      if (nextName && nextName !== current.name) {
        setExpenses((prevExpenses) =>
          prevExpenses.map((e) => (e.category === current.name ? { ...e, category: nextName } : e))
        );
      }
      return prev.map((c) => (c.id === id ? { ...c, ...updates, name: nextName ?? c.name } : c));
    });
    return updated;
  }, []);

  const isCategoryInUse = useCallback(
    (id: string) => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return false;
      return expenses.some((e) => e.category === cat.name);
    },
    [categories, expenses]
  );

  const deleteCategory = useCallback(
    (id: string): boolean => {
      if (isCategoryInUse(id)) return false;
      setCategories((prev) => prev.filter((c) => c.id !== id));
      return true;
    },
    [isCategoryInUse]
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
