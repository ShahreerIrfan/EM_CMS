"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "crypto";
import { db } from "@/prisma/db";
import { createSessionToken, sessionMaxAgeSeconds, SESSION_COOKIE } from "@/lib/session";
import { verifyPassword } from "@/lib/password";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function loginAction(
  _prevState: { error: string } | null,
  formData: FormData
): Promise<{ error: string } | null> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword && safeEqual(email.toLowerCase(), adminEmail.toLowerCase())) {
    if (!safeEqual(password, adminPassword)) {
      return { error: "Invalid email or password." };
    }
    await setSessionCookie({ role: "admin", email: adminEmail });
    redirect("/");
  }

  const employee = await db.orm.public.Employee.where((e) => e.email.ilike(email)).first();
  if (!employee || !verifyPassword(password, employee.passwordHash)) {
    return { error: "Invalid email or password." };
  }

  await setSessionCookie({
    role: "employee",
    email: employee.email,
    employeeId: employee.id,
    name: employee.name,
  });
  redirect("/expenses/add");
}

async function setSessionCookie(
  session: Parameters<typeof createSessionToken>[0]
): Promise<void> {
  const token = createSessionToken(session);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAgeSeconds(),
  });
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
