import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AssistantWidget from "@/components/layout/AssistantWidget";
import { ToastProvider } from "@/components/ui/Primitives";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description: "Discover verified second-hand listings, sell pre-loved items safely, and connect with your local community on Bechedaw.com.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <AssistantWidget />
        </ToastProvider>
      </body>
    </html>
  );
}
