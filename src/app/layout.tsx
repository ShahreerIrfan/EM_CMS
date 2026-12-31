import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { ExpenseProvider } from "@/context/ExpenseContext";
import { ToastProvider } from "@/components/ui/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "EezzyCorp - Company Management System",
  description: "Track, manage and analyze all company expenses in one place.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-[#f5f5f5] font-sans antialiased">
        <ExpenseProvider>
          <ToastProvider>
            <Sidebar />
            <div className="ml-[250px] min-h-screen flex flex-col">
              <TopBar />
              <main className="flex-1 p-6">{children}</main>
            </div>
          </ToastProvider>
        </ExpenseProvider>
      </body>
    </html>
  );
}
