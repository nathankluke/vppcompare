// =============================================================================
// Compare Page — src/app/compare/page.tsx
// =============================================================================
// Shows every program in src/data/programs.ts. Filtering and sorting happen in
// the VPPFilterBar component in the browser.
// =============================================================================

import type { Metadata } from 'next'
import VPPFilterBar from '@/components/vpp/VPPFilterBar'
import { programs } from '@/data/programs'

export const metadata: Metadata = {
  title: 'Compare All VPP Programs',
  description: 'Side-by-side comparison of every Virtual Power Plant program in the US. Filter by state, battery brand, yearly earnings, and upfront payment.',
  alternates: { canonical: '/compare' },
}

export default function ComparePage() {
  return (
    <div className="py-12 px-4">
      <div className="max-w-6xl mx-auto">

        {/* ---- Page Heading ---- */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">
            Compare Virtual Power Plants
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Browse and compare VPP programs across Colorado and the United States.
            Filter by state and sort by the metrics that matter most to you.
          </p>
        </div>

        {/* ---- Filter Bar + Cards Grid (client-side interactivity) ---- */}
        <VPPFilterBar vpps={programs} />
      </div>
    </div>
  )
}
