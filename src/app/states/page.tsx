// =============================================================================
// States Overview — /states
// =============================================================================
// Links to every state page with its number of open programs.
// =============================================================================

import type { Metadata } from 'next'
import Link from 'next/link'
import { programs } from '@/data/programs'
import { getStatePages } from '@/lib/statePages'

export const metadata: Metadata = {
  title: 'Home Battery Programs by State',
  description:
    'Find Virtual Power Plant programs that pay home battery owners in your state, with yearly pay, who can join and official sources.',
  alternates: { canonical: '/states' },
}

export default function StatesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3">Home Battery Programs by State</h1>
      <p className="text-slate-600 mb-8 max-w-2xl">
        Pick your state to see which programs pay home battery owners, how much, and who can join. States
        that aren&apos;t listed have no program we know of yet.
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {getStatePages(programs).map(({ code, name, slug, open }) => (
          <li key={code}>
            <Link
              href={`/states/${slug}`}
              className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3 hover:border-blue-400"
            >
              <span className="font-semibold text-blue-800">{name}</span>
              <span className="text-sm text-slate-500">
                {open.length > 0 ? `${open.length} open` : 'Coming soon'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
