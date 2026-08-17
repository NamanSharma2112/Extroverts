import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toaster";
import { DemoPanel } from "@/components/DemoPanel";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Extroverts — Random people. Real parties.",
  description:
    "Discover parties, gigs and hangouts near you, and go with people matched to your vibe. Join in four quick steps.",
};

export const viewport: Viewport = {
  themeColor: "#08050F",
  width: "device-width",
  initialScale: 1,
  // Left zoomable on purpose — pinch-zoom is an accessibility requirement.
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-screen-safe">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-brand-grad focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <ToastProvider>
          {children}
          <DemoPanel />
        </ToastProvider>
      </body>
    </html>
  );
}
