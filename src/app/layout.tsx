import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Frank_Ruhl_Libre,
  Inter,
  Noto_Serif_Hebrew,
} from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const hebrew = Frank_Ruhl_Libre({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hebrew",
  display: "swap",
});

const torah = Noto_Serif_Hebrew({
  subsets: ["hebrew"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-torah",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "Otzar — A Living Jewish Library",
    template: "%s · Otzar",
  },
  description:
    "Otzar brings Tanakh, Talmud, commentary, tikkun, daily learning, and chavruta study into one quiet, beautiful place. Powered by the open Sefaria library.",
  keywords: [
    "Jewish library",
    "Tanakh",
    "Talmud",
    "Torah",
    "tikkun",
    "Sefaria",
    "chavruta",
    "Jewish learning",
  ],
  openGraph: {
    title: "Otzar — A Living Jewish Library",
    description:
      "Tanakh, Talmud, commentary, tikkun, and chavruta study in one quiet place.",
    type: "website",
    siteName: "Otzar",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f2e8" },
    { media: "(prefers-color-scheme: dark)", color: "#101410" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var raw=localStorage.getItem("otzar:settings");var s=raw?JSON.parse(raw):{};var t=s.theme||"light";var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${hebrew.variable} ${torah.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
