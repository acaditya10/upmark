import type { Metadata } from "next";
import "./globals.css";
import { LayoutShell } from "@/components/layout/LayoutShell";
import { getServerSiteSettings, getServerServices } from "@/lib/firestore-server";
import { SettingsProvider } from "@/contexts/SettingsContext";

export const revalidate = 300;

// Load Google Fonts directly instead of next/font/google to avoid Turbopack
// font-resolution failures on Vercel. CSP already allows fonts.googleapis.com/fonts.gstatic.com.
const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Poppins:wght@400;500;600;700;800&display=swap";

export async function generateMetadata(): Promise<Metadata> {
  let ogImageUrl = "/images/og-image.png";
  let faviconUrl = "/favicon.ico";
  try {
    const settings = await getServerSiteSettings();
    if (settings?.globalOgImageUrl) ogImageUrl = settings.globalOgImageUrl;
    if (settings?.faviconV3) faviconUrl = settings.faviconV3;
  } catch (error) {
    console.error("Failed to load settings:", error);
  }

  return {
    metadataBase: new URL("https://upmark.co"),
    title: "Upmark Media | Integrated Marketing That Moves Markets",
    description: "Upmark is an integrated marketing agency combining strategy, performance marketing, content production and execution into one growth engine. We build complete marketing systems that scale.",
    keywords: ["marketing agency", "performance marketing", "content production", "brand strategy", "digital marketing", "SEO", "social media management", "Upmark"],
    authors: [{ name: "Upmark Media" }],
    icons: {
      icon: faviconUrl,
    },
    openGraph: {
      title: "Upmark Media | Integrated Marketing That Moves Markets",
      description: "Strategy, performance marketing, content and execution — unified. We build complete marketing systems that scale.",
      url: "https://upmark.co",
      siteName: "Upmark Media",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: "Upmark Media — Integrated Marketing Agency",
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Upmark Media | Integrated Marketing That Moves Markets",
      description: "Strategy, performance marketing, content and execution — unified. We build complete marketing systems that scale.",
      images: [ogImageUrl],
      creator: "@upmarkmedia",
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, services] = await Promise.all([
    getServerSiteSettings(),
    getServerServices(),
  ]);

  return (
    <html lang="en" className="overflow-x-clip">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="min-h-screen flex flex-col overflow-x-clip">
        <SettingsProvider settings={settings} services={services}>
          <LayoutShell>{children}</LayoutShell>
        </SettingsProvider>
      </body>
    </html>
  );
}
