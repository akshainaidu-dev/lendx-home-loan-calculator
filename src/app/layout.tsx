import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinCalc — Home Loan Eligibility Calculator",
  description: "Calculate your home loan eligibility based on income, age, obligations, and property value.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
