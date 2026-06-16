import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Navigation } from "@/components/Navigation";

export const metadata: Metadata = {
  title: "AI Growth OS - Your Personal Growth System",
  description: "A gamified personal growth system for university students",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <AppProvider>
          <div className="flex min-h-screen">
            <Navigation />
            <main className="flex-1 pb-16 md:pb-0 md:ml-16 lg:ml-60 transition-all duration-200">
              <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
                {children}
              </div>
            </main>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
