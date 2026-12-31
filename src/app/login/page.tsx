import { Receipt } from "lucide-react";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Sign in - EezzyCorp",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#1a7a4c] flex items-center justify-center mb-3">
            <Receipt size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">EezzyCorp</h1>
          <p className="text-sm text-gray-500">Sign in to the admin panel</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
