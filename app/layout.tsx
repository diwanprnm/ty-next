import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { AuthProvider } from "./components/AuthProvider";
import AuthGate from "./components/AuthGate";
import ServiceWorker from "./components/ServiceWorker";
import InstallPrompt from "./components/InstallPrompt";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "TY.Next",
  description: "Personal job-application tracker",
  manifest: "/manifest.webmanifest",
  applicationName: "TY.Next",
  appleWebApp: { capable: true, title: "TY.Next", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: { title: "TY.Next", description: "Personal job-application tracker" },
};

export const viewport: Viewport = {
  themeColor: "#0b7569",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={jakarta.variable}>
        <AuthProvider>
          <AuthGate>
            <div className="flex min-h-screen">
              <Sidebar />
              <div className="min-w-0 flex-1">
                <TopBar />
                <main>{children}</main>
              </div>
            </div>
            <InstallPrompt />
          </AuthGate>
        </AuthProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
