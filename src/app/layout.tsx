import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";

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

export const metadata: Metadata = {
  metadataBase: new URL('https://alfaisalperfumes.store'),
  alternates: { canonical: '/' },
  robots: { index: true, follow: true }, // Public indexing authorized by the owner; Atelier retains its independent X-Robots-Tag.
  title: "Alfaisal Perfumes — Custom Private Label Perfumes",
  description:
    "Alfaisal Perfumes specializes in custom private label perfume manufacturing. From concept to shelf — premium fragrances crafted for your brand.",
  keywords: [
    "private label perfumes",
    "custom perfumes",
    "perfume manufacturing",
    "white label fragrances",
    "Alfaisal Perfumes",
  ],
  icons: {
    icon: [
      { url: "/brand/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/icons/favicon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "/brand/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Alfaisal Perfumes — Custom Private Label Perfumes",
    description:
      "Premium custom private label perfume manufacturing. Your brand, our craft.",
    type: "website",
    images: [{
      url: "/share/home",
      width: 1200,
      height: 630,
      alt: "Alfaisal Perfumes homepage cover",
    }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/share/home", alt: "Al-Faisal Perfumes" }],
  },
};

const businessSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://alfaisalperfumes.store/#organization",
      "name": "Alfaisal Perfumes",
      "url": "https://alfaisalperfumes.store/",
      "logo": "https://alfaisalperfumes.store/brand/icons/icon-512.png",
      "sameAs": [
        "https://www.tiktok.com/@alfaisal_perfumes1"
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "sales",
        "url": "https://wa.me/923478416672"
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://alfaisalperfumes.store/#website",
      "name": "Alfaisal Perfumes",
      "url": "https://alfaisalperfumes.store/",
      "publisher": {
        "@id": "https://alfaisalperfumes.store/#organization"
      }
    },
    {
      "@type": "Service",
      "@id": "https://alfaisalperfumes.store/#private-label-service",
      "name": "Private-label perfume manufacturing",
      "url": "https://alfaisalperfumes.store/services",
      "provider": {
        "@id": "https://alfaisalperfumes.store/#organization"
      },
      "areaServed": {
        "@type": "Country",
        "name": "Pakistan"
      }
    }
  ]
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema).replace(/</g, '\\u003c') }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
