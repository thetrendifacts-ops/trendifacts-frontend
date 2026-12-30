import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const viewport: Viewport = {
  themeColor: "#102C34",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://trendifacts.com"),
  title: "RV Power & Solar Calculators, Battery Guides | Trendifacts",
  description:
    "Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators. Explore practical RV power guides and comparisons.",
  openGraph: {
    siteName: "Trendifacts – RV Power & Solar",
    type: "website",
    url: "https://trendifacts.com",
    title: "RV Power & Solar Calculators, Battery Guides | Trendifacts",
    description:
      "Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators. Explore practical RV power guides and comparisons.",
    images: [
      {
        url: "https://trendifacts.com/images/rv-solar-hero.jpg",
        alt: "White Class C camper RV parked before sunlit mountains with portable folding solar panels",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RV Power & Solar Calculators, Battery Guides | Trendifacts",
    description:
      "Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators plus practical guides.",
    images: ["https://trendifacts.com/images/rv-solar-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    other: {
      "p:domain_verify": ["9390856b389e6d258a8f5522fbeb2957"],
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;

  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Load Montserrat & Inter via Google Fonts stylesheet to avoid Next.js 16.3.2 Turbopack font-fetch errors */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&display=swap"
          rel="stylesheet"
        />

        {/* Global AdSense Script — only loads when NEXT_PUBLIC_ADSENSE_ID is configured */}
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body
        className="min-h-full flex flex-col bg-[#F4F1E9] text-[#102C34] overflow-x-clip"
        style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
        suppressHydrationWarning
      >
        {/* Global Navigation Header */}
        <Header />

        {/* Page Content Wrapper (uses <div> so pages with their own <main> don't nest landmarks) */}
        <div className="flex-grow">{children}</div>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}