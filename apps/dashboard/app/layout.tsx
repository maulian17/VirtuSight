import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VirtuSight — VPS Monitoring",
  description: "Multi-VPS monitoring dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full bg-zinc-950 text-zinc-100 flex flex-col">
        {children}
      </body>
    </html>
  );
}
