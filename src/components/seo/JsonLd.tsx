// =============================================================================
// JSON-LD Structured Data Components
// =============================================================================
// Adds structured data for Google rich results:
//   - Organization schema (brand knowledge panel)
//   - WebSite schema (sitelinks search box)
//   - FAQPage schema (FAQ rich results in Google)
// =============================================================================

import { SITE_URL } from '@/lib/site'
import { faqItems } from '@/lib/faqData'

// Organization + WebSite schema
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'VPPcompare',
  legalName: 'VPPcompare LLC',
  url: SITE_URL,
  logo: `${SITE_URL}/apple-touch-icon.png`,
  description:
    'Independent comparison tool for Virtual Power Plant programs across the United States.',
  foundingLocation: {
    '@type': 'Place',
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'CO',
      addressCountry: 'US',
    },
  },
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'info@vppcompare.com',
    contactType: 'customer service',
  },
  sameAs: [],
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'VPPcompare',
  url: SITE_URL,
  description:
    'Compare Virtual Power Plant programs, battery compatibility, and earnings across the US.',
}

// FAQ schema — generated from the same data as the FAQ section
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
}

export default function JsonLd() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  )
}
