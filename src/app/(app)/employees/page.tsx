import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import { getEmployees } from "@/app/actions/employees";
import EmployeesClient from "./EmployeesClient";

export default async function EmployeesPage() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session || session.role !== "admin") {
    redirect("/");
  }

  const employees = await getEmployees();
  return <EmployeesClient initialEmployees={employees} />;
}
