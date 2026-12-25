import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amara Fashion House — Considered style",
  description: "A considered edit of everyday pieces, occasionwear and accessories in Kampala.",
  applicationName: "Amara Fashion House"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
