import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";
import { Providers } from "./providers";

const cormorant = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2",
      weight: "500",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://alfaisalperfumes.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Alfaisal Perfumes — Custom Private Label Perfumes",
    template: "%s | Alfaisal Perfumes",
  },
  description:
    "Alfaisal Perfumes specializes in custom private label perfume manufacturing in Pakistan. From fragrance formulation to custom bottles and boxes — crafted for your brand.",
  keywords: [
    "private label perfumes",
    "custom perfumes Pakistan",
    "perfume manufacturing",
    "white label fragrances",
    "custom branded EDP EDT",
    "Alfaisal Perfumes",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/images/alfaisal-perfume-logo.ico", type: "image/x-icon" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/images/alfaisal-perfume-logo.ico",
    apple: "/images/alfaisal-perfume-logo.jpeg",
  },
  openGraph: {
    title: "Alfaisal Perfumes — Custom Private Label Perfumes",
    description:
      "Premium custom private label perfume manufacturing. Your brand, our craft.",
    url: "/",
    siteName: "Alfaisal Perfumes",
    locale: "en_PK",
    type: "website",
    images: [
      {
        url: "/images/alfaisal-perfume-bg.jpeg",
        width: 1200,
        height: 630,
        alt: "Alfaisal Perfumes — Bespoke Private Label Perfume Manufacturing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Alfaisal Perfumes — Custom Private Label Perfumes",
    description:
      "Premium custom private label perfume manufacturing. Your brand, our craft.",
    images: ["/images/alfaisal-perfume-bg.jpeg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Alfaisal Perfumes",
      url: SITE_URL,
      logo: `${SITE_URL}/images/alfaisal-perfume-logo.jpeg`,
      description:
        "Custom private-label spray perfume (EDP / EDT) manufacturing, bottle selection, custom labeling, and luxury presentation box production.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Malakand",
        addressRegion: "Khyber Pakhtunkhwa",
        addressCountry: "PK",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Alfaisal Perfumes",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
