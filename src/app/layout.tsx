
import type { Metadata, Viewport } from "next";
import { Anton, Poppins } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { BRAND } from "@/lib/brand";
import { Analytics } from "@vercel/analytics/next";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    "https://markrisemedia.vercel.app"
).origin;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Markrise Media — Mark Your Presence. Rise Above the Noise.",
    template: "%s | Markrise Media",
  },
  applicationName: BRAND.name,
  description: BRAND.description,
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", type: "image/x-icon", sizes: "48x48" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  keywords: [
    "Markrise Media",
    "digital marketing agency Noida",
    "digital marketing Delhi NCR",
    "Meta ads agency",
    "Google ads lead generation",
    "reels and video editing",
    "cinematography Noida",
    "social media management",
    "digital design agency",
  ],
  openGraph: {
    title: "Markrise Media — Mark Your Presence. Rise Above the Noise.",
    description: BRAND.description,
    url: siteUrl,
    siteName: "Markrise Media",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Markrise Media — Mark Your Presence. Rise Above the Noise.",
    description: BRAND.description,
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "VWnLfRcn-hAq8isrrG2yfO5vmeH_xGNgKCDCEQ_xJxQ",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F0E0F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND.name,
    description: BRAND.description,
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    telephone: "+91-79833-84797",
    areaServed: ["Noida", "Delhi", "Delhi NCR"],
    sameAs: [`https://wa.me/${BRAND.whatsappNumber}`],
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND.name,
    alternateName: BRAND.shortName,
    url: `${siteUrl}/`,
  };

  return (
    <html lang="en" className={`${anton.variable} ${poppins.variable}`}>
      <body className="bg-[#0F0E0F] text-white antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
        <AppShell>{children}</AppShell>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
