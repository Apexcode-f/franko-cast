import React from 'react';
import { Helmet } from 'react-helmet-async';
interface SEOProps {
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  canonical?: string;
  noindex?: boolean;
  jsonLd?: Record<string, any>;
}
export function SEO({
  title,
  description = "Enterprise-grade anonymous voting for Ghana elections. Protect the integrity of the vote with FrankoCast phone-based verification and real-time results.",
  ogImage = "https://images.unsplash.com/photo-1540910419892-f0c74b0e8968?auto=format&fit=crop&q=80&w=1200",
  ogType = 'website',
  canonical,
  noindex = false,
  jsonLd
}: SEOProps) {
  const siteTitle = title ? `${title} | FrankoCast Ghana` : 'FrankoCast Ghana - Secure Online Voting';
  const url = typeof window !== 'undefined' ? window.location.href : '';
  return (
    <Helmet>
      {/* Standard Meta Tags */}
      <title>{siteTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content="ghana election voting secure phone verification anonymous frankocast electoral roll" />
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#f97316" />
      {/* Search Engine Directives */}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {!noindex && <meta name="robots" content="index, follow" />}
      {canonical && <link rel="canonical" href={canonical} />}
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={url} />
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={siteTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {/* Apple Touch Icon */}
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}