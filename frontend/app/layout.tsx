import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./theme.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "STR Search",
  description: "Client deal recommendation and underwriting desk for STR Search reps",
  icons: {
    icon: "/str-search-lockup.svg",
  },
  other: {
    "darkreader-lock": "",
    "color-scheme": "dark",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col text-ink"
        style={{
          background: "#171a21 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath d='M0 10.5H20' fill='none' stroke='%2320242d'/%3E%3Cpath d='M10.5 0V20' fill='none' stroke='%23262b34' stroke-dasharray='2 3'/%3E%3Cpath d='M8 10.5H13M10.5 8V13' fill='none' stroke='%233b4350'/%3E%3C/svg%3E\") 5px -8px / 26px 26px repeat fixed",
        }}
      >
        {children}
      </body>
    </html>
  );
}
