import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import { SofiHeader } from "@/components/layout/sofi-header";
import { SofiFooter } from "@/components/layout/sofi-footer";
import "./globals.css";

const sofiSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sofi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SoFi | Member Home",
  description: "SoFi member experience prototype",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={sofiSans.variable}>
      <body className="font-sans antialiased">
        <SofiHeader />
        <main>{children}</main>
        <SofiFooter />
      </body>
    </html>
  );
}
