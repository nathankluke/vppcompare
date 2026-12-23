// =============================================================================
// Sitemap — served at /sitemap.xml
// =============================================================================
// Lists every page for search engines. Dates come from the program data, so
// they only change when a program was really checked.
// =============================================================================

import { MetadataRoute } from 'next'
import { programs } from '@/data/programs'
import { SITE_URL } from '@/lib/site'
import { getStatePages } from '@/lib/statePages'

export default function sitemap(): MetadataRoute.Sitemap {
  const states = getStatePages(programs)
  const newest = programs.map((p) => p.last_checked).sort().at(-1)
  const dataPages = ['', '/compare', '/map', '/states']
  const otherPages = ['/how-it-works', '/about', '/contact', '/privacy', '/terms', '/revenue-disclosure']

  return [
    ...dataPages.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: newest })),
    ...states.map((s) => ({ url: `${SITE_URL}/states/${s.slug}`, lastModified: s.lastChecked })),
    ...otherPages.map((path) => ({ url: `${SITE_URL}${path}` })),
  ]
}
