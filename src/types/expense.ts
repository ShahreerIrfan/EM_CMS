export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget?: number;
}

export type ExpenseStatus = "Approved" | "Pending" | "Rejected";

export interface Expense {
  id: string;
  title: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  status: ExpenseStatus;
  submittedBy: string;
  receipt?: string;
  notes?: string;
  approvedBy?: string;
  rejectedReason?: string;
}

export interface ExpenseFilters {
  search: string;
  category: string;
  status: string;
  dateFrom: string;
  dateTo: string;
  sortBy: "date" | "amount" | "title";
  sortOrder: "asc" | "desc";
}
