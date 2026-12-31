"use client";

import { useActionState } from "react";
import { Lock, Mail, LogIn } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
        <div className="relative">
          <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="email"
            name="email"
            required
            autoFocus
            placeholder="admin@eezzycorp.com"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
        <div className="relative">
          <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full flex items-center justify-center gap-2 bg-[#1a7a4c] hover:bg-[#156339] disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition-colors"
      >
        <LogIn size={18} />
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
