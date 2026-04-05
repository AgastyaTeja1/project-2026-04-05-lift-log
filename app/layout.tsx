import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LiftLog — Strength Training Tracker",
  description:
    "Track your workouts, monitor progress, detect personal records, and build the perfect training program.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#070711] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
