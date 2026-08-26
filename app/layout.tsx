import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { SofiHeader } from "@/components/layout/sofi-header";
import { SofiFooter } from "@/components/layout/sofi-footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SoFi | Split",
  description: "SoFi Split prototype",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`}>
      <body className="min-h-screen bg-paper font-sans antialiased">
        <SofiHeader />
        <main>{children}</main>
        <SofiFooter />
      </body>
    </html>
  );
}
