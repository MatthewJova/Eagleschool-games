import type { Metadata, Viewport } from "next";
import "./globals.css";
import MusicPlayer from "@/components/MusicPlayer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Eagle School Games";

export const metadata: Metadata = {
  title: {
    default: `${appName} — Conversation Starter Kit`,
    template: `%s · ${appName}`,
  },
  description:
    "Mainkan kartu percakapan digital: pilih kategori, kocok kartu, dan mulai percakapan yang bermakna bersama pasangan, teman, atau komunitasmu.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: appName,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#c2410c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-dvh font-sans">
        {children}
        <MusicPlayer />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
