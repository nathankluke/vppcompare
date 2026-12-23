// =============================================================================
// State Page — /states/hawaii, /states/new-york, ...
// =============================================================================
// One page per state with an open or upcoming program. All text and numbers
// come from src/data/programs.ts through src/lib/statePages.ts.
// =============================================================================

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { programs } from '@/data/programs'
import { getStatePages, stateFaq, stateSummary, yearlyText } from '@/lib/statePages'
import { SITE_URL } from '@/lib/site'
import { StatusBadge, TimeLimit } from '@/components/vpp/ProgramFacts'
import Accordion from '@/components/ui/Accordion'
import VPPCard from '@/components/vpp/VPPCard'

interface StatePageProps {
  params: Promise<{ state: string }>
}

const pages = getStatePages(programs)

// Only these addresses exist. Anything else is a "not found" page.
export const dynamicParams = false
export const generateStaticParams = () => pages.map(({ slug }) => ({ state: slug }))

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { state } = await params
  const page = pages.find((p) => p.slug === state)
  if (!page) return {}
  const title = `${page.name} Home Battery Programs: What They Pay in ${page.lastChecked.slice(0, 4)}`
  const description = stateSummary(page)
  return {
    title,
    description,
    alternates: { canonical: `/states/${page.slug}` },
    // Setting openGraph here replaces the site-wide one, so name the image again
    openGraph: {
      title,
      description,
      url: `/states/${page.slug}`,
      siteName: 'VPPcompare',
      images: ['/opengraph-image'],
    },
  }
}

export default async function StatePage({ params }: StatePageProps) {
  const { state } = await params
  const page = pages.find((p) => p.slug === state)
  if (!page) notFound()

  const checked = new Date(`${page.lastChecked}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'States', item: `${SITE_URL}/states` },
      { '@type': 'ListItem', position: 3, name: page.name, item: `${SITE_URL}/states/${page.slug}` },
    ],
  }

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-sm text-blue-200 mb-3">
            <Link href="/" className="hover:underline">Home</Link> /{' '}
            <Link href="/states" className="hover:underline">States</Link> / {page.name}
          </nav>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
            {page.name} Virtual Power Plant Programs for Home Batteries
          </h1>
          <p className="text-blue-100 text-lg leading-relaxed">{stateSummary(page)}</p>
          <p className="text-sm text-blue-200 mt-3">Last checked {checked}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
        <section>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">At a glance</h2>
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Yearly pay</th>
                  <th className="px-4 py-3">Who can join</th>
                </tr>
              </thead>
              <tbody>
                {page.programs.map((vpp) => (
                  <tr key={vpp.id} className="border-t border-slate-200 align-top">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      <a href={`#${vpp.id}`} className="text-blue-800 hover:underline">{vpp.name}</a>
                      <div className="font-normal">
                        <StatusBadge status={vpp.status} />
                        <TimeLimit vpp={vpp} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{yearlyText(vpp, page.code)}</td>
                    <td className="px-4 py-3 text-slate-600">{vpp.territory}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Yearly pay is an estimate for one Powerwall 3 unless the program needs another battery.
          </p>
        </section>

        <section className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <h2 className="text-xl font-bold text-slate-800">Not sure which one covers your home?</h2>
          <p className="text-slate-600 mt-1 mb-4">
            Enter your zip code and we&apos;ll show the programs for your electric utility.
          </p>
          <Link href="/#check" className="inline-block bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-900">
            Check your zip code
          </Link>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Program details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {page.programs.map((vpp) => (
              <div key={vpp.id} id={vpp.id} className="scroll-mt-6">
                <VPPCard vpp={vpp} state={page.code} />
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Common questions</h2>
          <div className="space-y-3">
            {stateFaq(page).map((item) => (
              <Accordion key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-3">Other states</h2>
          <p className="text-sm leading-loose">
            {pages
              .filter((p) => p.code !== page.code)
              .map((p) => (
                <Link key={p.code} href={`/states/${p.slug}`} className="text-blue-800 hover:underline mr-4 inline-block">
                  {p.name}
                </Link>
              ))}
          </p>
        </section>
      </div>
    </div>
  )
}
