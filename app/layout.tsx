import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Ember Kitchen | Order online", description: "Browse the Ember Kitchen menu and build your order online." };
export default function Layout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html> }