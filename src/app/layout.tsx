import type { Metadata } from 'next';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import Link from 'next/link';
import './globals.css';
import './cinematic.css';
import SiteHeader from '@/components/editorial/SiteHeader';
import {
  OrganizationSchema,
  WebsiteSchema,
} from '@/components/seo/SchemaMarkup';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';

const sans = localFont({
  src: '../../public/fonts/editorial-a.woff2',
  variable: '--font-ui',
  display: 'swap',
  weight: '400 700',
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
});
const display = localFont({
  src: '../../public/fonts/editorial-b.woff2',
  variable: '--font-editorial',
  display: 'swap',
  weight: '400 700',
  fallback: ['Georgia', 'serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.trendstoday.ca'),
  title: {
    default: 'Trends Today | Surprising Facts, Money, Tech and BC',
    template: '%s | Trends Today',
  },
  description:
    'Surprising facts, why people do what they do, Canadian money basics, technology that matters, and what is big in BC.',
  keywords: [
    'surprising facts',
    'psychology explainers',
    'Canadian money basics',
    'technology explainers',
    'British Columbia news',
    'Lower Mainland news',
    'Vancouver news',
  ],
  authors: [
    {
      name: 'Trends Today Editorial Team',
      url: 'https://www.trendstoday.ca/authors',
    },
  ],
  creator: 'Trends Today',
  publisher: 'Trends Today',
  category: 'News',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.trendstoday.ca',
    siteName: 'Trends Today',
    title: 'Trends Today | Surprising Facts, Money, Tech and BC',
    description:
      'Surprising facts, why people do what they do, Canadian money basics, technology that matters, and what is big in BC.',
    images: [
      {
        url: '/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Trends Today',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Trends Today | Surprising Facts, Money, Tech and BC',
    description:
      'Surprising facts, money basics, technology that matters, and what is big in BC.',
    site: '@trendstodayca',
    creator: '@trendstodayca',
    images: ['/images/twitter-card.jpg'],
  },
  verification: {
    google: 'oAPJEjeNfe8VZk1Fal5AslDln72irXfaV2-sAzVFYbM',
  },
  other: {
    'apple-mobile-web-app-title': 'Trends Today',
    'application-name': 'Trends Today',
    'msapplication-TileColor': '#e5483e',
    'theme-color': '#071c17',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analyticsCandidate = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const adsenseCandidate = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT;
  const analyticsId =
    analyticsCandidate && /^G-[A-Z0-9]+$/i.test(analyticsCandidate)
      ? analyticsCandidate
      : undefined;
  const adsenseClient =
    adsenseCandidate && /^ca-pub-\d{16}$/.test(adsenseCandidate)
      ? adsenseCandidate
      : undefined;

  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <head>
        {/* SEO Schema Markup */}
        <OrganizationSchema />
        <WebsiteSchema />

        {adsenseClient && (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}

        {adsenseClient && (
          <meta name="google-adsense-account" content={adsenseClient} />
        )}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

        {/* Preconnect to improve loading performance */}
        <link rel="preconnect" href="https://www.google-analytics.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />

        {/* DNS Prefetch */}
        <link rel="dns-prefetch" href="//www.google-analytics.com" />

        {/* Favicon and PWA Icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="alternate"
          type="application/rss+xml"
          href="/rss.xml"
          title="Trends Today"
        />
      </head>

      <body className="site-body">
        <SiteHeader />
        <main id="main-content" className="site-main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="site-shell site-footer__inner">
            <div>
              <Link
                href="/"
                className="site-wordmark"
                aria-label="Trends Today home"
              >
                <span>trends today.</span>
              </Link>
              <p className="site-footer__statement">
                Surprising facts, why we do what we do, money basics, technology
                that matters, and what is big in BC.
              </p>
            </div>
            <div>
              <p className="site-footer__group">More BC</p>
              <nav className="site-footer__links" aria-label="More BC">
                <Link href="/things-to-do">Things to do</Link>
                <Link href="/food-drink">Food & drink</Link>
                <Link href="/transit">Transit</Link>
                <Link href="/housing">Housing</Link>
                <Link href="/sports">Sports</Link>
              </nav>
            </div>
            <nav className="site-footer__links" aria-label="Footer navigation">
              <Link href="/about">About</Link>
              <Link href="/authors">Authors</Link>
              <Link href="/editorial-standards">Editorial standards</Link>
              <Link href="/how-we-test">How we test</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/advertise">Advertise</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/rss.xml">RSS</Link>
            </nav>
          </div>
          <div className="site-shell site-footer__legal">
            <span>&copy; {new Date().getFullYear()} Trends Today</span>
            <span>All rights reserved.</span>
          </div>
        </footer>
        {analyticsId && (
          <Suspense fallback={null}>
            <GoogleAnalytics measurementId={analyticsId} />
          </Suspense>
        )}
        <Analytics />
      </body>
    </html>
  );
}
