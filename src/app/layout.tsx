import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/NavBar";
import { getProfile, ROLE_LABEL } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AquaTrack",
  description: "Water refill ordering and delivery tracking",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const profile = await getProfile();
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans antialiased">
        {profile && (
          <NavBar
            fullName={profile.full_name}
            role={profile.role}
            roleLabel={ROLE_LABEL[profile.role]}
          />
        )}
        {children}
      </body>
    </html>
  );
}