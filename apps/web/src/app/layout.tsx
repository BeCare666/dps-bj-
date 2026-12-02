import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { BandeauCookies } from "@/components/legal/bandeau-cookies";
import "./globals.css";
import { ABONNEMENTS_ACTIFS } from "@/lib/modules-actifs";

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const display = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DSP · Dispositif de Sécurité des Patients",
    template: "%s · DSP",
  },
  // Textes selon les modules actifs (lib/modules-actifs.ts) : NEWS et EI retirés.
  description: ABONNEMENTS_ACTIFS
    ? "Plateforme de sécurité des patients pour les établissements de santé au Bénin : auto-évaluation, surveillance NEWS, événements indésirables et formations."
    : "Plateforme de sécurité des patients pour les établissements de santé au Bénin : auto-évaluation et formations.",
  keywords: [
    "sécurité des patients",
    "qualité des soins",
    "santé Bénin",
    "auto-évaluation hospitalière",
    ...(ABONNEMENTS_ACTIFS ? ["score NEWS", "événements indésirables"] : []),
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "DSP",
    title: "DSP · Dispositif de Sécurité des Patients",
    description: ABONNEMENTS_ACTIFS
      ? "Auto-évaluation, surveillance NEWS, événements indésirables et formations pour les établissements de santé au Bénin."
      : "Auto-évaluation et formations pour les établissements de santé au Bénin.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: "#1657cc",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-bg text-text">
        <ToastProvider>{children}</ToastProvider>
        <BandeauCookies />
      </body>
    </html>
  );
}
