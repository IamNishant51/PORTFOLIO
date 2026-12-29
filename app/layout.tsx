import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSiteMetadata, generatePersonJsonLd } from "@/lib/seo";
import { Nav } from "@/components/chrome/Nav";
import { Grain } from "@/components/chrome/Grain";
import { HelloPreloader } from "@/components/chrome/HelloPreloader";
import { PageTransitionCurtain } from "@/components/chrome/PageTransitionCurtain";
import { SmoothScrollProvider } from "@/lib/lenis";
import { getAllWorks } from "@/content/projects";

const workTitles = Object.fromEntries(getAllWorks().map((w) => [w.slug, w.title]));

// Upright and italic are separate so only the weights in use are preloaded
const barlowCondensed = Barlow_Condensed({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlowCondensedItalic = Barlow_Condensed({
  weight: ["400", "800"],
  subsets: ["latin"],
  style: "italic",
  variable: "--font-barlow-condensed-italic",
  display: "swap",
});

const geistSans = Geist({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = getSiteMetadata();

export const viewport: Viewport = {
  themeColor: "#FEFEF9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = generatePersonJsonLd();
  const helloInitScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement.dataset;d.helloPending=d.covered='1'}}catch(e){}`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${barlowCondensedItalic.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: helloInitScript }} />
        <link rel="preconnect" href="https://ik.imagekit.io" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ik.imagekit.io" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Nishant" />
        <link rel="manifest" href="/site.webmanifest" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="bg-paper text-ink selection:bg-paper-edge selection:text-ink min-h-screen antialiased">
        <SmoothScrollProvider>
          <HelloPreloader />
          <PageTransitionCurtain workTitles={workTitles} />
          <Grain />
          <Nav />
          <main id="main-content" className="relative z-10">
            {children}
          </main>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
