import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import MyExpensesClient from "./MyExpensesClient";

export default async function MyExpensesPage() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session || session.role !== "employee") {
    redirect("/");
  }

  return <MyExpensesClient />;
}
