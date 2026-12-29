import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const ICON = "/icon.png";

const asset = localFont({
  src: "../../public/fonts/Asset-Regular.ttf",
  variable: "--font-asset-file",
  weight: "400",
  display: "swap",
});

const montserrat = localFont({
  src: "../../public/fonts/Montserrat-VariableFont_wght.ttf",
  variable: "--font-montserrat-file",
  weight: "100 900",
  display: "swap",
});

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
    <html
      lang="en"
      data-theme="dark"
      className={`${asset.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}