import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import type { SearchProduct } from "../components/GlobalSearch";
import { getToolAffiliates } from "@/lib/tool-affiliates-server";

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

interface AffiliateProductRecord {
  id?: string;
  title?: string;
  badge?: string;
  reason?: string;
  url?: string;
  cta?: string;
  imageUrl?: string;
}

function toSafeHttpUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

async function getGlobalSearchProducts(): Promise<SearchProduct[]> {
  try {
    const raw = (await getToolAffiliates()) as {
      products?: AffiliateProductRecord[];
    } | null;

    const list = Array.isArray(raw?.products) ? raw.products : [];
    const results: SearchProduct[] = [];

    for (const product of list) {
      if (!product || typeof product.id !== "string" || !product.id.trim()) continue;
      const safeUrl = toSafeHttpUrl(product.url);
      if (!safeUrl || typeof product.title !== "string" || !product.title.trim()) {
        continue;
      }

      results.push({
        id: product.id.trim(),
        title: product.title.trim(),
        badge: typeof product.badge === "string" ? product.badge.trim() : "",
        reason: typeof product.reason === "string" ? product.reason.trim() : "",
        url: safeUrl,
        cta:
          typeof product.cta === "string" && product.cta.trim()
            ? product.cta.trim()
            : "Check Price",
        imageUrl: toSafeHttpUrl(product.imageUrl),
      });
    }

    return results;
  } catch (error) {
    console.error("Failed to load products for global search:", error);
    return [];
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;
  const searchProducts = await getGlobalSearchProducts();

  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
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
        <Header searchProducts={searchProducts} />

        <div className="flex-grow">{children}</div>

        <Footer />
      </body>
    </html>
  );
}