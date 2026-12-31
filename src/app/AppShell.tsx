import { connection } from "next/server";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { ExpenseProvider } from "@/context/ExpenseContext";
import { ToastProvider } from "@/components/ui/Toast";
import { getInitialData } from "@/app/actions/expenses";

export default async function AppShell({ children }: { children: React.ReactNode }) {
  await connection();
  const { categories, expenses } = await getInitialData();

  return (
    <ExpenseProvider initialCategories={categories} initialExpenses={expenses}>
      <ToastProvider>
        <Sidebar />
        <div className="ml-[250px] min-h-screen flex flex-col">
          <TopBar />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </ToastProvider>
    </ExpenseProvider>
  );
}
