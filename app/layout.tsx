import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { getSiteMetadata, generatePersonJsonLd } from "@/lib/seo";
import { Nav } from "@/components/chrome/Nav";
import { Grain } from "@/components/chrome/Grain";
import { HelloPreloader } from "@/components/chrome/HelloPreloader";
import { PageTransitionCurtain } from "@/components/chrome/PageTransitionCurtain";
import { SmoothScrollProvider } from "@/lib/lenis";

const cormorantGaramond = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-ibm-plex-sans",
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
  const helloInitScript = `try{if(!sessionStorage.getItem('hello-preloader-seen')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.helloPending='1'}}catch(e){}`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorantGaramond.variable} ${ibmPlexSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: helloInitScript }} />
        <link rel="preconnect" href="https://ik.imagekit.io" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ik.imagekit.io" />
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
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
          <PageTransitionCurtain />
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
