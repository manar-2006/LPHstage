import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LPH Portal — TO-DO Management",
  description: "Enterprise PRM/CRM task management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
