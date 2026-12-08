import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import { az } from "@/lib/i18n";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://pawradise.az"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "./",
  },
  title: {
    default: `${az.brand.name} — ${az.brand.tagline}`,
    template: `%s | ${az.brand.name}`,
  },
  description: az.brand.description,
  openGraph: {
    title: `${az.brand.name} — ${az.brand.tagline}`,
    description: az.brand.description,
    locale: "az_AZ",
    type: "website",
    siteName: az.brand.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${az.brand.name} — ${az.brand.tagline}`,
    description: az.brand.description,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Pawradise",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/pawradise-logo.png`,
  description: az.brand.description,
  areaServed: {
    "@type": "Country",
    name: "Azerbaijan",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="az"
      suppressHydrationWarning
      className={`${fraunces.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
