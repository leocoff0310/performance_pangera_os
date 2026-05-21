import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pangera — Performance OS",
  description: "Strategic dashboard for the Pangera 5-year plan",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
