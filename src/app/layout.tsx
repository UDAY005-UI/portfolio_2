import type { Metadata } from "next";
import "./globals.css";

const ICON = "https://your-public-url.com/icon.png";

export const metadata: Metadata = {
  title: "Portfolio",
  icons: {
    icon: ICON,
    shortcut: ICON,
    apple: ICON,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}