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
  preloadAssets?: string[];
}
export function SEO({
  title,
  description = "Enterprise-grade anonymous voting for Ghana elections. Protect the integrity of the vote with FrankoCast phone-based verification and real-time results.",
  ogImage = "https://images.unsplash.com/photo-1540910419892-f0c74b0e8968?auto=format&fit=crop&q=80&w=1200",
  ogType = 'website',
  canonical,
  noindex = false,
  jsonLd,
  preloadAssets = []
}: SEOProps) {
  const siteTitle = title ? `${title} | FrankoCast Ghana` : 'FrankoCast Ghana - Secure Online Voting';
  const currentUrl = typeof window !== 'undefined' ? window.location.href.split('?')[0] : '';
  const canonicalUrl = canonical || currentUrl;
  return (
    <Helmet>
      {/* Standard Meta Tags */}
      <title>{siteTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content="ghana elections voting secure frankocast phone verification electoral integrity" />
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
      <meta name="theme-color" content="#f97316" />
      {/* Search Engine Directives */}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}
      <link rel="canonical" href={canonicalUrl} />
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="FrankoCast Ghana" />
      <meta property="fb:app_id" content="123456789" /> {/* Placeholder */}
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@FrankoCastGH" />
      <meta name="twitter:creator" content="@FrankoCastGH" />
      <meta name="twitter:title" content={siteTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {/* Performance Optimization: Preloads */}
      {preloadAssets.map((asset, idx) => (
        <link key={idx} rel="preload" href={asset} as={asset.endsWith('.css') ? 'style' : 'image'} />
      ))}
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