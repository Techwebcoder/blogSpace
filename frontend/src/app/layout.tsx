import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlogSpace",
  description: "A modern space for ideas worth sharing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}