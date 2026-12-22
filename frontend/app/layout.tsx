import type { Metadata } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import { AppChrome } from "@/components/app-chrome";
import { StoreProvider } from "@/components/store-provider";
import "./globals.css";
import "./marketplace.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NOVAMART — Smarter Commerce",
  description: "Discover products, compare trusted sellers, and shop smarter.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <StoreProvider>
          <AppChrome>{children}</AppChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
