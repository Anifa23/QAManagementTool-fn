import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import type { ReactNode } from "react";
import { APP_DESCRIPTION, APP_NAME, PRODUCT_NAME, THEME_COLOR } from "@/lib/site";
import "./globals.css";

// Outfit is the only typeface (brand guide §1). next/font hosts it with the
// app, so there is no request to Google at run time.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  applicationName: APP_NAME,
  // A page sets only its own name: "Bugs · GR OS".
  title: { default: `${APP_NAME} · ${PRODUCT_NAME}`, template: `%s · ${PRODUCT_NAME}` },
  description: APP_DESCRIPTION,
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  // An internal tool: keep it out of search engines.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEME_COLOR,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
