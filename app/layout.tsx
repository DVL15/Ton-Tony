import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ton Tony",
  description: "Bientôt.",
  openGraph: {
    title: "Ton Tony",
    description: "Bientôt.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
