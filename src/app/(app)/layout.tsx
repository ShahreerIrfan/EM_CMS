import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { ExpenseProvider } from "@/context/ExpenseContext";
import { ToastProvider } from "@/components/ui/Toast";
import { SessionProvider } from "@/context/SessionContext";
import { getInitialData } from "@/app/actions/expenses";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";

async function AppData({ children }: { children: React.ReactNode }) {
  await connection();
  const [{ categories, expenses }, cookieStore] = await Promise.all([getInitialData(), cookies()]);
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login");

  return (
    <SessionProvider session={session}>
      <ExpenseProvider initialCategories={categories} initialExpenses={expenses}>
        <ToastProvider>
          <Sidebar />
          <div className="ml-[250px] min-h-screen flex flex-col">
            <TopBar />
            <main className="flex-1 p-6">{children}</main>
          </div>
        </ToastProvider>
      </ExpenseProvider>
    </SessionProvider>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>}>
      <AppData>{children}</AppData>
    </Suspense>
  );
}
