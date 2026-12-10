import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { Navbar } from "@/shared/components/Navbar";
import { ReduxProvider } from "@/shared/components/ReduxProvider";
import { ToastContainer } from "@/shared/components/ToastContainer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IFG Inventory Portal — Product & Stock Management",
    template: "%s | IFG Inventory Portal",
  },
  description:
    "High-performance Product & Inventory Management Portal built with Next.js App Router, Redux Toolkit, React Hook Form + Yup, and pure Tailwind CSS.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <ReduxProvider>
          <Navbar />
          <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <ToastContainer />
        </ReduxProvider>
      </body>
    </html>
  );
}
